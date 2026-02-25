// ============================================================
// GeoSupreme — 経済エンジン
// Supreme Ruler参考: 資源チェーン、世界市場、税収モデル
// ============================================================

import { RESOURCE_KEYS, INITIAL_MARKET_PRICES } from '../data/countries.js';

// 経済パラメータ
const ECON = {
    // GDP/c 更新係数
    gdpProductionWeight: 0.04,
    gdpUnemploymentWeight: 0.03,
    gdpTaxWeight: 0.02,
    gdpSocialWeight: 0.025,
    gdpMarkupWeight: 0.015,

    // 税収の DAR 効率
    taxEfficiencyMin: 0.55,
    taxEfficiencyMax: 1.00,
    taxEfficiencyPower: 1.6,

    // 世界市場の価格変動率
    priceVolatility: 0.05,
    priceReversion: 0.02, // 平均回帰

    // 資源チェーン変換率
    chainRates: {
        oilToEnergy: 0.3,
        mineralsToIndustrial: 0.4,
        industrialToConsumer: 0.3,
    },
};

export class EconomyEngine {
    constructor() {
        this.marketPrices = { ...INITIAL_MARKET_PRICES };
        this.priceHistory = {};
        RESOURCE_KEYS.forEach(k => {
            this.priceHistory[k] = [INITIAL_MARKET_PRICES[k]];
        });
        this.worldDemand = {};
        this.worldSupply = {};
    }

    /**
     * 1ターン分の経済更新
     */
    update(countries, playerCountryId) {
        // 世界の総需給を計算
        this._calculateWorldSupplyDemand(countries);

        // 市場価格を更新
        this._updateMarketPrices();

        // 各国の経済を更新
        Object.values(countries).forEach(country => {
            this._updateCountryEconomy(country, countries);
        });
    }

    /**
     * 世界の供給・需要を集計
     */
    _calculateWorldSupplyDemand(countries) {
        RESOURCE_KEYS.forEach(key => {
            this.worldSupply[key] = 0;
            this.worldDemand[key] = 0;
        });

        Object.values(countries).forEach(country => {
            RESOURCE_KEYS.forEach(key => {
                const surplus = country.production[key] - country.consumption[key];
                if (surplus > 0) {
                    this.worldSupply[key] += surplus;
                } else {
                    this.worldDemand[key] += Math.abs(surplus);
                }
            });
        });
    }

    /**
     * 世界市場価格の更新（需給 + 平均回帰）
     */
    _updateMarketPrices() {
        RESOURCE_KEYS.forEach(key => {
            const supply = Math.max(this.worldSupply[key], 1);
            const demand = Math.max(this.worldDemand[key], 1);
            const ratio = demand / supply;

            // 需給比による価格変動
            const priceChange = (ratio - 1) * ECON.priceVolatility;

            // 平均回帰
            const basePrice = INITIAL_MARKET_PRICES[key];
            const reversionForce = (basePrice - this.marketPrices[key]) / basePrice * ECON.priceReversion;

            // ランダムノイズ
            const noise = (Math.random() - 0.5) * 0.02;

            this.marketPrices[key] *= (1 + priceChange + reversionForce + noise);
            this.marketPrices[key] = Math.max(this.marketPrices[key], basePrice * 0.3);
            this.marketPrices[key] = Math.min(this.marketPrices[key], basePrice * 3.0);

            this.priceHistory[key].push(Math.round(this.marketPrices[key] * 100) / 100);
            if (this.priceHistory[key].length > 60) this.priceHistory[key].shift();
        });
    }

    /**
     * 個別国家の経済更新
     */
    _updateCountryEconomy(country) {
        // 1) 資源チェーン生産
        this._processResourceChain(country);

        // 2) 備蓄の更新（生産 - 消費）
        this._updateStockpiles(country);

        // 3) 自動貿易（不足分を世界市場から購入、余剰を売却）
        const tradeBalance = this._autoTrade(country);

        // 4) GDP/人の更新
        this._updateGdpPerCapita(country);

        // 5) 税収の計算
        const taxRevenue = this._calculateTaxRevenue(country);

        // 6) 支出の計算
        const totalExpenses = this._calculateExpenses(country);

        // 7) 財務更新
        country.treasury += taxRevenue - totalExpenses + tradeBalance;
        country.treasury = Math.max(country.treasury, -50000); // 赤字に限度

        // 記録
        country._lastTaxRevenue = taxRevenue;
        country._lastExpenses = totalExpenses;
        country._lastTradeBalance = tradeBalance;
        country._lastBudgetBalance = taxRevenue - totalExpenses + tradeBalance;
    }

    /**
     * 資源チェーン: 原料 → 中間財 → 最終財
     */
    _processResourceChain(country) {
        // 技術レベルによるボーナス
        const techBonus = 1 + (country.techLevel - 50) / 200;

        // 研究済み技術の効果適用
        let prodBonus = {
            oil: 1, food: 1, minerals: 1,
            industrialGoods: 1, consumerGoods: 1, energy: 1,
        };

        if (country.researchedTechs) {
            // 研究効果は politics.js 側で累積済み → ここでは techBonus のみ
        }

        Object.keys(country.production).forEach(key => {
            country.production[key] = Math.round(country.production[key] * techBonus * 100) / 100;
        });
    }

    /**
     * 備蓄更新
     */
    _updateStockpiles(country) {
        RESOURCE_KEYS.forEach(key => {
            const net = country.production[key] - country.consumption[key];
            country.stockpile[key] += net;
            country.stockpile[key] = Math.max(country.stockpile[key], 0);
        });
    }

    /**
     * 自動貿易
     */
    _autoTrade(country) {
        let balance = 0;
        RESOURCE_KEYS.forEach(key => {
            const deficit = country.consumption[key] - country.production[key];
            if (deficit > 0 && country.stockpile[key] < deficit * 3) {
                // 購入
                const buyAmount = deficit * 0.5;
                const cost = buyAmount * this.marketPrices[key];
                if (country.treasury > cost) {
                    country.stockpile[key] += buyAmount;
                    balance -= cost;
                }
            } else if (deficit < 0) {
                // 余剰を売却（余剰の30%）
                const sellAmount = Math.abs(deficit) * 0.3;
                const revenue = sellAmount * this.marketPrices[key];
                balance += revenue;
            }
        });
        return Math.round(balance);
    }

    /**
     * GDP/人の更新
     * G(t+1) = G(t) * (1 + γP*production - γU*unemployment - γT*tax + γS*social)
     */
    _updateGdpPerCapita(country) {
        // 生産効率指標（0-1, 備蓄充足率の平均）
        let productionScore = 0;
        let count = 0;
        RESOURCE_KEYS.forEach(key => {
            const ratio = country.stockpile[key] / Math.max(country.consumption[key] * 6, 1);
            productionScore += Math.min(ratio, 1);
            count++;
        });
        productionScore /= count;

        // 失業率（簡易: 社会支出が低いほど高い）
        const unemployment = Math.max(0, 0.15 - country.socialSpending * 0.2);

        const growth =
            ECON.gdpProductionWeight * (productionScore - 0.5) -
            ECON.gdpUnemploymentWeight * unemployment -
            ECON.gdpTaxWeight * (country.taxRate - 0.25) +
            ECON.gdpSocialWeight * (country.socialSpending - 0.3);

        country.gdpPerCapita *= (1 + growth);
        country.gdpPerCapita = Math.max(country.gdpPerCapita, 500);
        country.gdpPerCapita = Math.round(country.gdpPerCapita);
    }

    /**
     * 税収 = τ(税率) × 人口(百万) × GDP/人(千) × η(DAR)
     * η(D) = η_min + (η_max - η_min) × (D/100)^k
     */
    _calculateTaxRevenue(country) {
        const popMil = country.population / 1e6;
        const gdpK = country.gdpPerCapita / 1000;
        const approvalKey = country.government === 'communist' || country.government === 'authoritarian'
            ? country.mar : country.dar;
        const eta = ECON.taxEfficiencyMin +
            (ECON.taxEfficiencyMax - ECON.taxEfficiencyMin) *
            Math.pow(approvalKey / 100, ECON.taxEfficiencyPower);

        return Math.round(country.taxRate * popMil * gdpK * eta);
    }

    /**
     * 支出計算
     */
    _calculateExpenses(country) {
        const popMil = country.population / 1e6;
        const socialCost = country.socialSpending * popMil * 15;
        const militaryCost = country.militarySpending * (
            country.military.army + country.military.navy + country.military.airforce
        ) * 2;
        const infraCost = popMil * 5;
        return Math.round(socialCost + militaryCost + infraCost);
    }

    /**
     * 特定国の経済サマリー
     */
    getSummary(country) {
        const totalGDP = Math.round(country.gdpPerCapita * country.population / 1e9);
        return {
            gdpTotal: totalGDP,
            gdpPerCapita: country.gdpPerCapita,
            treasury: country.treasury,
            taxRevenue: country._lastTaxRevenue || 0,
            expenses: country._lastExpenses || 0,
            tradeBalance: country._lastTradeBalance || 0,
            budgetBalance: country._lastBudgetBalance || 0,
        };
    }
}
