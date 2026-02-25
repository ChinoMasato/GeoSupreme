// ============================================================
// GeoSupreme — サイドバーパネルUI
// ============================================================

import { RESOURCE_LABELS, RESEARCH_PROJECTS, GOVERNMENT_TYPES, RESOURCE_KEYS, INITIAL_MARKET_PRICES } from '../data/countries.js';
import { DIPLOMACY_ACTIONS } from '../engine/diplomacy.js';

const RESOURCE_ICONS = {
  oil: '🛢️', food: '🌾', minerals: '⛏️',
  industrialGoods: '🏭', consumerGoods: '🛒', energy: '⚡',
};

const GOV_LABELS = {
  [GOVERNMENT_TYPES.DEMOCRACY]: '民主主義',
  [GOVERNMENT_TYPES.AUTHORITARIAN]: '権威主義',
  [GOVERNMENT_TYPES.COMMUNIST]: '共産主義',
};

export class PanelsUI {
  constructor(gameState) {
    this.game = gameState;
    this.currentTab = 'economy';
    this.selectedDiploTarget = null;
    this._initTabs();
  }

  _initTabs() {
    const tabs = document.querySelectorAll('.sidebar-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.currentTab = tab.dataset.tab;
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.render();
      });
    });
  }

  render() {
    const panels = document.querySelectorAll('.panel');
    panels.forEach(p => p.classList.remove('active'));
    const activePanel = document.getElementById(`panel-${this.currentTab}`);
    if (activePanel) activePanel.classList.add('active');

    const country = this.game.getPlayerCountry();
    if (!country) return;

    switch (this.currentTab) {
      case 'economy': this._renderEconomy(country); break;
      case 'market': this._renderMarket(); break;
      case 'diplomacy': this._renderDiplomacy(country); break;
      case 'military': this._renderMilitary(country); break;
      case 'research': this._renderResearch(country); break;
    }
  }

  // ─── 経済パネル ───
  _renderEconomy(country) {
    const panel = document.getElementById('panel-economy');
    const summary = this.game.engines.economy.getSummary(country);

    panel.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">📊 経済概要</div>
        <div class="data-row">
          <span class="label">GDP (総額)</span>
          <span class="value">$${summary.gdpTotal.toLocaleString()}B</span>
        </div>
        <div class="data-row">
          <span class="label">GDP/人</span>
          <span class="value">$${summary.gdpPerCapita.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">国庫</span>
          <span class="value ${summary.treasury > 0 ? 'positive' : 'negative'}">$${summary.treasury.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">税収</span>
          <span class="value positive">+$${summary.taxRevenue.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">支出</span>
          <span class="value negative">-$${summary.expenses.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">貿易収支</span>
          <span class="value ${summary.tradeBalance >= 0 ? 'positive' : 'negative'}">${summary.tradeBalance >= 0 ? '+' : ''}$${summary.tradeBalance.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">財政収支</span>
          <span class="value ${summary.budgetBalance >= 0 ? 'positive' : 'negative'}">${summary.budgetBalance >= 0 ? '+' : ''}$${summary.budgetBalance.toLocaleString()}</span>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">🎛️ 政策スライダー</div>
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">税率</span>
            <span class="slider-value" id="tax-display">${Math.round(country.taxRate * 100)}%</span>
          </div>
          <input type="range" id="slider-tax" min="5" max="50" value="${Math.round(country.taxRate * 100)}" step="1">
        </div>
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">社会支出</span>
            <span class="slider-value" id="social-display">${Math.round(country.socialSpending * 100)}%</span>
          </div>
          <input type="range" id="slider-social" min="10" max="80" value="${Math.round(country.socialSpending * 100)}" step="1">
        </div>
        <div class="slider-group">
          <div class="slider-header">
            <span class="slider-label">軍事費</span>
            <span class="slider-value" id="military-display">${Math.round(country.militarySpending * 100)}%</span>
          </div>
          <input type="range" id="slider-military" min="2" max="40" value="${Math.round(country.militarySpending * 100)}" step="1">
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">📦 資源・備蓄</div>
        ${Object.keys(RESOURCE_LABELS).map(key => {
      const net = country.production[key] - country.consumption[key];
      const netStr = net >= 0 ? `+${net.toFixed(0)}` : `${net.toFixed(0)}`;
      const price = this.game.engines.economy.marketPrices[key];
      return `
            <div class="resource-item">
              <span class="resource-icon">${RESOURCE_ICONS[key]}</span>
              <div class="resource-info">
                <div class="resource-name">${RESOURCE_LABELS[key]}  <span style="color:var(--text-muted);font-size:0.65rem">$${price.toFixed(0)}</span></div>
                <div class="resource-values">
                  <span class="resource-stock">${Math.round(country.stockpile[key])}</span>
                  <span class="resource-net ${net >= 0 ? 'positive' : 'negative'}">${netStr}/月</span>
                </div>
              </div>
            </div>
          `;
    }).join('')}
      </div>

      <div class="panel-section">
        <div class="panel-section-title">👥 国民</div>
        <div class="data-row">
          <span class="label">人口</span>
          <span class="value">${(country.population / 1e6).toFixed(1)}M</span>
        </div>
        <div class="data-row">
          <span class="label">政体</span>
          <span class="value">${GOV_LABELS[country.government] || country.government}</span>
        </div>
        <div class="data-row">
          <span class="label">国内支持率 (DAR)</span>
          <span class="value ${country.dar > 50 ? 'positive' : 'negative'}">${country.dar.toFixed(1)}%</span>
        </div>
        <div class="bar-gauge"><div class="fill ${country.dar > 60 ? 'green' : country.dar > 35 ? 'amber' : 'red'}" style="width:${country.dar}%"></div></div>
        <div class="data-row" style="margin-top:8px">
          <span class="label">軍部支持 (MAR)</span>
          <span class="value ${country.mar > 50 ? 'positive' : 'negative'}">${country.mar.toFixed(1)}%</span>
        </div>
        <div class="bar-gauge"><div class="fill blue" style="width:${country.mar}%"></div></div>
      </div>
    `;

    // スライダーイベント
    this._bindSliders(country);
  }

  _bindSliders(country) {
    const taxSlider = document.getElementById('slider-tax');
    const socialSlider = document.getElementById('slider-social');
    const militarySlider = document.getElementById('slider-military');

    if (taxSlider) {
      taxSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) / 100;
        const oldVal = country.taxRate;
        country.taxRate = val;
        document.getElementById('tax-display').textContent = e.target.value + '%';
        // ショック（急な変化）
        if (Math.abs(val - oldVal) > 0.05) {
          this.game.engines.politics.addShock(country.id, Math.abs(val - oldVal) * 10);
        }
      });
    }

    if (socialSlider) {
      socialSlider.addEventListener('input', (e) => {
        country.socialSpending = parseInt(e.target.value) / 100;
        document.getElementById('social-display').textContent = e.target.value + '%';
      });
    }

    if (militarySlider) {
      militarySlider.addEventListener('input', (e) => {
        country.militarySpending = parseInt(e.target.value) / 100;
        document.getElementById('military-display').textContent = e.target.value + '%';
      });
    }
  }

  // ─── 世界市場パネル ───
  _renderMarket() {
    const panel = document.getElementById('panel-market');
    const eco = this.game.engines.economy;

    panel.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">📈 世界資源市場</div>
        <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:10px">
          ターン ${this.game.turn} — 需給バランスで価格が変動
        </div>
        ${RESOURCE_KEYS.map(key => {
      const price = eco.marketPrices[key];
      const base = INITIAL_MARKET_PRICES[key];
      const change = ((price - base) / base * 100).toFixed(1);
      const changeColor = change >= 0 ? 'var(--accent-primary)' : 'var(--accent-danger)';
      const changeSign = change >= 0 ? '+' : '';
      const history = eco.priceHistory[key] || [];
      const sparkline = this._sparklineSVG(history, key);
      const supply = Math.round(eco.worldSupply[key] || 0);
      const demand = Math.round(eco.worldDemand[key] || 0);
      const sdRatio = supply > 0 ? (demand / supply).toFixed(2) : '∞';
      const sdColor = demand > supply ? 'var(--accent-danger)' : 'var(--accent-primary)';

      return `
          <div class="market-item">
            <div class="market-header">
              <span class="resource-icon">${RESOURCE_ICONS[key]}</span>
              <span class="market-name">${RESOURCE_LABELS[key]}</span>
              <span class="market-price" style="color:${changeColor}">
                $${price.toFixed(1)}
                <span style="font-size:0.65rem">(${changeSign}${change}%)</span>
              </span>
            </div>
            ${sparkline}
            <div class="market-sd">
              <span>供給 <b>${supply}</b></span>
              <span style="color:${sdColor}">需/供 ${sdRatio}</span>
              <span>需要 <b>${demand}</b></span>
            </div>
          </div>`;
    }).join('')}
      </div>
    `;
  }

  _sparklineSVG(data, key) {
    if (data.length < 2) return '<div style="height:30px"></div>';

    const w = 260, h = 36, pad = 2;
    const min = Math.min(...data) * 0.95;
    const max = Math.max(...data) * 1.05;
    const range = max - min || 1;

    const points = data.map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (w - pad * 2);
      const y = pad + (1 - (v - min) / range) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    // 現在値が基準価格より高いか低いか
    const base = INITIAL_MARKET_PRICES[key];
    const cur = data[data.length - 1];
    const color = cur >= base ? '#00d4aa' : '#ef4444';

    // 基準線のY位置
    const baseY = pad + (1 - (base - min) / range) * (h - pad * 2);

    return `
      <svg width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;margin:3px 0">
        <line x1="${pad}" y1="${baseY.toFixed(1)}" x2="${w - pad}" y2="${baseY.toFixed(1)}"
              stroke="rgba(255,255,255,0.1)" stroke-width="1" stroke-dasharray="3,3"/>
        <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="${data.length > 0 ? (pad + ((data.length - 1) / (data.length - 1)) * (w - pad * 2)).toFixed(1) : 0}"
                cy="${(pad + (1 - (cur - min) / range) * (h - pad * 2)).toFixed(1)}"
                r="2.5" fill="${color}"/>
      </svg>`;
  }

  // ─── 外交パネル ───
  _renderDiplomacy(country) {
    const panel = document.getElementById('panel-diplomacy');
    const allCountries = this.game.countries;

    // 一括で同盟・戦争を取得
    const allies = new Set(this.game.engines.diplomacy.getAllies(country.id));
    const enemies = new Set(this.game.engines.diplomacy.getWarTargets(country.id));

    const countryList = Object.values(allCountries)
      .filter(c => c.id !== country.id)
      .sort((a, b) => (country.relations[b.id] || 0) - (country.relations[a.id] || 0));

    const filterValue = this._diploFilter || '';
    const filtered = filterValue
      ? countryList.filter(c => c.name.includes(filterValue) || (c.nameEn && c.nameEn.toLowerCase().includes(filterValue.toLowerCase())))
      : countryList;
    const display = filtered.slice(0, 60);

    panel.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">🌐 外交関係 (${filtered.length}カ国)</div>
        <input type="text" id="diplo-search" class="diplo-search-input" placeholder="🔍 国名で検索..." value="${filterValue}">
        ${display.map(target => {
      const rel = country.relations[target.id] || 0;
      const relClass = rel > 30 ? 'friendly' : rel > -30 ? 'neutral' : 'hostile';
      const isAtWar = enemies.has(target.id);
      const isAlly = allies.has(target.id);
      let statusTag = '';
      if (isAtWar) statusTag = ' <span style="color:var(--accent-danger)">⚔️交戦中</span>';
      else if (isAlly) statusTag = ' <span style="color:var(--accent-info)">🤝同盟</span>';

      return `
            <div class="diplo-item" data-target="${target.id}">
              <span class="diplo-flag">${target.flag}</span>
              <div class="diplo-info">
                <div class="diplo-name">${target.name}${statusTag}</div>
                <div class="diplo-gov">${GOV_LABELS[target.government] || target.government}</div>
              </div>
              <span class="diplo-relation ${relClass}">${rel > 0 ? '+' : ''}${Math.round(rel)}</span>
            </div>
          `;
    }).join('')}
        ${filtered.length > 60 ? '<div style="color:var(--text-muted);font-size:0.72rem;text-align:center;padding:6px">検索で絞り込んでください</div>' : ''}
      </div>
    `;

    // 検索入力
    const searchInput = document.getElementById('diplo-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this._diploFilter = e.target.value;
        this._renderDiplomacy(country);
        const newInput = document.getElementById('diplo-search');
        if (newInput) { newInput.focus(); newInput.selectionStart = newInput.selectionEnd = newInput.value.length; }
      });
    }

    // 各国クリックで外交メニュー
    panel.querySelectorAll('.diplo-item').forEach(item => {
      item.addEventListener('click', () => {
        const targetId = item.dataset.target;
        this._openDiploModal(country, allCountries[targetId]);
      });
    });
  }

  _openDiploModal(player, target) {
    const modal = document.getElementById('diplo-modal');
    const overlay = document.getElementById('modal-overlay');
    if (!modal || !overlay) return;

    const rel = player.relations[target.id] || 0;
    const isAtWar = this.game.engines.diplomacy.isAtWar(player.id, target.id);

    document.getElementById('modal-target-name').textContent = target.flag + ' ' + target.name;

    const body = document.getElementById('modal-body');
    const gdpTotal = Math.round(target.gdpPerCapita * target.population / 1e9);
    body.innerHTML = `
      <div class="data-row"><span class="label">関係値</span><span class="value">${Math.round(rel)}</span></div>
      <div class="data-row"><span class="label">GDP</span><span class="value">$${gdpTotal.toLocaleString()}B</span></div>
      <div class="data-row"><span class="label">軍事力</span><span class="value">${this.game.engines.military.getPowerSummary(target).totalPower}</span></div>
      <div class="data-row"><span class="label">技術Lv</span><span class="value">${target.techLevel}</span></div>
    `;

    const actions = document.getElementById('modal-actions');
    actions.innerHTML = '';

    const addBtn = (label, action, classes = '') => {
      const btn = document.createElement('button');
      btn.className = `action-btn ${classes}`;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        const result = this.game.engines.diplomacy.executeAction(
          action, player.id, target.id, this.game.countries, this.game.turn
        );
        if (result.success) {
          this.game.notifications.success(result.message);
        } else {
          this.game.notifications.error(result.message);
        }
        overlay.classList.remove('active');
        this.render();
      });
      actions.appendChild(btn);
    };

    addBtn('🤝 関係改善', DIPLOMACY_ACTIONS.IMPROVE_RELATIONS);
    addBtn('📊 貿易協定', DIPLOMACY_ACTIONS.TRADE_AGREEMENT);
    if (!isAtWar) {
      addBtn('💰 経済援助', DIPLOMACY_ACTIONS.AID);
      addBtn('🛡️ 同盟締結', DIPLOMACY_ACTIONS.ALLIANCE, 'primary');
      addBtn('🚫 経済制裁', DIPLOMACY_ACTIONS.SANCTION, 'danger');
      addBtn('⚔️ 宣戦布告', DIPLOMACY_ACTIONS.DECLARE_WAR, 'danger');
    } else {
      addBtn('🕊️ 和平交渉', DIPLOMACY_ACTIONS.PEACE, 'primary');
    }

    overlay.classList.add('active');
  }

  // ─── 軍事パネル ───
  _renderMilitary(country) {
    const panel = document.getElementById('panel-military');
    const power = this.game.engines.military.getPowerSummary(country);

    panel.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">⚔️ 軍事力</div>
        <div class="data-row">
          <span class="label">総合戦力</span>
          <span class="value" style="color:var(--accent-danger)">${power.totalPower.toLocaleString()}</span>
        </div>
        <div class="data-row">
          <span class="label">士気</span>
          <span class="value ${power.morale > 60 ? 'positive' : 'negative'}">${power.morale}%</span>
        </div>
        <div class="bar-gauge"><div class="fill ${power.morale > 70 ? 'green' : 'amber'}" style="width:${power.morale}%"></div></div>
        <div class="data-row" style="margin-top:8px">
          <span class="label">補給率</span>
          <span class="value">${Math.round(power.supplyRate * 100)}%</span>
        </div>
        <div class="bar-gauge"><div class="fill blue" style="width:${power.supplyRate * 100}%"></div></div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">🏗️ 兵力</div>

        <div class="military-unit">
          <span class="unit-icon">🪖</span>
          <div class="unit-info">
            <div class="unit-name">陸軍</div>
            <div class="recruit-controls">
              <button class="recruit-btn" data-branch="army" data-amount="10">+10</button>
              <button class="recruit-btn" data-branch="army" data-amount="50">+50</button>
            </div>
          </div>
          <span class="unit-count">${power.army}</span>
        </div>

        <div class="military-unit">
          <span class="unit-icon">🚢</span>
          <div class="unit-info">
            <div class="unit-name">海軍</div>
            <div class="recruit-controls">
              <button class="recruit-btn" data-branch="navy" data-amount="5">+5</button>
              <button class="recruit-btn" data-branch="navy" data-amount="20">+20</button>
            </div>
          </div>
          <span class="unit-count">${power.navy}</span>
        </div>

        <div class="military-unit">
          <span class="unit-icon">✈️</span>
          <div class="unit-info">
            <div class="unit-name">空軍</div>
            <div class="recruit-controls">
              <button class="recruit-btn" data-branch="airforce" data-amount="5">+5</button>
              <button class="recruit-btn" data-branch="airforce" data-amount="20">+20</button>
            </div>
          </div>
          <span class="unit-count">${power.airforce}</span>
        </div>
      </div>

      <div class="panel-section">
        <div class="panel-section-title">📜 最近の戦闘</div>
        ${this.game.engines.military.getRecentBattles().length === 0
        ? '<div style="color:var(--text-muted);font-size:0.8rem">戦闘なし</div>'
        : this.game.engines.military.getRecentBattles().map(b => `
              <div class="data-row">
                <span class="label" style="font-size:0.75rem">${b.result}</span>
                <span class="value" style="font-size:0.7rem;color:var(--accent-danger)">損失: ${b.atkLoss}/${b.defLoss}</span>
              </div>
          `).join('')
      }
      </div>
    `;

    // 徴兵ボタン
    panel.querySelectorAll('.recruit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const branch = btn.dataset.branch;
        const amount = parseInt(btn.dataset.amount);
        const result = this.game.engines.military.recruit(country, branch, amount);
        if (result.success) {
          this.game.notifications.success(result.message);
        } else {
          this.game.notifications.error(result.message);
        }
        this._renderMilitary(country);
      });
    });
  }

  // ─── 研究パネル ───
  _renderResearch(country) {
    const panel = document.getElementById('panel-research');
    const available = this.game.engines.research.getAvailableResearch(country);
    const researched = country.researchedTechs || [];

    let currentHtml = '';
    if (country.currentResearch) {
      const current = RESEARCH_PROJECTS[country.currentResearch];
      const progress = Math.round((country.researchProgress / current.turns) * 100);
      currentHtml = `
        <div class="panel-section">
          <div class="panel-section-title">🔬 研究中</div>
          <div class="research-item">
            <div class="tech-name">${current.name}</div>
            <div class="tech-desc">${current.description}</div>
            <div class="tech-meta">
              <span>残り ${current.turns - country.researchProgress} ターン</span>
            </div>
            <div class="research-progress">
              <div class="bar-gauge"><div class="fill purple" style="width:${progress}%"></div></div>
            </div>
          </div>
        </div>
      `;
    }

    const catLabels = { economic: '経済', social: '社会', military: '軍事' };
    const catIcons = { economic: '💰', social: '🏛️', military: '⚔️' };

    panel.innerHTML = `
      <div class="panel-section">
        <div class="panel-section-title">📖 研究</div>
        <div class="data-row">
          <span class="label">研究ポイント</span>
          <span class="value" style="color:var(--accent-purple)">${country.researchPoints}</span>
        </div>
        <div class="data-row">
          <span class="label">技術レベル</span>
          <span class="value">${country.techLevel}</span>
        </div>
        <div class="bar-gauge"><div class="fill purple" style="width:${country.techLevel}%"></div></div>
      </div>

      ${currentHtml}

      <div class="panel-section">
        <div class="panel-section-title">📋 利用可能な研究</div>
        ${available.length === 0 && !country.currentResearch
        ? '<div style="color:var(--text-muted);font-size:0.8rem">利用可能な研究がありません</div>'
        : available.map(tech => `
              <div class="research-item ${country.researchPoints < tech.cost ? 'locked' : ''}" data-tech="${tech.id}">
                <div style="display:flex;align-items:center;gap:6px">
                  <span class="badge ${tech.category}">${catLabels[tech.category]}</span>
                  <span class="tech-name">${tech.name}</span>
                </div>
                <div class="tech-desc">${tech.description}</div>
                <div class="tech-meta">
                  <span>${catIcons[tech.category]} ${tech.turns}ターン</span>
                  <span>💡 ${tech.cost}RP</span>
                </div>
              </div>
          `).join('')
      }
      </div>

      <div class="panel-section">
        <div class="panel-section-title">✅ 研究済み</div>
        ${researched.length === 0
        ? '<div style="color:var(--text-muted);font-size:0.8rem">なし</div>'
        : researched.map(id => {
          const tech = RESEARCH_PROJECTS[id];
          return tech ? `<div class="research-item completed"><div class="tech-name">✅ ${tech.name}</div></div>` : '';
        }).join('')
      }
      </div>
    `;

    // 研究開始
    panel.querySelectorAll('.research-item[data-tech]').forEach(item => {
      if (item.classList.contains('locked')) return;
      item.addEventListener('click', () => {
        const techId = item.dataset.tech;
        const result = this.game.engines.research.startResearch(country, techId);
        if (result.success) {
          this.game.notifications.success(result.message);
        } else {
          this.game.notifications.error(result.message);
        }
        this._renderResearch(country);
      });
    });
  }
}
