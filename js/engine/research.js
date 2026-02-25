// ============================================================
// GeoSupreme — 研究エンジン
// Supreme Ruler参考: 技術ツリー（経済・社会・軍事）
// ============================================================

import { RESEARCH_PROJECTS } from '../data/countries.js';

export class ResearchEngine {
    constructor() {
        this.researchLog = [];
    }

    /**
     * 研究の進行（ターンごと）
     */
    update(countries, turn) {
        Object.values(countries).forEach(country => {
            this._progressResearch(country, turn);
            this._generateResearchPoints(country);
        });
    }

    /**
     * 研究ポイント生成
     */
    _generateResearchPoints(country) {
        const basePoints = country.techLevel * 0.5 + 10;
        const popBonus = Math.log10(country.population) * 2;
        const gdpBonus = Math.log10(country.gdpPerCapita) * 3;
        let speedMultiplier = 1;

        // 研究済み技術によるボーナス
        (country.researchedTechs || []).forEach(techId => {
            const tech = RESEARCH_PROJECTS[techId];
            if (tech?.effects?.researchSpeed) {
                speedMultiplier += tech.effects.researchSpeed;
            }
        });

        country.researchPoints += Math.round((basePoints + popBonus + gdpBonus) * speedMultiplier);
    }

    /**
     * 研究の進行処理
     */
    _progressResearch(country, turn) {
        if (!country.currentResearch) return;

        const project = RESEARCH_PROJECTS[country.currentResearch];
        if (!project) {
            country.currentResearch = null;
            return;
        }

        // 進行
        country.researchProgress += 1;

        if (country.researchProgress >= project.turns) {
            // 研究完了！
            this._completeResearch(country, project, turn);
        }
    }

    /**
     * 研究完了処理
     */
    _completeResearch(country, project, turn) {
        if (!country.researchedTechs) country.researchedTechs = [];
        country.researchedTechs.push(project.id);

        // 効果を適用
        this._applyEffects(country, project.effects);

        // 技術レベル上昇
        country.techLevel = Math.min(100, country.techLevel + 2);

        // ログ
        this.researchLog.push({
            turn, country: country.id,
            tech: project.name,
            message: `${country.name}が「${project.name}」の研究を完了！`,
        });

        // リセット
        country.currentResearch = null;
        country.researchProgress = 0;
    }

    /**
     * 研究効果の適用
     */
    _applyEffects(country, effects) {
        if (!effects) return;

        // 生産ボーナス
        if (effects.mineralProduction) {
            country.production.minerals *= (1 + effects.mineralProduction);
        }
        if (effects.oilProduction) {
            country.production.oil *= (1 + effects.oilProduction);
        }
        if (effects.energyProduction) {
            country.production.energy *= (1 + effects.energyProduction);
        }
        if (effects.industrialProduction) {
            country.production.industrialGoods *= (1 + effects.industrialProduction);
        }
        if (effects.consumerProduction) {
            country.production.consumerGoods *= (1 + effects.consumerProduction);
        }
        if (effects.foodProduction) {
            country.production.food *= (1 + effects.foodProduction);
        }

        // DAR ボーナス
        if (effects.darBonus) {
            country.dar = Math.min(100, country.dar + effects.darBonus);
        }

        // GDP 成長
        if (effects.gdpGrowth) {
            country.gdpPerCapita *= (1 + effects.gdpGrowth);
        }

        // 軍事ボーナス
        if (effects.armyStrength) {
            country.military.army = Math.round(country.military.army * (1 + effects.armyStrength));
        }
        if (effects.navyStrength) {
            country.military.navy = Math.round(country.military.navy * (1 + effects.navyStrength));
        }
        if (effects.airStrength) {
            country.military.airforce = Math.round(country.military.airforce * (1 + effects.airStrength));
        }

        // 人口
        if (effects.populationGrowth) {
            country.population = Math.round(country.population * (1 + effects.populationGrowth));
        }
    }

    /**
     * 研究開始
     */
    startResearch(country, techId) {
        const project = RESEARCH_PROJECTS[techId];
        if (!project) {
            return { success: false, message: '不明な研究プロジェクト' };
        }

        // 既に研究済みか
        if ((country.researchedTechs || []).includes(techId)) {
            return { success: false, message: 'この技術は研究済みです' };
        }

        // 前提技術チェック
        for (const prereq of project.prereqs) {
            if (!(country.researchedTechs || []).includes(prereq)) {
                const prereqName = RESEARCH_PROJECTS[prereq]?.name || prereq;
                return { success: false, message: `前提技術「${prereqName}」が未研究です` };
            }
        }

        // 進行中の研究があるか
        if (country.currentResearch) {
            const current = RESEARCH_PROJECTS[country.currentResearch];
            return { success: false, message: `「${current.name}」が研究中です。完了を待ってください` };
        }

        // コストチェック
        if (country.researchPoints < project.cost) {
            return { success: false, message: `研究ポイント不足（必要: ${project.cost}, 保有: ${country.researchPoints}）` };
        }

        country.researchPoints -= project.cost;
        country.currentResearch = techId;
        country.researchProgress = 0;

        return { success: true, message: `「${project.name}」の研究を開始（${project.turns}ターン）` };
    }

    /**
     * 利用可能な研究のリスト
     */
    getAvailableResearch(country) {
        return Object.values(RESEARCH_PROJECTS).filter(project => {
            // 未研究
            if ((country.researchedTechs || []).includes(project.id)) return false;
            // 進行中
            if (country.currentResearch === project.id) return false;
            // 前提技術クリア
            return project.prereqs.every(p => (country.researchedTechs || []).includes(p));
        });
    }

    getRecentCompletions(count = 5) {
        return this.researchLog.slice(-count);
    }
}
