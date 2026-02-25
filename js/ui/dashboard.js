// ============================================================
// GeoSupreme — ダッシュボード（ヘッダー統計 + フッターイベント）
// ============================================================

export class Dashboard {
    constructor(gameState) {
        this.game = gameState;
    }

    /**
     * ヘッダーの統計情報を更新
     */
    updateHeader() {
        const country = this.game.getPlayerCountry();
        if (!country) return;

        // プレイヤー情報
        const playerInfo = document.getElementById('player-info');
        if (playerInfo) {
            const spectatorBadge = this.game.spectatorMode ? ' <span style="color:var(--accent-purple);font-size:0.65rem">👁️観戦中</span>' : '';
            playerInfo.innerHTML = `
        <span class="flag">${country.flag}</span>
        <span class="name">${country.name}${spectatorBadge}</span>
      `;
        }

        // 統計
        const summary = this.game.engines.economy.getSummary(country);
        this._updateStat('stat-gdp', `$${summary.gdpTotal.toLocaleString()}B`, summary.budgetBalance >= 0 ? 'positive' : 'negative');
        this._updateStat('stat-dar', `${country.dar.toFixed(1)}%`, country.dar > 50 ? 'positive' : 'negative');
        this._updateStat('stat-treasury', `$${summary.treasury.toLocaleString()}`, summary.treasury > 0 ? 'positive' : 'negative');
        this._updateStat('stat-military', `${this.game.engines.military.getPowerSummary(country).totalPower}`, 'neutral');

        // ターン数
        const turnEl = document.getElementById('turn-number');
        if (turnEl) {
            const year = 2025 + Math.floor(this.game.turn / 12);
            const month = (this.game.turn % 12) + 1;
            turnEl.textContent = `${year}年${month}月 (T${this.game.turn})`;
        }
    }

    /**
     * イベントフッターを更新
     */
    updateEvents() {
        const footer = document.getElementById('event-footer');
        if (!footer) return;

        const politicsEvents = this.game.engines.politics.getRecentEvents(5);
        const researchEvents = this.game.engines.research.getRecentCompletions(3);

        const allEvents = [
            ...politicsEvents.map(e => ({ ...e, category: e.type })),
            ...researchEvents.map(e => ({ ...e, category: 'research' })),
        ].sort((a, b) => (b.turn || 0) - (a.turn || 0)).slice(0, 8);

        footer.innerHTML = allEvents.map(e => `
      <div class="event-item ${e.category}">
        ${e.message}
      </div>
    `).join('');

        if (allEvents.length === 0) {
            footer.innerHTML = '<div class="event-item" style="color:var(--text-muted)">イベントなし</div>';
        }
    }

    _updateStat(id, value, colorClass) {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = value;
            el.className = `value ${colorClass}`;
        }
    }
}
