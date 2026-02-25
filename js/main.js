// ============================================================
// GeoSupreme — メインゲームループ（195カ国対応版）
// ============================================================

import { getInitialCountries, getCountryList, REGIONS } from './data/countries.js';
import { EconomyEngine } from './engine/economy.js';
import { PoliticsEngine } from './engine/politics.js';
import { DiplomacyEngine } from './engine/diplomacy.js';
import { MilitaryEngine } from './engine/military.js';
import { ResearchEngine } from './engine/research.js';
import { AIEngine } from './engine/ai.js';
import { WorldMap } from './ui/map.js';
import { PanelsUI } from './ui/panels.js';
import { Dashboard } from './ui/dashboard.js';
import { NotificationSystem } from './ui/notifications.js';

class GeoSupreme {
    constructor() {
        this.countries = null;
        this.playerCountryId = null;
        this.spectatorMode = false;
        this.viewCountryId = null; // 観戦モードで表示する国
        this.turn = 0;
        this.autoPlayInterval = null;
        this.autoPlaySpeed = 0;

        this.engines = {
            economy: new EconomyEngine(),
            politics: new PoliticsEngine(),
            diplomacy: new DiplomacyEngine(),
            military: new MilitaryEngine(),
            research: new ResearchEngine(),
            ai: new AIEngine(),
        };

        this.notifications = new NotificationSystem();
        this.worldMap = null;
        this.panels = null;
        this.dashboard = null;
        this.history = { gdp: [], dar: [], treasury: [] };

        this._initTitleScreen();
    }

    // ─── タイトル画面（リージョンフィルター＋検索） ───
    _initTitleScreen() {
        const grid = document.querySelector('.country-select-grid');
        const startBtn = document.getElementById('btn-start');
        const searchInput = document.getElementById('country-search');
        const regionTabs = document.querySelectorAll('.region-tab');
        let selected = null;
        let currentRegion = 'ALL';

        const countryList = getCountryList();

        const renderGrid = (filter = '', region = 'ALL') => {
            grid.innerHTML = '';
            const filtered = countryList.filter(c => {
                const matchRegion = region === 'ALL' || c.region === region;
                const matchSearch = !filter || c.name.includes(filter) || c.nameEn.toLowerCase().includes(filter.toLowerCase());
                return matchRegion && matchSearch;
            });

            filtered.forEach(c => {
                const card = document.createElement('div');
                card.className = 'country-card' + (selected === c.id ? ' selected' : '');
                card.dataset.id = c.id;
                card.innerHTML = `<div class="flag">${c.flag}</div><div class="name">${c.name}</div>`;
                card.addEventListener('click', () => {
                    grid.querySelectorAll('.country-card').forEach(el => el.classList.remove('selected'));
                    card.classList.add('selected');
                    selected = c.id;
                    startBtn.disabled = false;
                    document.getElementById('selected-country-info').innerHTML = `
            <span style="font-size:2rem">${c.flag}</span>
            <strong>${c.name}</strong> (${c.nameEn}) — ${c.regionName}
          `;
                });
                grid.appendChild(card);
            });

            document.getElementById('country-count').textContent = `${filtered.length}カ国`;
        };

        // リージョンタブ
        regionTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                regionTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                currentRegion = tab.dataset.region;
                renderGrid(searchInput.value, currentRegion);
            });
        });

        // 検索
        searchInput.addEventListener('input', () => {
            renderGrid(searchInput.value, currentRegion);
        });

        // 初期表示
        renderGrid();

        startBtn.addEventListener('click', () => {
            if (!selected) return;
            this._startGame(selected, false);
        });

        // 観戦モード
        document.getElementById('btn-spectate').addEventListener('click', () => {
            this._startGame(selected || 'us', true);
        });
    }

    // ─── ゲーム開始 ───
    _startGame(countryId, spectator = false) {
        this.playerCountryId = spectator ? '__spectator__' : countryId;
        this.spectatorMode = spectator;
        this.viewCountryId = countryId || 'us';
        this.countries = getInitialCountries();
        this.turn = 0;

        document.getElementById('title-screen').classList.add('hidden');
        setTimeout(() => {
            document.getElementById('title-screen').style.display = 'none';
            document.getElementById('game-container').classList.add('active');
            this._initGame();
        }, 800);
    }

    async _initGame() {
        this.worldMap = new WorldMap('world-map');
        await this.worldMap.init(this.countries);
        this.worldMap.onCountryClick = (id) => {
            if (id !== this.playerCountryId) {
                const tabs = document.querySelectorAll('.sidebar-tab');
                tabs.forEach(t => t.classList.remove('active'));
                document.querySelector('[data-tab="diplomacy"]').classList.add('active');
                this.panels.currentTab = 'diplomacy';
                this.panels.render();
            }
        };

        this.panels = new PanelsUI(this);
        this.dashboard = new Dashboard(this);

        document.getElementById('btn-next-turn').addEventListener('click', () => this.nextTurn());

        document.querySelectorAll('.speed-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this._setAutoPlay(parseInt(btn.dataset.speed));
            });
        });

        // 観戦モード: マップクリックで表示国切替
        if (this.spectatorMode) {
            this.worldMap.onCountryClick = (id) => {
                if (this.countries[id]) {
                    this.viewCountryId = id;
                    this._renderAll();
                }
            };
        }

        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') e.target.classList.remove('active');
        });
        document.getElementById('modal-close').addEventListener('click', () => {
            document.getElementById('modal-overlay').classList.remove('active');
        });

        this._renderAll();
        if (this.spectatorMode) {
            this.notifications.info('👁️ 観戦モード: マップ上の国をクリックで表示切替');
            // 観戦モードは自動再生のデフォルトをx1に
            this._setAutoPlay(1);
            document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
            document.querySelector('[data-speed="1"]').classList.add('active');
        } else {
            const player = this.getPlayerCountry();
            this.notifications.info(`${player.flag} ${player.name}として統治を開始します`);
        }
    }

    // ─── ターン処理 ───
    nextTurn() {
        this.turn++;

        this.engines.economy.update(this.countries, this.playerCountryId);
        this.engines.politics.update(this.countries, this.turn);
        this.engines.diplomacy.update(this.countries, this.turn);
        this.engines.military.update(this.countries, this.engines.diplomacy, this.engines.politics);
        this.engines.research.update(this.countries, this.turn);
        // 観戦モードでは全国がAI
        this.engines.ai.update(this.countries, this.spectatorMode ? '__spectator__' : this.playerCountryId, this.engines, this.turn);

        const viewTarget = this.getPlayerCountry();
        if (viewTarget) {
            this.history.gdp.push(viewTarget.gdpPerCapita);
            this.history.dar.push(viewTarget.dar);
            this.history.treasury.push(viewTarget.treasury);
        }

        // イベント通知
        const recentEvents = this.engines.politics.getRecentEvents(1);
        const lastEvent = recentEvents[recentEvents.length - 1];
        if (lastEvent?.turn === this.turn) {
            const type = lastEvent.type === 'election' ? 'info' :
                lastEvent.type === 'coup' ? 'error' : 'warning';
            this.notifications.show(lastEvent.message, type);
        }

        const recentRes = this.engines.research.getRecentCompletions(1);
        const lastRes = recentRes[recentRes.length - 1];
        if (lastRes?.turn === this.turn && lastRes.country === this.playerCountryId) {
            this.notifications.success(lastRes.message);
        }

        this._renderAll();
    }

    _renderAll() {
        this.dashboard.updateHeader();
        this.dashboard.updateEvents();
        this.panels.render();
        const mapFocusId = this.spectatorMode ? this.viewCountryId : this.playerCountryId;
        this.worldMap.updateColors(this.countries, mapFocusId, this.engines.diplomacy);
    }

    _setAutoPlay(speed) {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
        this.autoPlaySpeed = speed;
        if (speed > 0) {
            const intervals = { 1: 2000, 2: 800, 3: 300 };
            this.autoPlayInterval = setInterval(() => this.nextTurn(), intervals[speed] || 1000);
        }
    }

    getPlayerCountry() {
        if (this.spectatorMode) {
            return this.countries?.[this.viewCountryId];
        }
        return this.countries?.[this.playerCountryId];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.game = new GeoSupreme();
});
