// ============================================================
// GeoSupreme — 戦略的AIエンジン v2
// 各国が地政学的に思考：脅威評価・パワーバランス・経済最適化
// ============================================================

import { DIPLOMACY_ACTIONS } from './diplomacy.js';
import { RESEARCH_PROJECTS } from '../data/countries.js';

// AI戦略パラメータ
const AI = {
    // 更新頻度（全国毎ターン処理は重いので、大国は毎ターン、小国は間引き）
    majorPowerThreshold: 50, // GDP(B)がこれ以上の国は「大国」として毎ターン思考
    minorDecisionInterval: 3, // 小国はNターンに1回思考

    // 脅威係数
    threatDistanceDecay: 0.02, // 距離による脅威減衰
    threatRelationWeight: 0.6, // 関係悪化度の脅威係数
    threatPowerWeight: 0.4,    // パワー差の脅威係数

    // 戦争判定
    warPowerAdvantage: 1.8,  // 戦力何倍あれば開戦を検討
    warRelationThreshold: -55, // 関係がこれ以下で開戦候補
    warMaxSimultaneous: 2,   // 同時開戦数制限
    peaceDarThreshold: 30,   // DARこれ以下なら和平検討

    // 同盟判定
    allianceRelationMin: 50,  // 同盟に必要な最低関係値
    allianceCommonEnemy: 20,  // 共通の仮想敵による関係ボーナス

    // 経済判定
    treasuryDangerRatio: 0.003, // GDP比でこれ以下なら財政危機
    taxAdjustStep: 0.01,
    spendAdjustStep: 0.015,
};

export class AIEngine {
    constructor() {
        this.aiDecisionLog = [];
        this._threatCache = new Map(); // 脅威評価キャッシュ
        this._powerCache = new Map();  // 戦力キャッシュ
    }

    /**
     * 全AI国家のターン処理
     */
    update(countries, playerCountryId, engines, turn) {
        // 戦力キャッシュをクリア
        this._powerCache.clear();
        this._threatCache.clear();

        // 全国の戦力を事前計算
        Object.values(countries).forEach(c => {
            this._powerCache.set(c.id, engines.military._calculatePower(c));
        });

        Object.values(countries).forEach(country => {
            if (country.id === playerCountryId) return;

            // 大国 vs 小国で更新頻度を変える
            const gdpB = country.gdpPerCapita * country.population / 1e9;
            const isMajor = gdpB > AI.majorPowerThreshold;
            if (!isMajor && turn % AI.minorDecisionInterval !== 0) return;

            this._strategicDecisions(country, countries, engines, turn, isMajor);
        });
    }

    // ============================================================
    // メイン戦略ロジック
    // ============================================================
    _strategicDecisions(country, countries, engines, turn, isMajor) {
        // 1) 周辺環境の分析
        const analysis = this._analyzeEnvironment(country, countries, engines);

        // 2) 経済政策の調整（脅威・財政状況に基づく）
        this._strategicEconomy(country, analysis);

        // 3) 外交（脅威ベース同盟＋パワーバランス判断）
        this._strategicDiplomacy(country, countries, engines.diplomacy, turn, analysis, isMajor);

        // 4) 軍事（脅威に応じた兵力整備・戦争判断）
        this._strategicMilitary(country, countries, engines, analysis);

        // 5) 研究（国のニーズに合わせた優先順位）
        this._strategicResearch(country, engines.research, analysis);
    }

    // ============================================================
    // 周辺環境分析: 脅威評価 + 自国の強み/弱みの把握
    // ============================================================
    _analyzeEnvironment(country, countries, engines) {
        const myPower = this._powerCache.get(country.id) || 0;
        const gdpTotal = country.gdpPerCapita * country.population / 1e9;
        const warTargets = engines.diplomacy.getWarTargets(country.id);
        const allies = engines.diplomacy.getAllies(country.id);

        // 各国への脅威スコアを計算
        const threats = [];
        let totalThreat = 0;
        let strongestEnemy = null;
        let strongestEnemyPower = 0;

        Object.values(countries).forEach(other => {
            if (other.id === country.id) return;
            const rel = country.relations[other.id] || 0;
            if (rel > -10) return; // 友好国は脅威ではない

            const otherPower = this._powerCache.get(other.id) || 0;
            const powerRatio = myPower > 0 ? otherPower / myPower : 10;
            const dist = this._geoDistance(country, other);
            const distFactor = Math.exp(-dist * AI.threatDistanceDecay);

            // 脅威スコア = パワー差 × 敵意 × 近接度
            const hostility = Math.abs(Math.min(rel, 0)) / 100;
            const threatScore = (
                AI.threatPowerWeight * Math.max(powerRatio - 0.5, 0) +
                AI.threatRelationWeight * hostility
            ) * distFactor;

            if (threatScore > 0.1) {
                threats.push({ id: other.id, score: threatScore, power: otherPower, relation: rel, distance: dist });
                totalThreat += threatScore;
            }

            if (otherPower > strongestEnemyPower && rel < -30) {
                strongestEnemy = other.id;
                strongestEnemyPower = otherPower;
            }
        });

        threats.sort((a, b) => b.score - a.score);

        // 資源充足度
        let resourceHealth = 0;
        let deficientResources = [];
        ['oil', 'food', 'minerals', 'industrialGoods', 'consumerGoods', 'energy'].forEach(key => {
            const ratio = country.stockpile[key] / Math.max(country.consumption[key] * 4, 1);
            resourceHealth += Math.min(ratio, 1);
            if (ratio < 0.5) deficientResources.push(key);
        });
        resourceHealth /= 6;

        // 財政健全度
        const treasuryRatio = country.treasury / Math.max(gdpTotal, 1);
        const fiscalHealth = treasuryRatio > 0.02 ? 'good' :
            treasuryRatio > AI.treasuryDangerRatio ? 'tight' : 'crisis';

        // 支持率安定度
        const approvalKey = country.government === 'democracy' ? country.dar : country.mar;
        const stabilityRisk = approvalKey < 30 ? 'high' : approvalKey < 50 ? 'medium' : 'low';

        return {
            myPower, gdpTotal, warTargets, allies, threats, totalThreat,
            strongestEnemy, strongestEnemyPower,
            resourceHealth, deficientResources, fiscalHealth, stabilityRisk,
            approvalKey,
        };
    }

    // ============================================================
    // 戦略的経済政策
    // ============================================================
    _strategicEconomy(country, analysis) {
        const { fiscalHealth, stabilityRisk, warTargets, totalThreat } = analysis;

        // ──── 財政危機時: 緊縮策 ────
        if (fiscalHealth === 'crisis') {
            // 軍事費削減（戦争中でなければ）
            if (warTargets.length === 0) {
                country.militarySpending = Math.max(0.03, country.militarySpending - AI.spendAdjustStep * 2);
            }
            // 社会支出も削減（支持率ある程度あれば）
            if (analysis.approvalKey > 45) {
                country.socialSpending = Math.max(0.15, country.socialSpending - AI.spendAdjustStep);
            }
            // 増税
            country.taxRate = Math.min(0.45, country.taxRate + AI.taxAdjustStep * 2);
            return;
        }

        // ──── 支持率危機: 国民懐柔策 ────
        if (stabilityRisk === 'high') {
            country.taxRate = Math.max(0.08, country.taxRate - AI.taxAdjustStep * 2);
            country.socialSpending = Math.min(0.70, country.socialSpending + AI.spendAdjustStep * 2);
            return;
        }

        // ──── 高脅威: 軍事費増強 ────
        if (totalThreat > 1.5 || warTargets.length > 0) {
            country.militarySpending = Math.min(0.35, country.militarySpending + AI.spendAdjustStep);
            // 財政に余裕があれば増税せず、なければ増税
            if (fiscalHealth === 'tight') {
                country.taxRate = Math.min(0.40, country.taxRate + AI.taxAdjustStep);
            }
            return;
        }

        // ──── 平時: バランス調整 ────
        // 支持率が高く財政良好 → 社会投資による成長
        if (analysis.approvalKey > 60 && fiscalHealth === 'good') {
            country.socialSpending = Math.min(0.60, country.socialSpending + AI.spendAdjustStep * 0.5);
        }

        // 余剰国庫を持っている → 減税で経済成長
        if (fiscalHealth === 'good' && analysis.approvalKey > 55) {
            country.taxRate = Math.max(0.12, country.taxRate - AI.taxAdjustStep * 0.5);
        }

        // 軍事費の適正化（脅威が低ければ段階的に削減）
        if (totalThreat < 0.5 && warTargets.length === 0 && country.militarySpending > 0.08) {
            country.militarySpending = Math.max(0.05, country.militarySpending - AI.spendAdjustStep * 0.3);
        }
    }

    // ============================================================
    // 戦略的外交
    // ============================================================
    _strategicDiplomacy(country, countries, diplomacyEngine, turn, analysis, isMajor) {
        const { threats, allies, warTargets, strongestEnemy } = analysis;
        const diploPerTurn = isMajor ? 3 : 1; // 大国は1ターンに最大3アクション
        let actions = 0;

        // ──── 1. 脅威に対する同盟構築（バランシング） ────
        if (threats.length > 0 && actions < diploPerTurn) {
            const mainThreat = threats[0];
            // 同じ相手を脅威に感じている国を探す
            Object.values(countries).forEach(potential => {
                if (actions >= diploPerTurn) return;
                if (potential.id === country.id || allies.includes(potential.id)) return;

                const potentialRel = country.relations[potential.id] || 0;
                const theirRelWithThreat = potential.relations[mainThreat.id] || 0;

                // 共通の脅威を持つ + 我と関係がそこそこ → 同盟打診
                if (theirRelWithThreat < -20 && potentialRel > 15) {
                    const result = diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.ALLIANCE, country.id, potential.id, countries, turn
                    );
                    if (result.success) actions++;
                }
                // 関係がやや良好 → 関係改善して将来の同盟形成
                else if (potentialRel > 0 && potentialRel < AI.allianceRelationMin && theirRelWithThreat < 0) {
                    diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.IMPROVE_RELATIONS, country.id, potential.id, countries, turn
                    );
                    actions++;
                }
            });
        }

        // ──── 2. 経済的利益のための貿易協定 ────
        if (actions < diploPerTurn && turn % 4 === 0) {
            // 資源不足を補える相手国との貿易
            Object.values(countries).forEach(target => {
                if (actions >= diploPerTurn) return;
                if (target.id === country.id) return;
                const rel = country.relations[target.id] || 0;
                if (rel > 20 && Math.random() < 0.25) {
                    diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.TRADE_AGREEMENT, country.id, target.id, countries, turn
                    );
                    actions++;
                }
            });
        }

        // ──── 3. 和平交渉（不利な戦争からの離脱） ────
        warTargets.forEach(enemyId => {
            if (actions >= diploPerTurn) return;
            const enemyPower = this._powerCache.get(enemyId) || 0;
            const myPower = analysis.myPower;

            // 支持率が低い or 戦力的に不利 → 和平検討
            const shouldSeekPeace =
                analysis.approvalKey < AI.peaceDarThreshold ||
                (enemyPower > myPower * 1.3 && analysis.fiscalHealth !== 'good') ||
                (analysis.fiscalHealth === 'crisis');

            if (shouldSeekPeace) {
                diplomacyEngine.executeAction(
                    DIPLOMACY_ACTIONS.PEACE, country.id, enemyId, countries, turn
                );
                actions++;
            }
        });

        // ──── 4. 戦略的宣戦布告 ────
        if (warTargets.length < AI.warMaxSimultaneous && actions < diploPerTurn && turn > 12) {
            // 条件: 圧倒的軍事優位 + 関係悪い + 支持率OK + 財政OK
            for (const threat of threats) {
                if (actions >= diploPerTurn) break;
                if (warTargets.includes(threat.id)) continue;

                const theirPower = threat.power;
                const myTotalPower = analysis.myPower + allies.reduce((sum, aid) =>
                    sum + (this._powerCache.get(aid) || 0) * 0.3, 0); // 同盟の部分支援

                const advantage = myTotalPower / Math.max(theirPower, 1);
                const shouldDeclareWar =
                    advantage > AI.warPowerAdvantage &&
                    threat.relation < AI.warRelationThreshold &&
                    analysis.approvalKey > 45 &&
                    analysis.fiscalHealth !== 'crisis' &&
                    Math.random() < 0.15; // それでも低確率

                if (shouldDeclareWar) {
                    diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.DECLARE_WAR, country.id, threat.id, countries, turn
                    );
                    actions++;
                }
            }
        }

        // ──── 5. 弱い国への制裁（大国行動） ────
        if (isMajor && actions < diploPerTurn && turn % 6 === 0) {
            threats.forEach(t => {
                if (actions >= diploPerTurn) return;
                if (t.relation < -40 && t.power < analysis.myPower * 0.5 && Math.random() < 0.2) {
                    diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.SANCTION, country.id, t.id, countries, turn
                    );
                    actions++;
                }
            });
        }

        // ──── 6. 弱い隣国への経済援助（影響力拡大） ────
        if (isMajor && actions < diploPerTurn && analysis.fiscalHealth === 'good' && turn % 5 === 0) {
            Object.values(countries).forEach(target => {
                if (actions >= diploPerTurn) return;
                const rel = country.relations[target.id] || 0;
                const targetGDP = target.gdpPerCapita * target.population / 1e9;
                if (rel > 10 && targetGDP < analysis.gdpTotal * 0.1 && target.region === country.region) {
                    diplomacyEngine.executeAction(
                        DIPLOMACY_ACTIONS.AID, country.id, target.id, countries, turn
                    );
                    actions++;
                }
            });
        }
    }

    // ============================================================
    // 戦略的軍事
    // ============================================================
    _strategicMilitary(country, countries, engines, analysis) {
        const { warTargets, totalThreat, myPower, fiscalHealth } = analysis;

        // 戦争中 → 積極的に兵力増強
        if (warTargets.length > 0 && country.treasury > 5000) {
            const recruitBudget = Math.min(country.treasury * 0.05, 10000);
            // 主力兵科に集中投資
            const army = country.military.army;
            const navy = country.military.navy;
            const air = country.military.airforce;

            if (recruitBudget > 3000) {
                engines.military.recruit(country, 'army', Math.ceil(recruitBudget / 500));
            }
            if (recruitBudget > 5000 && navy > 0) {
                engines.military.recruit(country, 'navy', Math.ceil(recruitBudget / 2000));
            }
            if (recruitBudget > 4000 && air > 0) {
                engines.military.recruit(country, 'airforce', Math.ceil(recruitBudget / 1500));
            }
            return;
        }

        // 高脅威 → 穏やかに軍拡
        if (totalThreat > 1.0 && fiscalHealth !== 'crisis' && country.treasury > 10000) {
            if (Math.random() < 0.3) {
                engines.military.recruit(country, 'army', 5);
            }
        }
    }

    // ============================================================
    // 戦略的研究
    // ============================================================
    _strategicResearch(country, researchEngine, analysis) {
        if (country.currentResearch) return;
        const available = researchEngine.getAvailableResearch(country);
        if (available.length === 0) return;

        const affordable = available.filter(t => country.researchPoints >= t.cost);
        if (affordable.length === 0) return;

        // 国の状況に基づく動的優先度
        const priorities = {};
        affordable.forEach(tech => {
            let score = Math.random() * 1.5; // 基本ランダム性

            // 経済技術: 資源不足 or 財政危機時に高優先
            if (tech.category === 'economic') {
                score += 2;
                if (analysis.deficientResources.length > 0) score += 3;
                if (analysis.fiscalHealth === 'crisis') score += 2;
            }

            // 社会技術: 支持率問題時に高優先
            if (tech.category === 'social') {
                score += 1.5;
                if (analysis.stabilityRisk === 'high') score += 4;
                if (analysis.stabilityRisk === 'medium') score += 2;
            }

            // 軍事技術: 脅威時 or 戦争中に高優先
            if (tech.category === 'military') {
                score += 1;
                if (analysis.warTargets.length > 0) score += 5;
                if (analysis.totalThreat > 1.5) score += 3;
            }

            // コスト効率（安い研究を好む）
            score += (1 - tech.cost / 1200);

            priorities[tech.id] = score;
        });

        const best = affordable.sort((a, b) => (priorities[b.id] || 0) - (priorities[a.id] || 0))[0];
        if (best) {
            researchEngine.startResearch(country, best.id);
        }
    }

    // ============================================================
    // ヘルパー
    // ============================================================
    _geoDistance(a, b) {
        // 簡易的な球面距離（度ベース）
        const dLat = (a.lat - b.lat) * Math.PI / 180;
        const dLng = (a.lng - b.lng) * Math.PI / 180;
        const lat1 = a.lat * Math.PI / 180;
        const lat2 = b.lat * Math.PI / 180;
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
        return 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 6371 / 100; // 100km単位
    }
}
