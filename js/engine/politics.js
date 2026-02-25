// ============================================================
// GeoSupreme — 内政・支持率エンジン
// Supreme Ruler参考: DAR/MAR、シグモイド＋慣性モデル
// ============================================================

import { GOVERNMENT_TYPES } from '../data/countries.js';

const POLITICS = {
    // DAR直接要因の係数
    betaBase: 0.0,
    betaGDP: 0.7,
    betaTax: 1.2,
    betaSocial: 0.9,
    betaMarkup: 1.0,
    betaWar: 0.6,
    betaShock: 0.8,

    // 慣性（α:小さいほどゆっくり変化）
    alphaDemocracy: 0.08,
    alphaAuthoritarian: 0.04,
    alphaCommunist: 0.03,

    // 戦争ストレス減衰
    warDecayRate: 0.15,

    // 人口成長
    basePopGrowth: 0.001, // 月あたり0.1%
};

// シグモイド関数
function sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
}

// 正規化関数 (0付近で0, 高いほど値が大きい)
function normalize(value, center, scale) {
    return (value - center) / scale;
}

export class PoliticsEngine {
    constructor() {
        this.warStress = {}; // countryId -> war stress level
        this.shockHistory = {}; // countryId -> recent shock values
        this.electionTimers = {}; // countryId -> months until election
        this.eventLog = []; // 最近のイベントログ
    }

    /**
     * 全国の政治状況を更新
     */
    update(countries, turn) {
        Object.values(countries).forEach(country => {
            this._updateDAR(country);
            this._updateMAR(country);
            this._updatePopulation(country);
            this._checkEvents(country, turn);
        });
    }

    /**
     * DAR更新（シグモイド＋慣性）
     */
    _updateDAR(country) {
        // スコア計算
        const gdpFactor = normalize(country.gdpPerCapita, 20000, 30000);
        const taxFactor = normalize(country.taxRate, 0.25, 0.15);
        const socialFactor = normalize(country.socialSpending, 0.40, 0.25);
        const warFactor = (this.warStress[country.id] || 0) / 10;
        const shockFactor = (this.shockHistory[country.id] || 0);

        // 備蓄充足度（消費財・食糧が特に重要）
        const consumerRatio = Math.min(
            (country.stockpile.consumerGoods || 0) / Math.max(country.consumption.consumerGoods * 3, 1),
            1
        );
        const foodRatio = Math.min(
            (country.stockpile.food || 0) / Math.max(country.consumption.food * 3, 1),
            1
        );
        const markupFactor = normalize(1 - (consumerRatio + foodRatio) / 2, 0.3, 0.3);

        const score = POLITICS.betaBase
            + POLITICS.betaGDP * gdpFactor
            - POLITICS.betaTax * taxFactor
            + POLITICS.betaSocial * socialFactor
            - POLITICS.betaMarkup * markupFactor
            - POLITICS.betaWar * warFactor
            - POLITICS.betaShock * shockFactor;

        // シグモイドで目標DAR算出
        const targetDAR = 100 * sigmoid(score);

        // 慣性による平滑化
        let alpha;
        switch (country.government) {
            case GOVERNMENT_TYPES.DEMOCRACY:
                alpha = POLITICS.alphaDemocracy;
                break;
            case GOVERNMENT_TYPES.AUTHORITARIAN:
                alpha = POLITICS.alphaAuthoritarian;
                break;
            case GOVERNMENT_TYPES.COMMUNIST:
                alpha = POLITICS.alphaCommunist;
                break;
            default:
                alpha = POLITICS.alphaDemocracy;
        }

        country.dar = (1 - alpha) * country.dar + alpha * targetDAR;
        country.dar = Math.max(0, Math.min(100, Math.round(country.dar * 10) / 10));

        // ショック減衰
        if (this.shockHistory[country.id]) {
            this.shockHistory[country.id] *= 0.7;
            if (this.shockHistory[country.id] < 0.01) this.shockHistory[country.id] = 0;
        }

        // 戦争ストレス減衰
        if (this.warStress[country.id]) {
            this.warStress[country.id] *= (1 - POLITICS.warDecayRate);
        }
    }

    /**
     * MAR更新（軍事行動の成功/失敗、軍事支出で変動）
     */
    _updateMAR(country) {
        const milSpendFactor = normalize(country.militarySpending, 0.15, 0.10);
        const moraleFactor = normalize(country.military.morale, 70, 30);

        let marDelta = milSpendFactor * 0.5 + moraleFactor * 0.3;

        // MAR更新（慣性つき）
        const targetMAR = 50 + marDelta * 25;
        const alpha = 0.05;
        country.mar = (1 - alpha) * country.mar + alpha * targetMAR;
        country.mar = Math.max(0, Math.min(100, Math.round(country.mar * 10) / 10));
    }

    /**
     * 人口更新
     */
    _updatePopulation(country) {
        const foodRatio = Math.min(
            (country.stockpile.food || 100) / Math.max(country.consumption.food * 3, 1),
            1
        );
        const socialBonus = country.socialSpending * 0.001;
        const growthRate = POLITICS.basePopGrowth * foodRatio + socialBonus;

        // DAR低すぎると人口減少
        if (country.dar < 20) {
            country.population *= (1 - 0.0005);
        } else {
            country.population *= (1 + growthRate);
        }
        country.population = Math.round(country.population);
    }

    /**
     * イベントチェック
     */
    _checkEvents(country, turn) {
        // 選挙（民主制: 48ヶ月ごと）
        if (country.government === GOVERNMENT_TYPES.DEMOCRACY) {
            if (!this.electionTimers[country.id]) {
                this.electionTimers[country.id] = 48;
            }
            this.electionTimers[country.id]--;
            if (this.electionTimers[country.id] <= 0) {
                this._triggerElection(country, turn);
                this.electionTimers[country.id] = 48;
            }
        }

        // クーデターリスク（権威/共産: MARが低すぎる場合）
        if (country.government !== GOVERNMENT_TYPES.DEMOCRACY && country.mar < 25) {
            if (Math.random() < 0.05) {
                this._triggerCoup(country, turn);
            }
        }

        // 経済危機（財務がマイナス続き）
        if (country.treasury < -20000) {
            this.addShock(country.id, 2.0);
            this.eventLog.push({
                turn, country: country.id, type: 'crisis',
                message: `${country.name}で深刻な経済危機が発生！`,
            });
        }
    }

    _triggerElection(country, turn) {
        const result = country.dar > 45 ? '与党が勝利' : '政権交代';
        if (country.dar <= 45) {
            // 政権交代ショック
            this.addShock(country.id, 1.5);
            country.dar = Math.min(country.dar + 10, 60);
        }
        this.eventLog.push({
            turn, country: country.id, type: 'election',
            message: `${country.name}で選挙実施: ${result}`,
        });
    }

    _triggerCoup(country, turn) {
        country.mar = 50;
        country.dar = Math.max(country.dar - 20, 10);
        this.addShock(country.id, 3.0);
        this.eventLog.push({
            turn, country: country.id, type: 'coup',
            message: `${country.name}でクーデター発生！ 政権が不安定化`,
        });
    }

    /**
     * ショック追加（急な政策変更など）
     */
    addShock(countryId, magnitude) {
        this.shockHistory[countryId] = (this.shockHistory[countryId] || 0) + magnitude;
    }

    /**
     * 戦争ストレス追加
     */
    addWarStress(countryId, magnitude) {
        this.warStress[countryId] = (this.warStress[countryId] || 0) + magnitude;
    }

    /**
     * 最新のイベントを取得
     */
    getRecentEvents(count = 10) {
        return this.eventLog.slice(-count);
    }
}
