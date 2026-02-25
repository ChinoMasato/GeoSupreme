// ============================================================
// GeoSupreme — 世界地図（Leaflet + GeoJSON リアル地図）
// CartoDB Dark Matter タイル + 国境ポリゴン着色
// ============================================================

const GEOJSON_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson';

// ISO_A2 → ゲーム内ID マッピング（特殊ケース）
const ISO_OVERRIDES = {
    // Natural Earthのデータで -99 や特殊コードの国
    'XK': 'xk',  // コソボ
    '-99': null,  // unknown
};

export class WorldMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.map = null;
        this.geoLayer = null;
        this.countries = {};
        this.selectedCountry = null;
        this.onCountryClick = null;
        this.countryLayers = {};  // id -> leaflet layer
        this.tooltip = null;
        this._createTooltip();
    }

    _createTooltip() {
        this.tooltip = document.createElement('div');
        this.tooltip.className = 'map-tooltip hidden';
        document.body.appendChild(this.tooltip);
    }

    async init(countriesData) {
        this.countries = countriesData;

        // コンテナクリア
        this.container.innerHTML = '';

        // Leafletマップ初期化
        this.map = L.map(this.container, {
            center: [20, 0],
            zoom: 2.5,
            minZoom: 2,
            maxZoom: 8,
            zoomControl: false,
            attributionControl: false,
            worldCopyJump: true,
            maxBounds: [[-85, -200], [85, 200]],
            maxBoundsViscosity: 0.8,
        });

        // ズームコントロール（右下）
        L.control.zoom({ position: 'bottomright' }).addTo(this.map);

        // ダークタイルレイヤー
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png', {
            subdomains: 'abcd',
            maxZoom: 19,
        }).addTo(this.map);

        // GeoJSONロード
        try {
            const resp = await fetch(GEOJSON_URL);
            const geojson = await resp.json();
            this._addGeoJSON(geojson);
        } catch (e) {
            console.error('GeoJSON load failed:', e);
            // フォールバック: ドットマーカーで表示
            this._addFallbackMarkers();
        }
    }

    _getCountryId(feature) {
        const props = feature.properties;
        // ISO_A2_EH が最も信頼性が高い
        let iso = props.ISO_A2_EH || props.ISO_A2 || '';
        if (iso === '-99' || iso === '') {
            // フォールバック: POSTAL コードを試す
            iso = props.POSTAL || '';
        }
        const id = iso.toLowerCase();
        if (ISO_OVERRIDES[iso] !== undefined) return ISO_OVERRIDES[iso];
        return id || null;
    }

    _addGeoJSON(geojson) {
        this.geoLayer = L.geoJSON(geojson, {
            style: (feature) => this._getStyle(feature, false),
            onEachFeature: (feature, layer) => {
                const id = this._getCountryId(feature);
                if (!id || !this.countries[id]) return;

                this.countryLayers[id] = layer;

                layer.on('click', () => {
                    this._selectCountry(id);
                    if (this.onCountryClick) this.onCountryClick(id);
                });

                layer.on('mouseover', (e) => {
                    if (this.selectedCountry !== id) {
                        layer.setStyle(this._getHighlightStyle(id));
                    }
                    this._showTooltip(id, e.originalEvent);
                });

                layer.on('mousemove', (e) => {
                    this._moveTooltip(e.originalEvent);
                });

                layer.on('mouseout', () => {
                    if (this.selectedCountry !== id) {
                        layer.setStyle(this._getStyle(feature, false));
                    }
                    this._hideTooltip();
                });
            },
        }).addTo(this.map);
    }

    _getStyle(feature, highlighted) {
        const id = this._getCountryId(feature);
        const country = id ? this.countries[id] : null;
        const baseColor = country?.color || '#1e3a5f';
        const fillOpacity = highlighted ? 0.7 : 0.45;

        return {
            fillColor: baseColor,
            weight: 0.8,
            opacity: 0.6,
            color: '#4a6a8f',
            fillOpacity: fillOpacity,
        };
    }

    _getHighlightStyle(id) {
        const country = this.countries[id];
        const color = country?.color || '#1e3a5f';
        return {
            fillColor: color,
            weight: 2,
            opacity: 1,
            color: '#8ab4f8',
            fillOpacity: 0.7,
        };
    }

    _getSelectedStyle(id) {
        const country = this.countries[id];
        const color = country?.color || '#00d4aa';
        return {
            fillColor: color,
            weight: 2.5,
            opacity: 1,
            color: '#ffffff',
            fillOpacity: 0.8,
        };
    }

    _selectCountry(id) {
        // 前の選択を解除
        if (this.selectedCountry && this.countryLayers[this.selectedCountry]) {
            const prevLayer = this.countryLayers[this.selectedCountry];
            prevLayer.setStyle(this._getStyle(prevLayer.feature, false));
        }
        this.selectedCountry = id;
        if (this.countryLayers[id]) {
            this.countryLayers[id].setStyle(this._getSelectedStyle(id));
            this.countryLayers[id].bringToFront();
        }
    }

    _showTooltip(id, event) {
        const c = this.countries[id];
        if (!c) return;
        const gdpB = Math.round(c.gdpPerCapita * c.population / 1e9);
        const mil = c.military.army + c.military.navy + c.military.airforce;
        this.tooltip.innerHTML = `
      <div class="tooltip-header">
        <span class="tooltip-flag">${c.flag}</span>
        <span class="tooltip-name">${c.name}</span>
      </div>
      <div class="tooltip-data">
        人口: ${(c.population / 1e6).toFixed(1)}M<br>
        GDP: $${gdpB.toLocaleString()}B ($${c.gdpPerCapita.toLocaleString()}/人)<br>
        DAR: ${c.dar.toFixed(1)}% | 軍事力: ${mil.toLocaleString()}K<br>
        国庫: $${c.treasury.toLocaleString()}
      </div>`;
        this.tooltip.classList.remove('hidden');
        this._moveTooltip(event);
    }

    _moveTooltip(e) {
        this.tooltip.style.left = (e.clientX + 15) + 'px';
        this.tooltip.style.top = (e.clientY + 15) + 'px';
    }

    _hideTooltip() { this.tooltip.classList.add('hidden'); }

    /**
     * ゲーム状態に応じて国の色を更新
     */
    updateColors(countriesData, playerCountryId, diplomacyEngine) {
        this.countries = countriesData;
        const allies = diplomacyEngine?.getAllies(playerCountryId) || [];
        const enemies = diplomacyEngine?.getWarTargets(playerCountryId) || [];

        Object.entries(this.countryLayers).forEach(([id, layer]) => {
            const c = countriesData[id];
            if (!c) return;

            let fillColor = c.color;
            let borderColor = '#4a6a8f';
            let borderWeight = 0.8;

            if (id === playerCountryId) {
                fillColor = '#00d4aa';
                borderColor = '#00ffbb';
                borderWeight = 2;
            } else if (allies.includes(id)) {
                fillColor = '#3b82f6';
                borderColor = '#60a5fa';
                borderWeight = 1.5;
            } else if (enemies.includes(id)) {
                fillColor = '#ef4444';
                borderColor = '#f87171';
                borderWeight = 1.5;
            }

            const isSelected = this.selectedCountry === id;
            layer.setStyle({
                fillColor: fillColor,
                weight: isSelected ? 2.5 : borderWeight,
                opacity: isSelected ? 1 : 0.6,
                color: isSelected ? '#ffffff' : borderColor,
                fillOpacity: isSelected ? 0.8 : 0.45,
            });
        });
    }

    /**
     * 特定の国にフォーカス（ズーム）
     */
    focusCountry(id) {
        const layer = this.countryLayers[id];
        if (layer) {
            this.map.fitBounds(layer.getBounds(), { maxZoom: 5, padding: [50, 50] });
        } else {
            // GeoJSONにない小国 → 座標からフォーカス
            const c = this.countries[id];
            if (c) {
                this.map.setView([c.lat, c.lng], 5);
            }
        }
    }

    /**
     * GeoJSONロード失敗時のフォールバック
     */
    _addFallbackMarkers() {
        Object.values(this.countries).forEach(country => {
            const marker = L.circleMarker([country.lat, country.lng], {
                radius: Math.max(3, Math.min(10, 2 + Math.pow(country.population / 1e6, 0.35))),
                fillColor: country.color,
                color: country.color,
                weight: 1,
                fillOpacity: 0.6,
            }).addTo(this.map);

            marker.on('click', () => {
                this._selectCountry(country.id);
                if (this.onCountryClick) this.onCountryClick(country.id);
            });

            marker.bindTooltip(`${country.flag} ${country.name}`, {
                direction: 'top',
                className: 'geo-tooltip-leaflet',
            });

            this.countryLayers[country.id] = marker;
        });
    }
}
