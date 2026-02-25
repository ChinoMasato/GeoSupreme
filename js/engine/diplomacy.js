// ============================================================
// GeoSupreme — 外交エンジン
// Supreme Ruler参考: 柔軟な取引、同盟、制裁
// ============================================================

export const DIPLOMACY_ACTIONS = {
    TRADE_AGREEMENT: 'trade_agreement',
    ALLIANCE: 'alliance',
    AID: 'aid',
    SANCTION: 'sanction',
    DECLARE_WAR: 'declare_war',
    PEACE: 'peace',
    IMPROVE_RELATIONS: 'improve_relations',
};

const DIPLO = {
    // 関係値の自然回帰率
    naturalDecay: 0.01,
    // アクションの効果
    effects: {
        trade_agreement: 10,
        alliance: 25,
        aid: 15,
        sanction: -20,
        declare_war: -80,
        peace: 30,
        improve_relations: 8,
    },
    // 同盟閾値
    allianceThreshold: 50,
    // 宣戦閾値
    warThreshold: -50,
};

export class DiplomacyEngine {
    constructor() {
        this.treaties = {}; // "countryA_countryB" -> { type, turn }
        this.wars = new Set(); // "attacker_defender"のセット
        this.actionLog = [];
    }

    /**
     * 外交の自然更新（関係値の緩やかな中立回帰）
     */
    update(countries, turn) {
        const ids = Object.keys(countries);
        for (let i = 0; i < ids.length; i++) {
            for (let j = i + 1; j < ids.length; j++) {
                const a = countries[ids[i]];
                const b = countries[ids[j]];
                const rel = a.relations[b.id] || 0;

                // 中立への緩やかな回帰
                if (Math.abs(rel) > 5) {
                    const decay = -Math.sign(rel) * DIPLO.naturalDecay * Math.abs(rel);
                    a.relations[b.id] = Math.round((rel + decay) * 10) / 10;
                    b.relations[a.id] = a.relations[b.id]; // 対称
                }
            }
        }
    }

    /**
     * 外交アクション実行
     */
    executeAction(action, actorId, targetId, countries, turn) {
        const actor = countries[actorId];
        const target = countries[targetId];
        if (!actor || !target) return { success: false, message: '不正な国家ID' };

        const effect = DIPLO.effects[action] || 0;
        const pairKey = [actorId, targetId].sort().join('_');

        switch (action) {
            case DIPLOMACY_ACTIONS.TRADE_AGREEMENT:
                if (this.treaties[pairKey]?.type === 'trade') {
                    return { success: false, message: '既に貿易協定が存在します' };
                }
                this.treaties[pairKey] = { type: 'trade', turn };
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `${actor.name}と${target.name}が貿易協定を締結` };

            case DIPLOMACY_ACTIONS.ALLIANCE:
                if ((actor.relations[target.id] || 0) < DIPLO.allianceThreshold) {
                    return { success: false, message: '関係値が同盟に必要な水準(50)に達していません' };
                }
                this.treaties[pairKey] = { type: 'alliance', turn };
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `${actor.name}と${target.name}が同盟を結成！` };

            case DIPLOMACY_ACTIONS.AID:
                const aidAmount = Math.round(actor.treasury * 0.05);
                if (aidAmount < 100) {
                    return { success: false, message: '援助に十分な資金がありません' };
                }
                actor.treasury -= aidAmount;
                target.treasury += aidAmount;
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `${actor.name}が${target.name}に${aidAmount}の経済援助` };

            case DIPLOMACY_ACTIONS.SANCTION:
                this.treaties[pairKey] = { type: 'sanction', turn };
                this._modifyRelation(actor, target, effect);
                // 制裁対象の経済にダメージ
                target.gdpPerCapita *= 0.98;
                return { success: true, message: `${actor.name}が${target.name}に経済制裁を発動` };

            case DIPLOMACY_ACTIONS.DECLARE_WAR:
                if (this.wars.has(pairKey)) {
                    return { success: false, message: '既に交戦中です' };
                }
                this.wars.add(pairKey);
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `⚔️ ${actor.name}が${target.name}に宣戦布告！` };

            case DIPLOMACY_ACTIONS.PEACE:
                if (!this.wars.has(pairKey)) {
                    return { success: false, message: '交戦していません' };
                }
                this.wars.delete(pairKey);
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `🕊️ ${actor.name}と${target.name}が和平合意` };

            case DIPLOMACY_ACTIONS.IMPROVE_RELATIONS:
                const cost = 500;
                if (actor.treasury < cost) {
                    return { success: false, message: '資金不足' };
                }
                actor.treasury -= cost;
                this._modifyRelation(actor, target, effect);
                return { success: true, message: `${actor.name}が${target.name}との関係改善に外交努力` };

            default:
                return { success: false, message: '不明なアクション' };
        }
    }

    /**
     * 戦争中かチェック
     */
    isAtWar(countryA, countryB) {
        const pairKey = [countryA, countryB].sort().join('_');
        return this.wars.has(pairKey);
    }

    /**
     * 国の全戦争相手を取得
     */
    getWarTargets(countryId) {
        const targets = [];
        this.wars.forEach(pair => {
            const [a, b] = pair.split('_');
            if (a === countryId) targets.push(b);
            if (b === countryId) targets.push(a);
        });
        return targets;
    }

    /**
     * 国の同盟国を取得
     */
    getAllies(countryId) {
        const allies = [];
        Object.entries(this.treaties).forEach(([key, treaty]) => {
            if (treaty.type === 'alliance') {
                const [a, b] = key.split('_');
                if (a === countryId) allies.push(b);
                if (b === countryId) allies.push(a);
            }
        });
        return allies;
    }

    _modifyRelation(countryA, countryB, delta) {
        countryA.relations[countryB.id] = Math.max(-100,
            Math.min(100, (countryA.relations[countryB.id] || 0) + delta));
        countryB.relations[countryA.id] = countryA.relations[countryB.id];
    }
}
