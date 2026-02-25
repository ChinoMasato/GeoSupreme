// ============================================================
// GeoSupreme — 軍事エンジン
// Supreme Ruler参考: 数値ベース戦力比較
// ============================================================

export class MilitaryEngine {
    constructor() {
        this.battleLog = [];
    }

    /**
     * 軍事更新（ターンごと）
     */
    update(countries, diplomacyEngine, politicsEngine) {
        // 各戦争の戦闘処理
        const processedWars = new Set();
        diplomacyEngine.wars.forEach(pair => {
            if (processedWars.has(pair)) return;
            processedWars.add(pair);

            const [aId, bId] = pair.split('_');
            const a = countries[aId];
            const b = countries[bId];
            if (a && b) {
                this._processBattle(a, b, politicsEngine);
            }
        });

        // 軍の維持管理
        Object.values(countries).forEach(country => {
            this._maintainMilitary(country);
        });
    }

    /**
     * 戦闘処理
     */
    _processBattle(attacker, defender, politicsEngine) {
        const atkPower = this._calculatePower(attacker);
        const defPower = this._calculatePower(defender) * 1.2; // 防御側ボーナス

        const totalPower = atkPower + defPower;
        const atkRatio = atkPower / totalPower;

        // ランダム要素
        const roll = 0.3 + Math.random() * 0.4;
        const atkSuccess = atkRatio * roll;
        const defSuccess = (1 - atkRatio) * (1 - roll + 0.3);

        // 損害計算
        const atkLoss = Math.round(defSuccess * 15);
        const defLoss = Math.round(atkSuccess * 15);

        // 兵力からの損失
        attacker.military.army = Math.max(1, attacker.military.army - atkLoss);
        defender.military.army = Math.max(1, defender.military.army - defLoss);

        // 士気影響
        if (atkSuccess > defSuccess) {
            attacker.military.morale = Math.min(100, attacker.military.morale + 2);
            defender.military.morale = Math.max(10, defender.military.morale - 3);
        } else {
            attacker.military.morale = Math.max(10, attacker.military.morale - 3);
            defender.military.morale = Math.min(100, defender.military.morale + 2);
        }

        // 経済ダメージ
        attacker.treasury -= Math.round(atkPower * 0.5);
        defender.treasury -= Math.round(defPower * 0.3);

        // 戦争ストレス
        politicsEngine.addWarStress(attacker.id, 2);
        politicsEngine.addWarStress(defender.id, 3);

        // ログ記録
        const result = atkSuccess > defSuccess ? `${attacker.name}優勢` : `${defender.name}優勢`;
        this.battleLog.push({
            attacker: attacker.id,
            defender: defender.id,
            atkLoss,
            defLoss,
            result,
        });
    }

    /**
     * 総合戦力計算
     */
    _calculatePower(country) {
        const { army, navy, airforce, morale, supplyRate } = country.military;
        const techMultiplier = 1 + (country.techLevel - 50) / 100;
        const moraleMultiplier = morale / 80;

        return (army * 1.0 + navy * 1.5 + airforce * 2.0)
            * techMultiplier
            * moraleMultiplier
            * supplyRate;
    }

    /**
     * 軍の維持管理
     */
    _maintainMilitary(country) {
        // 士気の自然回復
        const baseMorale = 50 + country.militarySpending * 40;
        country.military.morale += (baseMorale - country.military.morale) * 0.05;
        country.military.morale = Math.round(Math.max(10, Math.min(100, country.military.morale)));

        // 補給率
        const budgetRatio = country.militarySpending * 3;
        country.military.supplyRate = Math.min(1, 0.5 + budgetRatio * 0.5);
        country.military.supplyRate = Math.round(country.military.supplyRate * 100) / 100;
    }

    /**
     * 軍の増強
     */
    recruit(country, branch, amount) {
        const costs = { army: 100, navy: 250, airforce: 300 };
        const cost = costs[branch] * amount;
        if (country.treasury < cost) {
            return { success: false, message: '資金不足です' };
        }
        country.treasury -= cost;
        country.military[branch] += amount;
        return { success: true, message: `${branch}を${amount}部隊増強 (費用: ${cost})` };
    }

    /**
     * 戦力サマリー
     */
    getPowerSummary(country) {
        const power = this._calculatePower(country);
        return {
            totalPower: Math.round(power),
            army: country.military.army,
            navy: country.military.navy,
            airforce: country.military.airforce,
            morale: country.military.morale,
            supplyRate: country.military.supplyRate,
        };
    }

    getRecentBattles(count = 5) {
        return this.battleLog.slice(-count);
    }
}
