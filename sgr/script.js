// ==========================================
// MONITOR SISTEMA GENERAL DE REGALÍAS (SGR)
// PERIODO DE GOBIERNO 2024 - 2027
// ==========================================
const $ = (id) => document.getElementById(id);

const lucideSvg = (paths, size = 13, extraStyle = "vertical-align:-2px;margin-right:4px;flex-shrink:0;") =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" style="${extraStyle}">${paths}</svg>`;

const UI_ICON = {
    landmark: lucideSvg('<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>'),
    mapPin: lucideSvg('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
    trending: lucideSvg('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>'),
    wallet: lucideSvg('<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>'),
    star: lucideSvg('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>', 12),
    chevronDown: lucideSvg('<path d="m6 9 6 6 6-6"/>', 13, 'vertical-align:-2px;margin-left:4px;flex-shrink:0;'),
    layers: lucideSvg('<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>', 11, 'vertical-align:-1px;margin-right:4px;flex-shrink:0;opacity:0.75;'),
    cpu: lucideSvg('<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>', 11, 'flex-shrink:0;'),
    globe: lucideSvg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>', 11, 'flex-shrink:0;'),
    share: lucideSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>', 11, 'flex-shrink:0;'),
    pinCheck: lucideSvg('<path d="M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32.197 32.197 0 0 0 .813-.728"/><circle cx="12" cy="10" r="3"/><path d="m16 18 2 2 4-4"/>', 11, 'flex-shrink:0;'),
    fileText: lucideSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', 12, 'vertical-align:-2px;margin-right:4px;flex-shrink:0;'),
    calendar: lucideSvg('<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>', 11, 'flex-shrink:0;'),
    coins: lucideSvg('<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>', 11, 'flex-shrink:0;')
};

function getSecIcon(secName) {
    const s = norm(secName);
    let paths = '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>';
    if (s.includes("EDUCAC")) paths = '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>';
    else if (s.includes("SALUD") || s.includes("HOSPITAL")) paths = '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>';
    else if (s.includes("INFRAESTRUCTURA")) paths = '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>';
    else if (s.includes("PLANEAC") || s.includes("TIC")) paths = '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>';
    else if (s.includes("AGROPECUARI")) paths = '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>';
    else if (s.includes("CORTOLIMA") || s.includes("AMBIENT")) paths = '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>';
    else if (s.includes("EGETSA") || s.includes("ENERGIA")) paths = '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>';
    else if (s.includes("MUNICIP")) paths = '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>';
    return `<span class="sec-icon-box"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${paths}</svg></span>`;
}

const MUNICIPIOS_TOLIMA_CANON = [
    "ALPUJARRA", "ALVARADO", "AMBALEMA", "ANZOÁTEGUI", "ARMERO GUAYABAL", "ATACO", "CAJAMARCA",
    "CARMEN DE APICALÁ", "CASABIANCA", "CHAPARRAL", "COELLO", "COYAIMA", "CUNDAY", "DOLORES",
    "ESPINAL", "FALAN", "FLANDES", "FRESNO", "GUAMO", "HERVEO", "HONDA", "IBAGUÉ", "ICONONZO",
    "LÉRIDA", "LÍBANO", "SAN SEBASTIÁN DE MARIQUITA", "MELGAR", "MURILLO", "NATAGAIMA", "ORTEGA",
    "PALOCABILDO", "PIEDRAS", "PLANADAS", "PRADO", "PURIFICACIÓN", "RIOBLANCO", "RONCESVALLES",
    "ROVIRA", "SALDAÑA", "SAN ANTONIO", "SAN LUIS", "SANTA ISABEL", "SUÁREZ", "VALLE DE SAN JUAN",
    "VENADILLO", "VILLAHERMOSA", "VILLARRICA"
];

const DICT_SUBREGIONES = {
    "Norte": { color: "#0ea5e9", munis: ["AMBALEMA", "ARMERO GUAYABAL", "FALAN", "FRESNO", "HONDA", "SAN SEBASTIÁN DE MARIQUITA", "PALOCABILDO"] },
    "Nevados": { color: "#10b981", munis: ["ANZOÁTEGUI", "CASABIANCA", "HERVEO", "LÉRIDA", "LÍBANO", "MURILLO", "SANTA ISABEL", "VENADILLO", "VILLAHERMOSA"] },
    "Centro": { color: "#f59e0b", munis: ["ALVARADO", "CAJAMARCA", "COELLO", "ESPINAL", "FLANDES", "IBAGUÉ", "PIEDRAS", "ROVIRA", "SAN LUIS", "VALLE DE SAN JUAN"] },
    "Oriente": { color: "#8b5cf6", munis: ["CARMEN DE APICALÁ", "CUNDAY", "ICONONZO", "MELGAR", "VILLARRICA"] },
    "Suroriente": { color: "#f97316", munis: ["ALPUJARRA", "DOLORES", "GUAMO", "PRADO", "PURIFICACIÓN", "SALDAÑA", "SUÁREZ"] },
    "Sur": { color: "#ec4899", munis: ["ATACO", "CHAPARRAL", "COYAIMA", "NATAGAIMA", "ORTEGA", "PLANADAS", "RIOBLANCO", "RONCESVALLES", "SAN ANTONIO"] }
};

let ORIGINAL_DATA = [];
let RAW_DATA = [];
let PROJ_SHARED_MAP = {};
let GLOBAL_TOTAL = 0;

let DEMOGRAFIA_MPO = {};
let ETNICO_MPO = {};
let IPM_DATA = {};
let CORTE_TEXTO = "31 de octubre de 2026";

const getActiveDaneYear = () => (new Date().getFullYear() >= 2027 ? 2027 : 2026);
const applyDaneYearData = (sourceObj) => {
    const yr = getActiveDaneYear();
    DEMOGRAFIA_MPO = (yr >= 2027 && sourceObj.demo_2027) ? sourceObj.demo_2027 : (sourceObj.demo || {});
    ETNICO_MPO = (yr >= 2027 && sourceObj.etnico_2027) ? sourceObj.etnico_2027 : (sourceObj.etnico || {});
};

let map;
const state = {
    sub: "", muni: "", sec: "", fuente: "", excl: false,
    heat: false, subMap: false, maxRP: 0,
    munisList: MUNICIPIOS_TOLIMA_CANON.slice(),
    muniLayer: null, isDragging: false
};

const fmtCOP = n => Number(n).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const fmt = n => Number(n).toLocaleString('es-CO');
const fmtPct = n => Number(n || 0).toFixed(2).replace('.', ',') + '%';
const norm = s => String(s || '').trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

const isDeptOnlyMuni = (m) => {
    const n = norm(m);
    return n === "TOLIMA" || n.includes("EXTRADEPARTAMENTAL");
};

const getRowTotal = (r, isGlobal) => isGlobal ? (r.fullTotal || 0) : (r.total || 0);
const getRowReg = (r, isGlobal) => isGlobal ? (r.fullReg || 0) : (r.reg || 0);
const getRowOtras = (r, isGlobal) => isGlobal ? (r.fullOtras || 0) : (r.otras || 0);

function isMuniInSubregion(muniName, subName) {
    if (!subName) return false;
    const subData = DICT_SUBREGIONES[subName];
    if (!subData) return false;
    return subData.munis.some(m => norm(m) === norm(muniName));
}

function getSubregionOfMuni(muniName) {
    for (const [sub, data] of Object.entries(DICT_SUBREGIONES)) {
        if (data.munis.some(m => norm(m) === norm(muniName))) return sub;
    }
    return null;
}

function updateKPI(value, label) {
    $('kpiRP').textContent = fmtCOP(value);
    $('kpiLabel').textContent = label;
}

function buildSharedProjectsMap() {
    const tempMap = {};
    const ensure = (key) => {
        if (!tempMap[key]) {
            tempMap[key] = { munis: new Set(), hasDeptOnly: false };
        }
        return tempMap[key];
    };
    ORIGINAL_DATA.forEach(r => {
        const entry = ensure(r._key);
        if (isDeptOnlyMuni(r.muni)) entry.hasDeptOnly = true;
    });
    RAW_DATA.forEach(r => {
        const entry = ensure(r._key);
        if (r.muni) entry.munis.add(r.muni);
    });
    PROJ_SHARED_MAP = {};
    for (const [key, entry] of Object.entries(tempMap)) {
        const munisCount = entry.munis.size;
        const isDeptOnly = munisCount === 0 && entry.hasDeptOnly;
        PROJ_SHARED_MAP[key] = {
            isShared: munisCount > 1,
            isDeptOnly: isDeptOnly,
            hasDeptOnly: entry.hasDeptOnly,
            count: munisCount,
            munisList: Array.from(entry.munis).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
        };
    }
}

function getCanonName(layer) {
    const geoName = layer.feature.properties.NOM_MPIO.toUpperCase().trim();
    return state.munisList.find(m => norm(m) === norm(geoName)) || geoName;
}

function buildMuniLayer() {
    if (state.muniLayer || typeof MAP_GEOJSON === 'undefined' || !MAP_GEOJSON || !MAP_GEOJSON.features) return;
    state.muniLayer = L.geoJSON(MAP_GEOJSON, {
        style: function (f) {
            const canon = getCanonName({ feature: f });
            const st = computeLayerStyle(canon);
            return { fillColor: st.fillColor, fillOpacity: st.fillOpacity, color: st.color, weight: st.weight };
        },
        onEachFeature: (f, l) => {
            const canon = getCanonName({ feature: f });
            l.bindTooltip(canon, { className: 'muni-tooltip', sticky: true });
            l.on('mouseover', function () {
                if (!state.isDragging && canon !== state.muni && !state.heat && !state.subMap && !(state.sub && !isMuniInSubregion(canon, state.sub))) {
                    this.setStyle({ fillColor: '#CBA135', fillOpacity: 0.9, color: '#ffffff', weight: 1.5 });
                    this.bringToFront();
                }
            });
            l.on('mouseout', function () {
                const style = computeLayerStyle(canon);
                this.setStyle(style);
                if (style._front) this.bringToFront();
            });
            l.on('click', () => {
                if (!(state.sub && !isMuniInSubregion(canon, state.sub))) selectMuni(canon);
            });
        }
    }).addTo(map);

    if (state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
        try { map.fitBounds(state.muniLayer.getBounds()); } catch (e) {}
    }
}

function procesarNuevosDatos(fetchedData) {
    ORIGINAL_DATA = [];
    RAW_DATA = [];
    PROJ_SHARED_MAP = {};

    fetchedData.forEach((r, index) => {
        const baseKey = r.pid ? norm(r.pid) : norm(r.sec + "_" + r.pname) + "_" + index;
        const origScope = norm(r.muni || "SIN_MUNI");
        const key = baseKey + "__" + origScope;
        r._pidKey = baseKey;
        r._origMuni = r.muni || "";
        r._key = key;

        ORIGINAL_DATA.push({ ...r });

        let munis = [];
        if (!isDeptOnlyMuni(r.muni)) {
            munis = (r.muni || "").split(',').map(x => x.trim()).filter(Boolean);
        }
        munis.forEach(m => {
            RAW_DATA.push({ ...r, muni: m });
        });
    });

    buildSharedProjectsMap();

    GLOBAL_TOTAL = ORIGINAL_DATA.reduce((sum, r) => sum + (r.fullTotal || 0), 0);

    const muniTotalsMap = {};
    const subTotalsMap = {};
    Object.keys(DICT_SUBREGIONES).forEach(s => subTotalsMap[s] = 0);

    RAW_DATA.forEach(r => {
        const rowTot = r.total || 0;
        muniTotalsMap[r.muni] = (muniTotalsMap[r.muni] || 0) + rowTot;
        const subName = getSubregionOfMuni(r.muni);
        if (subName) subTotalsMap[subName] += rowTot;
    });

    state.maxRP = Math.max(...Object.values(muniTotalsMap), 0);
    state.munisList = MUNICIPIOS_TOLIMA_CANON.slice().sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

    buildMuniLayer();

    if ($('fuenteFilter')) {
        $('fuenteFilter').innerHTML = '<option value="">Todas las Fuentes SGR</option>';
        [...new Set(ORIGINAL_DATA.map(r => r.fuente))]
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
            .forEach(f => {
                $('fuenteFilter').innerHTML += '<option value="' + f + '">' + f + '</option>';
            });
    }

    if ($('subFilter')) {
        $('subFilter').innerHTML = '<option value="">Visión Global del Tolima</option>';
        Object.keys(DICT_SUBREGIONES).sort((a, b) => subTotalsMap[b] - subTotalsMap[a]).forEach(s => {
            $('subFilter').innerHTML += '<option value="' + s + '">Subregión ' + s + '</option>';
        });
    }

    updateMuniDropdown();

    if ($('secFilter')) {
        $('secFilter').innerHTML = '<option value="">Todas las Entidades Ejecutoras</option>';
        [...new Set(ORIGINAL_DATA.map(r => r.sec))]
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }))
            .forEach(s => {
                $('secFilter').innerHTML += '<option value="' + s + '">' + s + '</option>';
            });
    }

    calculateDashboard();
}

function getEstadoBadgeColors(estado) {
    const e = norm(estado);
    if (e === 'CERRADO') return { color: '#059669', bg: 'rgba(5, 150, 105, 0.12)' };
    if (e === 'TERMINADO') return { color: '#0d9488', bg: 'rgba(13, 148, 136, 0.12)' };
    if (e.includes('EJECUCION')) return { color: '#2563eb', bg: 'rgba(37, 99, 235, 0.12)' };
    if (e.includes('PROCESO')) return { color: '#d97706', bg: 'rgba(217, 119, 6, 0.12)' };
    if (e.includes('SIN CONTRATAR')) return { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.10)' };
    return { color: '#64748b', bg: 'rgba(100, 116, 139, 0.12)' };
}

function calculateDashboard() {
    let baseArray = (state.muni || state.sub) ? RAW_DATA : ORIGINAL_DATA;
    let activeRows = baseArray;
    if (state.excl) {
        activeRows = activeRows.filter(r => !PROJ_SHARED_MAP[r._key].isShared);
    }
    if (state.fuente) {
        activeRows = activeRows.filter(r => r.fuente === state.fuente);
    }

    let geoRows = [];
    let geoLabel = "";
    let panelTitleText = "";

    if (state.muni) {
        geoRows = activeRows.filter(r => r.muni === state.muni);
        geoLabel = 'Regalías (SGR) en ' + state.muni;
        panelTitleText = state.muni;
    } else if (state.sub) {
        geoRows = activeRows.filter(r => isMuniInSubregion(r.muni, state.sub));
        geoLabel = 'Regalías · Subregión ' + state.sub;
        panelTitleText = 'SUBREGIÓN ' + state.sub.toUpperCase();
    } else {
        geoRows = activeRows;
        geoLabel = "Inversión Total Regalías (SGR)";
        panelTitleText = "VISIÓN GLOBAL DEL TOLIMA";
    }

    const isGlobal = (baseArray === ORIGINAL_DATA);

    if (state.sec) {
        const secRows = geoRows.filter(r => r.sec === state.sec);
        updateKPI(secRows.reduce((sum, r) => sum + getRowTotal(r, isGlobal), 0), state.sec);
    } else {
        updateKPI(geoRows.reduce((sum, r) => sum + getRowTotal(r, isGlobal), 0), geoLabel);
    }

    renderDetailPanel(geoRows, panelTitleText, isGlobal);
    updateMapStyles();
}

function renderDetailPanel(filteredRows, panelTitleText, isGlobal) {
    const body = $('panelBody');
    $('panelTitle').textContent = panelTitleText;
    if ($('btnBackMuni')) {
        $('btnBackMuni').style.display = (state.muni || state.sub) ? 'inline-flex' : 'none';
    }

    const totalGeneral = filteredRows.reduce((sum, r) => sum + getRowTotal(r, isGlobal), 0);
    const totalReg = filteredRows.reduce((sum, r) => sum + getRowReg(r, isGlobal), 0);
    const totalOtras = filteredRows.reduce((sum, r) => sum + getRowOtras(r, isGlobal), 0);

    if (!state.sec) {
        $('panelSub').textContent = 'Matriz por Entidad Ejecutora';
        $('btnBack').style.display = 'none';

        const perSec = {};
        let uniqueProjCount = 0;
        const globalCountedKeys = new Set();

        for (const row of filteredRows) {
            if (!perSec[row.sec]) perSec[row.sec] = { sec: row.sec, reg: 0, otras: 0, total: 0, count: 0, localKeys: new Set() };
            perSec[row.sec].reg += getRowReg(row, isGlobal);
            perSec[row.sec].otras += getRowOtras(row, isGlobal);
            perSec[row.sec].total += getRowTotal(row, isGlobal);
            const sk = row._key;
            if (!globalCountedKeys.has(sk)) {
                uniqueProjCount++;
                globalCountedKeys.add(sk);
            }
            if (!perSec[row.sec].localKeys.has(sk)) {
                perSec[row.sec].count++;
                perSec[row.sec].localKeys.add(sk);
            }
        }

        const secs = Object.values(perSec).sort((a, b) => b.total - a.total);

        const deptOnlyTotal = isGlobal
            ? filteredRows.reduce((sum, r) => sum + (isDeptOnlyMuni(r.muni) ? getRowTotal(r, true) : 0), 0)
            : 0;
        const muniAllocTotal = totalGeneral - deptOnlyTotal;

        const scopeBoxHtml = (isGlobal && deptOnlyTotal > 0) ? `
        <div style="background:#fffcf4; border:1px solid #e2d5b5; border-left:4px solid var(--vinotinto); border-radius:8px; padding:10px 12px; margin-bottom:${totalOtras > 0 ? '8px' : '16px'}; font-size:11px; line-height:1.5;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:3px;">
                <span style="color:var(--text-muted); font-weight:700; display:inline-flex; align-items:center;">${UI_ICON.mapPin}Inversión con Impacto Municipal:</span>
                <span style="color:var(--text-main); font-weight:800;">${fmtCOP(muniAllocTotal)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span style="color:var(--vinotinto); font-weight:700; display:inline-flex; align-items:center;">${UI_ICON.landmark}Inversión de Alcance Departamental:</span>
                <span style="color:var(--vinotinto); font-weight:900;">${fmtCOP(deptOnlyTotal)}</span>
            </div>
        </div>` : '';

        const fuentesBoxHtml = (totalOtras > 0 || (isGlobal && totalReg > 0)) ? `
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid var(--oro); border-radius:8px; padding:9px 12px; margin-bottom:16px; font-size:11px; line-height:1.5;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; ${totalOtras > 0 ? 'margin-bottom:3px;' : ''}">
                <span style="color:#475569; font-weight:700; display:inline-flex; align-items:center;">${UI_ICON.coins}Recursos Regalías (SGR):</span>
                <span style="color:var(--vinotinto); font-weight:900;">${fmtCOP(totalReg)}</span>
            </div>
            ${totalOtras > 0 ? `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span style="color:#475569; font-weight:700; display:inline-flex; align-items:center;">${UI_ICON.layers}Otras Fuentes (Cofin. / Propios):</span>
                <span style="color:#9c781d; font-weight:900;">${fmtCOP(totalOtras)}</span>
            </div>` : ''}
        </div>` : '';

        let html = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <span class="pill" style="background:var(--oro);color:#fff;border:none;display:inline-flex;align-items:center;">${UI_ICON.landmark}${secs.length} Entidades</span>
                <span class="pill" style="background:#fff;border-color:var(--oro);color:#9c781d;display:inline-flex;align-items:center;">${UI_ICON.trending}${uniqueProjCount} Projs</span>
                <span class="pill" style="background:#f1f5f9;border-color:var(--border-light);color:var(--text-main);display:inline-flex;align-items:center;">${UI_ICON.wallet}${fmtCOP(totalGeneral)}</span>
            </div>
            <button id="btnToggleExclSec" name="btnToggleExclSec" type="button" class="btn-toggle-excl ${state.excl ? 'active' : ''}" onclick="toggleExcl()" style="display:inline-flex;align-items:center;">${UI_ICON.star}${state.excl ? 'Mostrar Todos' : 'Exclusivos Mpo'}</button>
        </div>
        ${scopeBoxHtml}${fuentesBoxHtml}`;

        if (secs.length === 0) {
            html += `<div style="text-align:center;color:var(--text-muted);margin-top:40px;font-weight:600;">No hay proyectos SGR registrados bajo este filtro territorial.</div>`;
        }

        secs.forEach(s => {
            const subNote = s.otras > 0 ? `<div style="font-size:10px;color:#9c781d;font-weight:700;margin-top:2px;">SGR: ${fmtCOP(s.reg)} · Otras: ${fmtCOP(s.otras)}</div>` : '';
            html += `
            <div class="secItem" onclick="selectSec('${s.sec.replace(/'/g, "\\'")}')">
                <div class="secItem-left">
                    ${getSecIcon(s.sec)}
                    <div style="min-width:0;flex:1;">
                        <div class="secName">${s.sec}</div>
                        <div class="secMeta" style="display:flex;align-items:center;">${UI_ICON.layers}<span>${s.count} ${s.count === 1 ? 'proyecto vinculado' : 'proyectos vinculados'}</span></div>
                        ${subNote}
                    </div>
                </div>
                <div class="card-money">${fmtCOP(s.total)}</div>
            </div>`;
        });
        body.innerHTML = html;

    } else {
        $('panelSub').textContent = state.sec;
        $('btnBack').style.display = 'inline-flex';

        const secRows = filteredRows.filter(r => r.sec === state.sec);

        const scopeProjTotals = {};
        for (const r of ORIGINAL_DATA) {
            if (r.sec !== state.sec) continue;
            if (state.excl && PROJ_SHARED_MAP[r._key].isShared) continue;
            if (state.fuente && r.fuente !== state.fuente) continue;
            scopeProjTotals[r._key] = (scopeProjTotals[r._key] || 0) + (r.fullTotal || 0);
        }

        const projsMap = {};
        for (const row of secRows) {
            const ck = row._key;
            if (!projsMap[ck]) {
                projsMap[ck] = {
                    pname: row.pname, bpin: row.pid, sec: row.sec,
                    shareInfo: PROJ_SHARED_MAP[ck],
                    fullTotal: scopeProjTotals[ck] || row.fullTotal || 0,
                    reg: 0, otras: 0, total: 0,
                    estado: row.estado,
                    avanceFisico: row.avanceFisico || 0,
                    avanceFinanciero: row.avanceFinanciero || 0,
                    aniosSet: new Set(),
                    fuentesSet: new Set(),
                    designadoresSet: new Set(),
                    actos: []
                };
            }
            const p = projsMap[ck];
            p.reg += getRowReg(row, isGlobal);
            p.otras += getRowOtras(row, isGlobal);
            p.total += getRowTotal(row, isGlobal);
            // Para BPINs con adiciones, mantener el estado y avance más reciente
            p.estado = row.estado;
            p.avanceFisico = row.avanceFisico || 0;
            p.avanceFinanciero = row.avanceFinanciero || 0;
            if (row.anio) p.aniosSet.add(row.anio);
            if (row.fuente) p.fuentesSet.add(row.fuente);
            if (row.entidadDesigno) p.designadoresSet.add(row.entidadDesigno);
            p.actos.push({
                concepto: row.concepto,
                anio: row.anio,
                acto: row.acto,
                fuente: row.fuente,
                fullReg: row.fullReg || 0,
                fullOtras: row.fullOtras || 0,
                fullTotal: row.fullTotal || 0
            });
        }

        const projs = Object.values(projsMap).sort((a, b) => {
            if (a.shareInfo.isShared !== b.shareInfo.isShared) return a.shareInfo.isShared ? 1 : -1;
            return b.total - a.total;
        });

        const secTotalReg = secRows.reduce((sum, r) => sum + getRowReg(r, isGlobal), 0);
        const secTotalOtras = secRows.reduce((sum, r) => sum + getRowOtras(r, isGlobal), 0);

        const secResumenBox = (secTotalOtras > 0) ? `
        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid var(--oro); border-radius:8px; padding:9px 12px; margin-bottom:16px; font-size:11px; line-height:1.5;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:3px;">
                <span style="color:var(--text-muted); font-weight:700;">Recursos Regalías (SGR):</span>
                <span style="color:var(--vinotinto); font-weight:800;">${fmtCOP(secTotalReg)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span style="color:#475569; font-weight:700;">Otras Fuentes:</span>
                <span style="color:#9c781d; font-weight:900;">${fmtCOP(secTotalOtras)}</span>
            </div>
        </div>` : '';

        let html = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:${secTotalOtras > 0 ? '10px' : '18px'};">
            <span class="pill" style="background:var(--vinotinto);color:#fff;border:none;margin-bottom:0;">Proyectos: ${projs.length}</span>
            <button id="btnToggleExclProj" name="btnToggleExclProj" type="button" class="btn-toggle-excl ${state.excl ? 'active' : ''}" onclick="toggleExcl()" style="margin-bottom:0;display:inline-flex;align-items:center;">${UI_ICON.star}${state.excl ? 'Mostrar Todos' : 'Exclusivos Mpo'}</button>
        </div>
        ${secResumenBox}`;

        if (projs.length === 0) {
            html += `<div style="text-align:center;color:var(--text-muted);margin-top:40px;font-weight:600;">No existen proyectos SGR registrados bajo este filtro.</div>`;
        }

        projs.forEach(p => {
            let tag = `${UI_ICON.pinCheck}<span>EXCLUSIVO MUNICIPAL</span>`;
            let tagColor = 'var(--oro)';
            let bgTagColor = 'rgba(203, 161, 53, 0.12)';
            let borderColor = 'var(--oro)';

            if (p.shareInfo.isDeptOnly) {
                tag = `${UI_ICON.landmark}<span>ALCANCE DEPARTAMENTAL (TOLIMA)</span>`;
                tagColor = '#761C33'; bgTagColor = 'rgba(118, 28, 51, 0.10)'; borderColor = '#761C33';
            } else if (p.shareInfo.isShared) {
                tag = `${UI_ICON.share}<span>COMPARTIDO (${p.shareInfo.count} MUNICIPIOS)</span>`;
                tagColor = '#64748b'; bgTagColor = '#f1f5f9'; borderColor = '#94a3b8';
            }

            const estColors = getEstadoBadgeColors(p.estado);
            const aniosArr = Array.from(p.aniosSet).sort();
            const aniosLabel = aniosArr.length > 1 ? `${aniosArr[0]}–${aniosArr[aniosArr.length - 1]}` : (aniosArr[0] || 'N/D');
            const fuentesLabel = Array.from(p.fuentesSet).join(' · ');
            const designadoresLabel = Array.from(p.designadoresSet).join(' · ');

            const adicionesCount = p.actos.filter(a => a.concepto.includes('ADICI')).length;
            const aprobacionesCount = p.actos.filter(a => a.concepto.includes('APROB')).length;
            let conceptoLabel = p.actos[0]?.concepto || 'REGISTRO SGR';
            if (aprobacionesCount > 0 && adicionesCount > 0) {
                conceptoLabel = `APROBACIÓN + ${adicionesCount} ADICIÓN${adicionesCount > 1 ? 'ES' : ''}`;
            } else if (adicionesCount > 1) {
                conceptoLabel = `${adicionesCount} ADICIONES`;
            }

            const fisPct = Math.min(100, Math.max(0, p.avanceFisico));
            const finPct = Math.min(100, Math.max(0, p.avanceFinanciero));
            const fisColor = fisPct >= 99.5 ? '#059669' : '#761C33';

            const actosHtml = `
            <div class="bienes-container" style="display:none; margin-top: 14px; padding-top: 14px; border-top: 1px dashed #e2e8f0; font-size: 11px;">
                <div style="margin-bottom: 8px; color: var(--text-main);">
                    <span style="font-size:10px; font-weight:900; color:var(--text-muted); text-transform:uppercase;">Entidad que designó ejecutor:</span>
                    <div style="font-weight:700; margin-top:2px;">${designadoresLabel || 'No especificada'}</div>
                </div>
                ${p.shareInfo.munisList.length > 1 ? `
                <div style="margin-bottom: 8px; color: var(--text-main);">
                    <span style="font-size:10px; font-weight:900; color:var(--text-muted); text-transform:uppercase;">Municipios beneficiados (${p.shareInfo.munisList.length}):</span>
                    <div style="font-weight:600; margin-top:2px; color:#475569;">${p.shareInfo.munisList.join(', ')}</div>
                </div>` : ''}
                <div style="font-size:10px; font-weight:900; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Actos Administrativos (${p.actos.length}):</div>
                <ul style="margin:0; padding-left:16px; line-height:1.55; color:var(--text-main);">
                    ${p.actos.map(a => `
                    <li style="margin-bottom:5px;">
                        <b>${a.concepto} (${a.anio}):</b> ${a.acto || 'Sin acto registrado'} — <span style="color:#64748b;">${a.fuente}</span><br>
                        <span style="color:var(--vinotinto); font-weight:800;">Total: ${fmtCOP(a.fullTotal)}</span>
                        ${a.fullOtras > 0 ? `<span style="color:#64748b; font-size:10px;"> (SGR: ${fmtCOP(a.fullReg)} · Otras: ${fmtCOP(a.fullOtras)})</span>` : ''}
                    </li>`).join('')}
                </ul>
            </div>`;

            html += `
            <div class="projCard" style="border-left: 4px solid ${borderColor}" onclick="const b = this.querySelector('.bienes-container'); b.style.display = b.style.display === 'none' ? 'block' : 'none';">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                    <div class="projName">${p.pname || 'Proyecto no identificado'}</div>
                    <div style="font-size:9px; font-weight:900; background:${estColors.bg}; color:${estColors.color}; padding:3px 7px; border-radius:5px; border: 1px solid ${estColors.color}40; white-space:nowrap;">
                        ${p.estado || 'SIN DEFINIR'}
                    </div>
                </div>

                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;">
                    ${p.bpin ? `<span class="bpin-chip">${UI_ICON.cpu}<span>BPIN: ${p.bpin}</span></span>` : ''}
                    <span class="bpin-chip" style="background:#f8fafc;color:#475569;border-color:#cbd5e1;">${UI_ICON.calendar}<span>${aniosLabel} · ${conceptoLabel}</span></span>
                    ${fuentesLabel ? `<span class="bpin-chip" style="background:#fffcf4;color:#9c781d;border-color:#e2d5b5;">${UI_ICON.coins}<span>${fuentesLabel}</span></span>` : ''}
                </div>
                <div class="projTag" style="color:${tagColor}; background:${bgTagColor}; margin-top:8px;">${tag}</div>

                <div class="projMoney" style="margin-top:10px;">
                    ${(p.total < p.fullTotal - 1 && (state.muni || state.sub)) ? `
                    <div class="data-row" style="align-items: center; padding-bottom: 6px;">
                        <div>
                            <span class="data-label" style="font-size: 12px; font-weight: 800; color: var(--vinotinto); display: block;">${state.muni ? 'Impacto estimado en municipio' : 'Impacto en esta subregión'}</span>
                            <span style="font-size: 10px; color: var(--text-muted); font-weight: 600;">Distribución entre ${p.shareInfo.count} municipios</span>
                        </div>
                        <span class="data-value highlight" style="font-size: 17px; font-weight: 900; color: var(--vinotinto);">${fmtCOP(p.total)}</span>
                    </div>
                    <div class="data-row" style="border-top: 1px dashed rgba(148, 163, 184, 0.25); padding-top: 6px; margin-top: 2px;">
                        <span class="data-label" style="font-size: 10.5px; color: var(--text-muted); font-weight: 600;">Valor total del proyecto</span>
                        <span class="data-value" style="font-size: 11.5px; font-weight: 700; color: #64748b;">${fmtCOP(p.fullTotal)}</span>
                    </div>` : `
                    <div class="data-row">
                        <span class="data-label">Valor total del proyecto</span>
                        <span class="data-value highlight">${fmtCOP(p.total)}</span>
                    </div>`}
                    <div class="data-row" style="border-top: 1px dashed rgba(203, 161, 53, 0.4); padding-top: 5px; margin-top: 4px; font-size: 10.5px;">
                        <span class="data-label" style="color: #64748b; font-weight: 600;">Regalías SGR: ${fmtCOP(p.reg)}</span>
                        ${p.otras > 0 ? `<span class="data-value" style="color: #9c781d; font-weight: 800;">Otras Fuentes: ${fmtCOP(p.otras)}</span>` : `<span class="data-value" style="color: #94a3b8; font-weight: 600;">100% SGR</span>`}
                    </div>
                </div>

                <!-- Barras de Avance Físico y Financiero GESPROY -->
                <div style="margin-top:10px; padding:10px 12px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0;">
                    <div style="display:flex; justify-content:space-between; font-size:10.5px; font-weight:800; margin-bottom:4px;">
                        <span style="color:#475569;">Avance Físico (GESPROY)</span>
                        <span style="color:${fisColor};">${fmtPct(p.avanceFisico)}</span>
                    </div>
                    <div style="height:6px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-bottom:8px;">
                        <div style="height:100%; width:${fisPct}%; background:${fisColor}; border-radius:999px;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:10.5px; font-weight:800; margin-bottom:4px;">
                        <span style="color:#475569;">Avance Financiero (GESPROY)</span>
                        <span style="color:#9c781d;">${fmtPct(p.avanceFinanciero)}</span>
                    </div>
                    <div style="height:6px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
                        <div style="height:100%; width:${finPct}%; background:#CBA135; border-radius:999px;"></div>
                    </div>
                </div>

                ${actosHtml}

                <div style="text-align:center; margin-top:12px; font-size:10px; color:var(--text-muted); font-weight:700; text-transform:uppercase; display:flex; align-items:center; justify-content:center;">
                    ${UI_ICON.fileText}<span>Click para ver actos administrativos y designador</span>${UI_ICON.chevronDown}
                </div>
            </div>`;
        });
        body.innerHTML = html;
    }
}

let HEAT_TOTALS = {};
let HEAT_MAX = 0;

function getHeatmapColor(val, max) {
    if (!val || max === 0) return '#f8f6f0';
    const pct = val / max;
    if (pct >= 0.80) return '#8A6D1C';
    if (pct >= 0.60) return '#A8852B';
    if (pct >= 0.40) return '#CBA135';
    if (pct >= 0.20) return '#DBC173';
    return '#EBE1B1';
}

function computeLayerStyle(canon) {
    const isSelectedMuni = (canon === state.muni);
    const isSelectedSub = (state.sub && isMuniInSubregion(canon, state.sub));

    if (isSelectedMuni) {
        return { fillColor: '#761C33', fillOpacity: 1, color: '#CBA135', weight: 1.5, _front: true };
    } else if (state.sub && !state.muni) {
        if (isSelectedSub) {
            let fillColor = state.subMap ? (DICT_SUBREGIONES[getSubregionOfMuni(canon)]?.color || '#761C33') : (state.heat ? getHeatmapColor(HEAT_TOTALS[canon] || 0, HEAT_MAX) : '#761C33');
            return { fillColor: fillColor, fillOpacity: 0.9, color: '#ffffff', weight: 1.5, _front: true };
        } else {
            return { fillColor: '#761C33', fillOpacity: 0.1, color: '#ffffff', weight: 1 };
        }
    } else if (state.subMap) {
        return { fillColor: DICT_SUBREGIONES[getSubregionOfMuni(canon)]?.color || '#e2e8f0', fillOpacity: 0.85, color: '#ffffff', weight: 1.5 };
    } else if (state.heat) {
        return { fillColor: getHeatmapColor(HEAT_TOTALS[canon] || 0, HEAT_MAX), fillOpacity: 0.85, color: '#ffffff', weight: 1.5 };
    } else {
        return { fillColor: '#761C33', fillOpacity: (state.muni) ? 0.3 : 0.9, color: '#ffffff', weight: 1 };
    }
}

function updateMapStyles() {
    if (!state.muniLayer) return;
    HEAT_TOTALS = {};
    HEAT_MAX = state.maxRP;

    if (state.heat) {
        let activeRows = RAW_DATA;
        if (state.excl) activeRows = activeRows.filter(r => !PROJ_SHARED_MAP[r._key].isShared);
        if (state.fuente) activeRows = activeRows.filter(r => r.fuente === state.fuente);
        if (state.sec) activeRows = activeRows.filter(r => r.sec === state.sec);

        activeRows.forEach(r => {
            HEAT_TOTALS[r.muni] = (HEAT_TOTALS[r.muni] || 0) + getRowTotal(r, false);
        });

        if (state.sec || state.excl || state.fuente) {
            const vals = Object.values(HEAT_TOTALS);
            if (vals.length > 0) HEAT_MAX = Math.max(...vals);
        }
    }

    state.muniLayer.eachLayer(layer => {
        const canon = getCanonName(layer);
        const style = computeLayerStyle(canon);
        layer.setStyle(style);
        if (style._front) layer.bringToFront();
    });
}

function updateButtonsUI() {
    $('btnHeatmap').classList.toggle('active', state.heat);
    $('btnHeatmap').querySelector('span').textContent = state.heat ? "Ocultar Calor" : "Calor";
    $('btnSubmap').classList.toggle('active', state.subMap);
    $('btnSubmap').querySelector('span').textContent = state.subMap ? "Ocultar Regiones" : "Subregiones";
}

function getSmartPadding() {
    return window.innerWidth <= 900
        ? { ptl: [0, $('sidebar').offsetHeight + 20], pbr: [0, $('detail-panel').classList.contains('open') ? $('detail-panel').offsetHeight + 20 : 0] }
        : { ptl: [380, 20], pbr: [$('detail-panel').classList.contains('open') ? 460 : 20, 20] };
}

function updateMuniDropdown() {
    const mS = $('muniFilter');
    if (!mS) return;
    mS.innerHTML = '<option value="">' + (state.sub ? 'Toda la Subregión' : 'Visión Global del Tolima') + '</option>';
    const munis = (state.sub ? state.munisList.filter(m => isMuniInSubregion(m, state.sub)) : state.munisList).slice();
    munis.sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
    munis.forEach(m => {
        mS.innerHTML += '<option value="' + m + '">' + m + '</option>';
    });
    mS.value = state.muni;
}

function flyToSubregion(s) {
    if (!state.muniLayer) return;
    let subBounds = L.latLngBounds(), hasLayers = false;
    state.muniLayer.eachLayer(l => {
        const canon = state.munisList.find(m => norm(m) === norm(l.feature.properties.NOM_MPIO.toUpperCase().trim())) || l.feature.properties.NOM_MPIO;
        if (isMuniInSubregion(canon, s)) {
            subBounds.extend(l.getBounds());
            hasLayers = true;
        }
    });
    if (hasLayers) {
        try { map.flyToBounds(subBounds, { paddingTopLeft: getSmartPadding().ptl, paddingBottomRight: getSmartPadding().pbr, maxZoom: 10, duration: 0.8, easeLinearity: 0.25 }); } catch (e) {}
    }
}

function selectSubregion(s) {
    state.sub = s; state.muni = ""; state.sec = ""; state.excl = false;
    if ($('subFilter')) $('subFilter').value = s;
    if ($('muniFilter')) $('muniFilter').value = "";
    if ($('secFilter')) $('secFilter').value = "";
    updateMuniDropdown();
    if ($('detail-panel')) $('detail-panel').classList.add('open');
    if (s) flyToSubregion(s);
    else if (state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
        try { map.flyToBounds(state.muniLayer.getBounds()); } catch (e) {}
    }
    calculateDashboard();
}

function selectMuni(m) {
    state.muni = m; state.sec = ""; state.excl = false;
    if ($('muniFilter')) $('muniFilter').value = m;
    if ($('secFilter')) $('secFilter').value = "";
    if ($('detail-panel')) $('detail-panel').classList.add('open');
    if (m) {
        const layer = state.muniLayer.getLayers().find(l => norm(state.munisList.find(x => norm(x) === norm(l.feature.properties.NOM_MPIO.toUpperCase().trim())) || l.feature.properties.NOM_MPIO) === norm(m));
        if (layer) {
            try { map.flyToBounds(layer.getBounds(), { paddingTopLeft: getSmartPadding().ptl, paddingBottomRight: getSmartPadding().pbr, maxZoom: 10, duration: 0.8, easeLinearity: 0.25 }); } catch (e) {}
        }
    } else {
        if (state.sub) flyToSubregion(state.sub);
        else if (state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
            try { map.flyToBounds(state.muniLayer.getBounds()); } catch (e) {}
        }
    }
    calculateDashboard();
}

function selectSec(s) {
    state.sec = s;
    if ($('secFilter')) $('secFilter').value = s;
    if ($('detail-panel')) $('detail-panel').classList.add('open');
    calculateDashboard();
}

function toggleExcl() {
    state.excl = !state.excl;
    calculateDashboard();
}

// =====================================================================
// MOTOR DE IMPRESIÓN PDF - SISTEMA GENERAL DE REGALÍAS (SGR)
// =====================================================================
function ejecutarImpresion() {
    const btn = document.querySelector('.print-btn');
    if (btn) { btn.style.pointerEvents = "none"; btn.style.opacity = "0.5"; }

    let baseArray = (state.muni || state.sub) ? RAW_DATA : ORIGINAL_DATA;
    let activeRows = baseArray;
    if (state.excl) activeRows = activeRows.filter(r => !PROJ_SHARED_MAP[r._key].isShared);
    if (state.fuente) activeRows = activeRows.filter(r => r.fuente === state.fuente);

    let geoRows = [];
    let geoTitle = "DEPARTAMENTO DEL TOLIMA";
    let geoColor = "#761C33";
    let subTitleText = "";

    if (state.muni) {
        geoRows = activeRows.filter(r => r.muni === state.muni);
        geoTitle = state.muni;
        const subName = getSubregionOfMuni(state.muni);
        if (subName) {
            const sColor = DICT_SUBREGIONES[subName].color;
            subTitleText = '<div style="font-size: 16px; color: ' + sColor + '; font-weight: 800; margin-top: -15px; margin-bottom: 20px; text-align: center;">SUBREGIÓN ' + subName.toUpperCase() + '</div>';
        }
    } else if (state.sub) {
        geoRows = activeRows.filter(r => isMuniInSubregion(r.muni, state.sub));
        geoColor = DICT_SUBREGIONES[state.sub].color;
        geoTitle = "SUBREGIÓN " + state.sub.toUpperCase();
    } else {
        geoRows = activeRows;
    }

    let depTitle = state.sec ? '<div style="font-size: 14px; color: #64748b; font-weight: 800; margin-top: ' + (subTitleText ? '-10px' : '-15px') + '; margin-bottom: ' + (state.fuente ? '8px' : '20px') + '; text-align: center; text-transform: uppercase;">' + state.sec + '</div>' : "";
    if (state.fuente) depTitle += '<div style="font-size: 12px; color: #9c781d; font-weight: 800; margin-top: ' + ((!subTitleText && !state.sec) ? '-12px' : '0px') + '; margin-bottom: 18px; text-align: center; text-transform: uppercase;">FUENTE: ' + state.fuente + '</div>';
    if (state.sec) geoRows = geoRows.filter(r => r.sec === state.sec);

    const isGlobal = (baseArray === ORIGINAL_DATA);
    const totalGeneral = geoRows.reduce((sum, r) => sum + getRowTotal(r, isGlobal), 0);
    const totalReg = geoRows.reduce((sum, r) => sum + getRowReg(r, isGlobal), 0);
    const totalOtras = geoRows.reduce((sum, r) => sum + getRowOtras(r, isGlobal), 0);
    const printDeptOnlyTotal = isGlobal
        ? geoRows.reduce((sum, r) => sum + (isDeptOnlyMuni(r.muni) ? getRowTotal(r, true) : 0), 0)
        : 0;
    const printMuniAllocTotal = totalGeneral - printDeptOnlyTotal;

    let invTitleLabel = "INVERSIÓN TOTAL REGALÍAS SGR (2024–2027)";
    if (state.muni) invTitleLabel = "INVERSIÓN REGALÍAS SGR EN " + state.muni.toUpperCase();
    else if (state.sub) invTitleLabel = "INVERSIÓN REGALÍAS SGR EN SUBREGIÓN " + state.sub.toUpperCase();

    const groupedBySec = {};
    let totalProjs = 0;

    geoRows.forEach(r => {
        if (!groupedBySec[r.sec]) groupedBySec[r.sec] = {};
        const pk = r._key;
        if (!groupedBySec[r.sec][pk]) {
            groupedBySec[r.sec][pk] = {
                pname: r.pname, bpin: r.pid, sec: r.sec,
                reg: 0, otras: 0, total: 0,
                estado: r.estado, avanceFisico: r.avanceFisico || 0, avanceFinanciero: r.avanceFinanciero || 0,
                anios: new Set(), fuentes: new Set(), designadores: new Set(), actos: []
            };
            totalProjs++;
        }
        const p = groupedBySec[r.sec][pk];
        p.reg += getRowReg(r, isGlobal);
        p.otras += getRowOtras(r, isGlobal);
        p.total += getRowTotal(r, isGlobal);
        p.estado = r.estado;
        p.avanceFisico = r.avanceFisico || 0;
        p.avanceFinanciero = r.avanceFinanciero || 0;
        if (r.anio) p.anios.add(r.anio);
        if (r.fuente) p.fuentes.add(r.fuente);
        if (r.entidadDesigno) p.designadores.add(r.entidadDesigno);
        p.actos.push(`${r.concepto} (${r.anio}): ${r.acto || 'N/D'}`);
    });

    let today = new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
    let tableRows = '';

    Object.keys(groupedBySec).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })).forEach(sec => {
        tableRows += `
        <tr style="background: #f1f5f9; -webkit-print-color-adjust: exact; print-color-adjust: exact; page-break-after: avoid;">
            <td colspan="4" style="font-weight: 900; color: #761C33; font-size: 12px; padding: 9px 8px; border-bottom: 2px solid #cbd5e1; text-transform: uppercase; letter-spacing: 0.4px;">
                ${UI_ICON.landmark}${sec}
            </td>
        </tr>`;

        Object.values(groupedBySec[sec]).sort((a, b) => b.total - a.total).forEach(p => {
            const aniosArr = Array.from(p.anios).sort();
            const anioTxt = aniosArr.length > 1 ? `${aniosArr[0]}–${aniosArr[aniosArr.length - 1]}` : (aniosArr[0] || '');
            const designadorTxt = Array.from(p.designadores).join(', ');
            const fuenteTxt = Array.from(p.fuentes).join(' · ');
            tableRows += `<tr>
                <td style="border-bottom: 1px solid #e2e8f0; padding: 8px 6px; vertical-align: top;">
                    <div style="font-weight:800; color:#1e293b;">${p.bpin || 'N/A'}</div>
                    <div style="font-size:9px; color:#64748b; margin-top:2px;">${anioTxt} · ${fuenteTxt}</div>
                </td>
                <td style="border-bottom: 1px solid #e2e8f0; padding: 8px 6px; vertical-align: top;">
                    <div style="font-weight:700; color:#0f172a;">${p.pname}</div>
                    <div style="margin-top:4px; font-size:9px; color:#475569;"><b>Designó:</b> ${designadorTxt}</div>
                    <div style="margin-top:2px; font-size:9px; color:#64748b;"><b>Actos:</b> ${p.actos.join(' | ')}</div>
                </td>
                <td style="border-bottom: 1px solid #e2e8f0; padding: 8px 6px; vertical-align: top; font-size:9.5px;">
                    <div style="font-weight:900; color:#761C33; margin-bottom:4px;">${p.estado}</div>
                    <div>Físico: <b>${fmtPct(p.avanceFisico)}</b></div>
                    <div>Financ.: <b style="color:#9c781d;">${fmtPct(p.avanceFinanciero)}</b></div>
                </td>
                <td style="text-align: right; border-bottom: 1px solid #e2e8f0; padding: 8px 6px; vertical-align: top;">
                    <div style="font-weight: 900; color: #761C33; font-size: 11px;">${fmtCOP(p.total)}</div>
                    ${p.otras > 0 ? `<div style="font-size:8.5px; color:#64748b; margin-top:3px;">SGR: ${fmtCOP(p.reg)}<br>Otras: ${fmtCOP(p.otras)}</div>` : ''}
                </td>
            </tr>`;
        });
    });

    let demoHtml = "";
    let ipmBoxHtml = "";
    let etnicoBoxHtml = "";
    const activeDaneYear = getActiveDaneYear();
    const formatSharePct = (part, total) => (!total || total <= 0) ? "0,00%" : ((part / total) * 100).toFixed(2).replace('.', ',') + "%";

    if (state.muni || (!state.sub && ETNICO_MPO["TOLIMA"])) {
        const etKey = state.muni ? norm(state.muni) : "TOLIMA";
        const et = ETNICO_MPO[etKey];
        if (et && et.total > 0) {
            etnicoBoxHtml = `
            <div style="margin-bottom: 22px; padding: 14px 16px; background: #f8fafc; border: 1px solid #cbd5e1; border-left: 5px solid #CBA135; border-radius: 8px; -webkit-print-color-adjust: exact; print-color-adjust: exact;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div style="font-size: 12px; font-weight: 900; color: #761C33; text-transform: uppercase;">Pertenencia Étnico-Racial (Proyección DANE ${activeDaneYear})</div>
                    <div style="font-size: 10px; font-weight: 700; color: #64748b;">Total serie étnica: <b style="color:#0f172a;">${fmt(et.total)}</b> hab.</div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <div style="flex: 1; background: white; padding: 9px 6px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center; border-top: 3px solid #761C33;">
                        <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Indígena</span>
                        <span style="display: block; font-size: 15px; font-weight: 900; color: #761C33; margin-top: 2px;">${fmt(et.indigena)}</span>
                        <span style="display: block; font-size: 10px; font-weight: 800; color: #9c781d;">${formatSharePct(et.indigena, et.total)}</span>
                    </div>
                    <div style="flex: 1; background: white; padding: 9px 6px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center; border-top: 3px solid #CBA135;">
                        <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Afro / NARP</span>
                        <span style="display: block; font-size: 15px; font-weight: 900; color: #1e293b; margin-top: 2px;">${fmt(et.afro)}</span>
                        <span style="display: block; font-size: 10px; font-weight: 800; color: #9c781d;">${formatSharePct(et.afro, et.total)}</span>
                    </div>
                    <div style="flex: 1; background: white; padding: 9px 6px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center; border-top: 3px solid #A8852B;">
                        <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Gitano(a) / Rrom</span>
                        <span style="display: block; font-size: 15px; font-weight: 900; color: #1e293b; margin-top: 2px;">${fmt(et.rrom)}</span>
                        <span style="display: block; font-size: 10px; font-weight: 800; color: #64748b;">${formatSharePct(et.rrom, et.total)}</span>
                    </div>
                    <div style="flex: 1; background: white; padding: 9px 6px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center; border-top: 3px solid #0ea5e9;">
                        <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Raizal / Palenq.</span>
                        <span style="display: block; font-size: 15px; font-weight: 900; color: #1e293b; margin-top: 2px;">${fmt(et.raizal + et.palenquero)}</span>
                        <span style="display: block; font-size: 10px; font-weight: 800; color: #64748b;">${formatSharePct(et.raizal + et.palenquero, et.total)}</span>
                    </div>
                    <div style="flex: 1; background: white; padding: 9px 6px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center; border-top: 3px solid #64748b;">
                        <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase;">Sin Pertenencia</span>
                        <span style="display: block; font-size: 15px; font-weight: 900; color: #475569; margin-top: 2px;">${fmt(et.ninguno)}</span>
                        <span style="display: block; font-size: 10px; font-weight: 800; color: #64748b;">${formatSharePct(et.ninguno, et.total)}</span>
                    </div>
                </div>
            </div>`;
        }
    }

    if (state.muni) {
        const mKey = norm(state.muni);
        const d = DEMOGRAFIA_MPO[mKey];
        const ipm = IPM_DATA[mKey];

        if (d && d.total > 0) {
            demoHtml = `
            <div class="demo-overlay" style="position: absolute; bottom: 15px; left: 15px; background: transparent; box-shadow: none; border: none; z-index: 1000; font-family: 'Inter', sans-serif; text-shadow: 0px 0px 4px white, 0px 0px 6px white, 0px 0px 8px white, 0px 0px 10px white, 0px 0px 12px white; -webkit-print-color-adjust: exact; print-color-adjust: exact; width: 280px;">
                <div style="font-size: 11px; color: #0f172a; line-height: 1.6; font-weight: 800;">
                    <div style="margin-bottom: 6px; border-bottom: 2px solid #761C33; padding-bottom: 4px;">
                        <span style="text-transform: uppercase;">POB. TOTAL:</span> <b style="color:#761C33; font-size:18px;">${fmt(d.total)}</b> <span style="font-size: 10px;">hab.</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;"><span>URBANA:</span> <b>${fmt(d.urbana)}</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>RURAL:</span> <b>${fmt(d.rural)}</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>HOMBRES:</span> <b>${fmt(d.hombres)}</b></div>
                    <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 4px;"><span>MUJERES:</span> <b>${fmt(d.mujeres)}</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>% NIÑOS, NIÑAS Y ADOLESCENTES (0-17):</span> <b style="color:#761C33;">${(d.nna * 100).toFixed(1)}%</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>% JÓVENES (18-28):</span> <b style="color:#761C33;">${(d.jovenes * 100).toFixed(1)}%</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>% ADULTOS (29-59):</span> <b style="color:#761C33;">${(d.adultos * 100).toFixed(1)}%</b></div>
                    <div style="display: flex; justify-content: space-between;"><span>% ADULTO MAYOR (60+):</span> <b style="color:#761C33;">${(d.amayor * 100).toFixed(1)}%</b></div>
                </div>
                <div style="color:#0f172a; font-weight:900; font-size: 8px; margin-top: 8px; text-transform: uppercase; text-align: right;">Fuente: Proyección DANE ${activeDaneYear}</div>
            </div>`;
        }

        if (ipm && Object.keys(ipm).length > 0) {
            const extractNum = (val) => {
                if (val === null || val === undefined || val === '') return -1;
                let num = parseFloat(String(val).replace('%', '').replace(',', '.').trim());
                return isNaN(num) ? -1 : num;
            };
            const formatPctIpm = (val) => {
                if (val === null || val === undefined || val === '') return '0%';
                let str = String(val).trim();
                if (str.includes('%')) return str;
                let num = parseFloat(str);
                if (isNaN(num)) return '0%';
                let pct = Math.round(num * 10000) / 100;
                return String(pct).replace('.', ',') + '%';
            };
            let ipmTotalKey = Object.keys(ipm).find(k => k.toUpperCase().includes('TOTAL'));
            let ipmTotalVal = ipmTotalKey ? formatPctIpm(ipm[ipmTotalKey]) : '0%';
            let sisbenKey = Object.keys(ipm).find(k => k.toUpperCase().includes('SISBEN'));
            let sisbenVal = sisbenKey ? ipm[sisbenKey] : null;
            let sisbenHtml = sisbenKey ? `<div style="background: #e2e8f0; color: #334155; padding: 4px 10px; border-radius: 6px; font-size: 14px; font-weight: 900; margin-right: 10px;">SISBEN: ${fmt(sisbenVal)} Habitantes.</div>` : "";
            const deficitsSorted = Object.entries(ipm)
                .filter(([k]) => !k.toUpperCase().includes('TOTAL') && !k.toUpperCase().includes('SISBEN') && k.toUpperCase() !== 'FUENTE')
                .sort(([, a], [, b]) => extractNum(b) - extractNum(a))
                .slice(0, 3);

            if (deficitsSorted.length > 0 || sisbenKey) {
                ipmBoxHtml = `
                <div style="margin-bottom: 22px; padding: 15px; background: #fffcf4; border: 1px solid #CBA135; border-left: 5px solid #761C33; border-radius: 8px; -webkit-print-color-adjust: exact; print-color-adjust: exact;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <div style="font-size: 13px; font-weight: 900; color: #761C33; text-transform: uppercase;">PRINCIPALES BARRERAS SOCIOECONÓMICAS (IPM):</div>
                        <div style="display: flex; align-items: center;">
                            ${sisbenHtml}
                            <div style="background: #761C33; color: white; padding: 4px 10px; border-radius: 6px; font-size: 14px; font-weight: 900;">IPM TOTAL: ${ipmTotalVal}</div>
                        </div>
                    </div>
                    <div style="display: flex; gap: 15px;">
                        ${deficitsSorted.map(([name, val]) => `
                            <div style="flex: 1; background: white; padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; text-align: center;">
                                <span style="display: block; font-size: 16px; font-weight: 900; color: #761C33;">${formatPctIpm(val)}</span>
                                <span style="display: block; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-top: 4px;">${name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()}</span>
                            </div>`).join('')}
                    </div>
                </div>`;
            }
        }
    }

    let logoSrc = document.getElementById('mainLogo').src;
    const filteredFeatures = MAP_GEOJSON.features.filter((f) => {
        const canon = getCanonName({ feature: f });
        if (state.muni) return canon === state.muni;
        if (state.sub) return getSubregionOfMuni(canon) === state.sub;
        return true;
    }).map((f) => {
        const canon = getCanonName({ feature: f });
        const subName = getSubregionOfMuni(canon);
        const colorDinamico = subName ? DICT_SUBREGIONES[subName].color : geoColor;
        return { ...f, properties: { ...f.properties, fillColor: colorDinamico } };
    });
    const printGeoJSON = { type: "FeatureCollection", features: filteredFeatures };

    const w = window.open('', '_blank');
    if (!w) {
        alert("El navegador bloqueó la ventana emergente. Por favor, habilita las ventanas emergentes en este sitio para ver la previsualización del reporte.");
        if (btn) { btn.style.pointerEvents = "auto"; btn.style.opacity = "1"; }
        return;
    }

    let htmlDoc = `<!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="utf-8" />
        <title>Reporte SGR - ${geoTitle}</title>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
        <style>
            body { margin: 0; font-family: 'Inter', sans-serif; background-color: #f1f5f9; color: #1e293b; padding-top: 60px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .preview-header-bar { position: fixed; top: 0; left: 0; right: 0; height: 60px; background-color: #761C33; color: #ffffff; display: flex; justify-content: space-between; align-items: center; padding: 0 24px; z-index: 10000; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
            .preview-title { font-weight: 800; font-size: 14px; letter-spacing: 0.5px; display: flex; align-items: center; gap: 10px; text-transform: uppercase; }
            .preview-actions { display: flex; gap: 12px; }
            .btn-action { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; font-size: 11px; font-weight: 800; border-radius: 6px; cursor: pointer; border: none; text-transform: uppercase; }
            .btn-print { background-color: #CBA135; color: #ffffff; }
            .btn-close { background-color: transparent; border: 1px solid rgba(255,255,255,0.4); color: #ffffff; }
            .print-content { background: #ffffff; width: calc(100% - 40px); max-width: 1000px; margin: 30px auto; padding: 30px 40px; border-radius: 12px; box-shadow: 0 10px 15px -3px rgba(15,23,42,0.05); border: 1px solid #e2e8f0; }
            .print-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #761C33; padding-bottom: 10px; margin-bottom: 20px; }
            .print-header img { height: 50px; }
            .print-header-info { text-align: right; }
            .print-header-info p { margin: 2px 0; color: #64748b; font-size: 11px; text-transform: uppercase; font-weight: 700; }
            .print-title { text-align: center; font-size: 26px; font-weight: 900; text-transform: uppercase; margin: 10px 0 15px 0; }
            .map-wrapper { position: relative; margin-bottom: 25px; border-radius: 10px; overflow: hidden; border: 1px solid #cbd5e1; background-color: #f8fafc; background-image: url('https://lh3.googleusercontent.com/d/1oLgtwF_8bTeOWUE5xGeJT19ByY-t8FV_'); background-size: cover; background-position: center center; }
            .print-map { height: 10cm !important; background: transparent; cursor: default; }
            .leaflet-container { background: transparent !important; }
            .print-kpi-container { display: flex; flex-direction: column; gap: 10px; margin-bottom: 25px; }
            .print-kpi-main { display: flex; justify-content: space-between; align-items: center; padding: 15px 25px; background: #fffcf4; border: 1px solid #CBA135; border-left: 6px solid #761C33; border-radius: 10px; }
            .print-kpi-main-label { font-size: 16px; font-weight: 900; color: #761C33; text-transform: uppercase; }
            .print-kpi-main-value { font-size: 28px; font-weight: 900; color: #761C33; margin: 0; }
            .print-kpi-row { display: flex; gap: 10px; width: 100%; }
            .print-kpi-card { flex: 1; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center; background: #f8fafc; border-top: 3px solid #CBA135; }
            .print-kpi-label { font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            .print-kpi-value { font-size: 15px; font-weight: 900; color: #1e293b; margin-top: 4px; }
            .print-section-title { font-size: 14px; font-weight: 900; color: #761C33; text-transform: uppercase; margin: 25px 0 10px 0; border-left: 4px solid #CBA135; padding-left: 8px; }
            .print-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10px; }
            .print-table th { background: #f1f5f9; color: #475569; font-weight: 800; text-align: left; padding: 8px 6px; border-bottom: 2px solid #cbd5e1; text-transform: uppercase; }
            .print-footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #e2e8f0; font-size: 9px; color: #94a3b8; text-align: center; font-weight: 600; text-transform: uppercase; }
            @media print {
                @page { size: letter landscape; margin: 1cm; }
                body { padding-top: 0 !important; background-color: #ffffff !important; }
                .preview-header-bar { display: none !important; }
                .print-content { margin: 0 !important; padding: 0 !important; border: none !important; box-shadow: none !important; width: 100% !important; max-width: 100% !important; }
                .map-wrapper { height: 10cm !important; page-break-inside: avoid !important; }
                .print-map { height: 10cm !important; width: 100% !important; display: block !important; }
            }
        </style>
    </head>
    <body>
        <div class="preview-header-bar">
            <div class="preview-title">Informe Sistema General de Regalías (SGR) - ${geoTitle}</div>
            <div class="preview-actions">
                <button id="btnPrintPopup" type="button" class="btn-action btn-print" onclick="window.print()">Imprimir / PDF</button>
                <button id="btnClosePopup" type="button" class="btn-action btn-close" onclick="window.close()">Cerrar</button>
            </div>
        </div>
        <div class="print-content">
            <div class="print-header">
                <img src="${logoSrc}" referrerpolicy="no-referrer">
                <div class="print-header-info">
                    <p>REPORTE OFICIAL SISTEMA GENERAL DE REGALÍAS (SGR) · PERIODO 2024–2027</p>
                    <p>Base SGR corte ${CORTE_TEXTO} · Generado: ${today}</p>
                </div>
            </div>

            <div class="print-title" style="color: ${geoColor};">${geoTitle}</div>
            ${subTitleText}
            ${depTitle}

            <div class="map-wrapper">
                <div id="printMapObj" class="print-map"></div>
                ${demoHtml}
            </div>

            ${ipmBoxHtml}
            ${etnicoBoxHtml}

            <div class="print-kpi-container">
                <div class="print-kpi-main">
                    <div class="print-kpi-main-label">${invTitleLabel}</div>
                    <div class="print-kpi-main-value">${fmtCOP(totalGeneral)}</div>
                </div>
                <div class="print-kpi-row">
                    <div class="print-kpi-card" style="border-top-color: #64748b;">
                        <div class="print-kpi-label">Proyectos Registrados</div>
                        <div class="print-kpi-value">${totalProjs}</div>
                    </div>
                    <div class="print-kpi-card" style="border-top-color: #761C33;">
                        <div class="print-kpi-label">Recursos Regalías (SGR)</div>
                        <div class="print-kpi-value" style="color: #761C33;">${fmtCOP(totalReg)}</div>
                    </div>
                    ${totalOtras > 0 ? `
                    <div class="print-kpi-card" style="border-top-color: #CBA135;">
                        <div class="print-kpi-label">Otras Fuentes</div>
                        <div class="print-kpi-value" style="color: #9c781d;">${fmtCOP(totalOtras)}</div>
                    </div>` : ''}
                    ${(isGlobal && printDeptOnlyTotal > 0) ? `
                    <div class="print-kpi-card" style="border-top-color: #CBA135;">
                        <div class="print-kpi-label">Impacto Municipal</div>
                        <div class="print-kpi-value">${fmtCOP(printMuniAllocTotal)}</div>
                    </div>
                    <div class="print-kpi-card" style="border-top-color: #761C33;">
                        <div class="print-kpi-label">Alcance Departamental</div>
                        <div class="print-kpi-value" style="color: #761C33;">${fmtCOP(printDeptOnlyTotal)}</div>
                    </div>` : ''}
                </div>
            </div>

            ${tableRows ? `
            <div class="print-section-title">Matriz Detallada de Proyectos SGR por Entidad Ejecutora</div>
            <table class="print-table">
                <thead>
                    <tr>
                        <th style="width: 15%">BPIN / Año</th>
                        <th style="width: 45%">Proyecto, Acto(s) y Entidad Designadora</th>
                        <th style="width: 17%">Estado y Avances</th>
                        <th style="width: 23%; text-align: right;">Valor Total (SGR + Otras)</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>` : ''}

            <div class="print-footer">Monitor Sistema General de Regalías (SGR) Tolima 2024–2027 | Corte ${CORTE_TEXTO}</div>
        </div>

        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="anonymous"><\/script>
        <script>
            window.onload = function() {
                const printGeoJSON = ${JSON.stringify(printGeoJSON)};
                const map = L.map('printMapObj', {
                    zoomControl: false, attributionControl: false, fadeAnimation: false, zoomAnimation: false,
                    dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false
                });
                const layer = L.geoJSON(printGeoJSON, {
                    style: function(f) { return { fillColor: f.properties.fillColor, fillOpacity: 0.95, color: '#ffffff', weight: 2 }; }
                }).addTo(map);
                if (layer.getLayers().length > 0) map.fitBounds(layer.getBounds(), { padding: [20, 20], animate: false });
                setTimeout(function() { map.invalidateSize(); }, 300);
            };
        <\/script>
    </body>
    </html>`;

    w.document.open();
    w.document.write(htmlDoc);
    w.document.close();

    if (btn) { btn.style.pointerEvents = "auto"; btn.style.opacity = "1"; }
}

async function init() {
    map = L.map('map', { zoomControl: false, attributionControl: false, zoomSnap: 0.1, renderer: L.svg({ padding: 1.5 }) });
    map.on('movestart zoomstart', () => { state.isDragging = true; });
    map.on('moveend zoomend', () => { state.isDragging = false; });

    buildMuniLayer();
    window.addEventListener('resize', () => {
        if (map) {
            map.invalidateSize();
            if (!state.muni && !state.sub && state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
                map.fitBounds(state.muniLayer.getBounds());
            }
        }
    });

    if ($('loadingText')) $('loadingText').textContent = "Cargando Monitor SGR Tolima (2024–2027)...";

    try {
        const res = await fetch('./datos_sgr.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        if (!payload || !payload.ok) throw new Error(payload ? payload.error : "Error de lectura SGR.");

        if (payload.corte) CORTE_TEXTO = payload.corte;
        applyDaneYearData(payload);
        IPM_DATA = payload.ipm_data || {};

        if ($('loader')) $('loader').style.opacity = '0';
        setTimeout(() => {
            if ($('loader')) $('loader').style.display = 'none';
            if ($('loadingText')) $('loadingText').textContent = "Iniciando Sistema...";
        }, 400);

        procesarNuevosDatos(payload.data);
        if ($('detail-panel')) $('detail-panel').classList.add('open');
        calculateDashboard();
    } catch (err) {
        if ($('loadingText')) {
            $('loadingText').textContent = "Error al cargar base SGR";
            $('loadingText').style.color = "red";
        }
        console.error("Error en init SGR:", err);
    }
}

if ($('fuenteFilter')) $('fuenteFilter').onchange = (e) => { state.fuente = e.target.value; calculateDashboard(); };
if ($('subFilter')) $('subFilter').onchange = (e) => selectSubregion(e.target.value);
if ($('muniFilter')) $('muniFilter').onchange = (e) => selectMuni(e.target.value);
if ($('secFilter')) $('secFilter').onchange = (e) => selectSec(e.target.value);

if ($('btnClosePanel')) {
    $('btnClosePanel').onclick = () => {
        state.sub = ""; state.muni = ""; state.sec = ""; state.fuente = ""; state.excl = false;
        if ($('fuenteFilter')) $('fuenteFilter').value = "";
        if ($('subFilter')) $('subFilter').value = "";
        if ($('muniFilter')) $('muniFilter').value = "";
        if ($('secFilter')) $('secFilter').value = "";
        updateMuniDropdown();
        if (state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
            try { map.flyToBounds(state.muniLayer.getBounds()); } catch (e) {}
        }
        if ($('detail-panel')) $('detail-panel').classList.remove('open');
        calculateDashboard();
    };
}
if ($('btnBack')) $('btnBack').onclick = () => selectSec("");
if ($('btnBackMuni')) {
    $('btnBackMuni').onclick = () => {
        state.muni = ""; state.sec = ""; state.excl = false;
        if ($('muniFilter')) $('muniFilter').value = "";
        if ($('secFilter')) $('secFilter').value = "";
        if (state.sub) {
            state.sub = "";
            if ($('subFilter')) $('subFilter').value = "";
            updateMuniDropdown();
        }
        if (state.muniLayer && Object.keys(state.muniLayer._layers).length > 0) {
            try { map.flyToBounds(state.muniLayer.getBounds(), { paddingTopLeft: getSmartPadding().ptl, paddingBottomRight: getSmartPadding().pbr, duration: 0.8 }); } catch (e) {}
        }
        calculateDashboard();
    };
}
if ($('btnHeatmap')) {
    $('btnHeatmap').onclick = () => {
        state.heat = !state.heat;
        if (state.heat) state.subMap = false;
        updateButtonsUI();
        updateMapStyles();
    };
}
if ($('btnSubmap')) {
    $('btnSubmap').onclick = () => {
        state.subMap = !state.subMap;
        if (state.subMap) state.heat = false;
        updateButtonsUI();
        updateMapStyles();
    };
}

window.onload = init;
