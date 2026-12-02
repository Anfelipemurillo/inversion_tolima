/**
 * AMAIA 2.0 — Módulo Único de Asistente IA Territorial
 * Gobernación del Tolima · Secretaría de Planeación, Prospectiva y TIC
 *
 * Conecta de forma unificada los 3 monitores:
 *   1. Monitor de Inversión (2025 y 2026)
 *   2. Monitor Sistema General de Regalías (SGR 2024–2027)
 *   3. Monitor de Pobreza Multidimensional (IPM Enero/Junio 2026 + DANE 2026/2027)
 */
(function (global) {
    'use strict';

    const AMAIA_ENDPOINT_URL = 'https://script.google.com/macros/s/AKfycby8tNnw79EjUsimt4NGGrhyutPzmU_yANegA12kBrZ9sp8DKdvwOoY2MuUwb2jRHrA80w/exec';

    const STORAGE_KEY_ENDPOINT = 'AMAIA_ENDPOINT_URL';
    const MAX_CONTEXT_CHARS = 25000;
    const MAX_HISTORY_TURNS = 8;

    const MUNICIPIOS_TOLIMA_CANON = [
        'ALPUJARRA', 'ALVARADO', 'AMBALEMA', 'ANZOÁTEGUI', 'ARMERO GUAYABAL', 'ATACO', 'CAJAMARCA',
        'CARMEN DE APICALÁ', 'CASABIANCA', 'CHAPARRAL', 'COELLO', 'COYAIMA', 'CUNDAY', 'DOLORES',
        'ESPINAL', 'FALAN', 'FLANDES', 'FRESNO', 'GUAMO', 'HERVEO', 'HONDA', 'IBAGUÉ', 'ICONONZO',
        'LÉRIDA', 'LÍBANO', 'SAN SEBASTIÁN DE MARIQUITA', 'MELGAR', 'MURILLO', 'NATAGAIMA', 'ORTEGA',
        'PALOCABILDO', 'PIEDRAS', 'PLANADAS', 'PRADO', 'PURIFICACIÓN', 'RIOBLANCO', 'RONCESVALLES',
        'ROVIRA', 'SALDAÑA', 'SAN ANTONIO', 'SAN LUIS', 'SANTA ISABEL', 'SUÁREZ', 'VALLE DE SAN JUAN',
        'VENADILLO', 'VILLAHERMOSA', 'VILLARRICA'
    ];

    const SUBREGIONES = {
        Centro: ['IBAGUÉ', 'ALVARADO', 'ANZOÁTEGUI', 'CAJAMARCA', 'COELLO', 'ESPINAL', 'FLANDES', 'PIEDRAS', 'ROVIRA', 'SAN LUIS', 'VALLE DE SAN JUAN'],
        Nevados: ['CASABIANCA', 'HERVEO', 'LÉRIDA', 'LÍBANO', 'MURILLO', 'SANTA ISABEL', 'VENADILLO', 'VILLAHERMOSA'],
        Norte: ['AMBALEMA', 'ARMERO GUAYABAL', 'FALAN', 'FRESNO', 'HONDA', 'SAN SEBASTIÁN DE MARIQUITA', 'PALOCABILDO'],
        Oriente: ['CARMEN DE APICALÁ', 'CUNDAY', 'ICONONZO', 'MELGAR', 'VILLARRICA'],
        Sur: ['ATACO', 'CHAPARRAL', 'COYAIMA', 'NATAGAIMA', 'ORTEGA', 'PLANADAS', 'RIOBLANCO', 'RONCESVALLES', 'SAN ANTONIO'],
        Suroriente: ['ALPUJARRA', 'DOLORES', 'GUAMO', 'PRADO', 'PURIFICACIÓN', 'SALDAÑA', 'SUÁREZ']
    };

    const norm = (s) => String(s || '')
        .trim()
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ');

    const CANON_BY_NORM = {};
    MUNICIPIOS_TOLIMA_CANON.forEach((m) => { CANON_BY_NORM[norm(m)] = m; });
    CANON_BY_NORM['MARIQUITA'] = 'SAN SEBASTIÁN DE MARIQUITA';
    CANON_BY_NORM['ARMERO'] = 'ARMERO GUAYABAL';
    CANON_BY_NORM['VILLARICA'] = 'VILLARRICA';

    const MUNICIPIOS_46 = MUNICIPIOS_TOLIMA_CANON.filter((m) => norm(m) !== 'IBAGUE');

    const resolveCanonMuni = (name) => CANON_BY_NORM[norm(name)] || null;

    const getSubregionOfMuni = (canonName) => {
        const n = norm(canonName);
        for (const [sub, list] of Object.entries(SUBREGIONES)) {
            if (list.some((m) => norm(m) === n)) return sub;
        }
        return '';
    };

    const fmtCOP = (n) => '$' + Math.round(Number(n) || 0).toLocaleString('es-CO');
    const fmtInt = (n) => Math.round(Number(n) || 0).toLocaleString('es-CO');
    const fmtPct = (v) => {
        if (v == null || v === '' || v === '-') return '-';
        if (typeof v === 'number') return v.toFixed(2).replace('.', ',') + '%';
        const s = String(v).trim();
        if (s.includes('%')) return s.replace('.', ',');
        const num = parseFloat(s.replace(',', '.'));
        return Number.isNaN(num) ? s : num.toFixed(2).replace('.', ',') + '%';
    };

    const isTolima47 = (m) => {
        const n = norm(m);
        return n === 'COBERTURA DEPARTAMENTAL' || n === 'TOLIMA 47 MUNICIPIOS' || n === 'TOLIMA 47' || n === 'TODOS' || n === 'TODO EL DEPARTAMENTO';
    };
    const isTolima46 = (m) => {
        const n = norm(m);
        return n === 'TOLIMA 46 MUNICIPIOS' || n === 'TOLIMA 46';
    };
    const isDeptOnly = (m) => {
        const n = norm(m);
        return n === 'TOLIMA' || n === 'NIVEL DEPARTAMENTAL' || n === 'INVERSION EXTRADEPARTAMENTAL' || n.includes('EXTRADEPARTAMENTAL') || n === 'SIN ASIGNAR' || n === '';
    };

    function expandTerritories(muniStr, allowTolima46and47) {
        if (allowTolima46and47) {
            if (isTolima47(muniStr)) return MUNICIPIOS_TOLIMA_CANON;
            if (isTolima46(muniStr)) return MUNICIPIOS_46;
        }
        if (isDeptOnly(muniStr)) return [];
        const out = [];
        String(muniStr || '').split(',').forEach((part) => {
            const c = resolveCanonMuni(part);
            if (c && !out.includes(c)) out.push(c);
        });
        return out;
    }

    function indexInversionDataset(payload, label) {
        const rows = Array.isArray(payload && payload.data) ? payload.data : [];
        let totalRp = 0;
        let totalOp = 0;
        let deptRp = 0;
        let deptOp = 0;
        const fuentes = { propios: 0, sgp: 0, credito: 0, cofin: 0 };
        const byMuni = {};
        const bySec = {};
        const byPid = {};

        MUNICIPIOS_TOLIMA_CANON.forEach((m) => {
            byMuni[m] = { rp: 0, op: 0, total: 0, count: 0, directTotal: 0, rows: [] };
        });

        rows.forEach((r) => {
            const fRp = Number(r.fullRp) || 0;
            const fOp = Number(r.fullOp) || 0;
            const fTot = fRp + fOp;
            totalRp += fRp;
            totalOp += fOp;

            fuentes.propios += Number(r.propios) || 0;
            fuentes.sgp += Number(r.sgp) || 0;
            fuentes.credito += Number(r.credito) || 0;
            fuentes.cofin += Number(r.cofin) || 0;

            const sec = r.sec || 'Sin Secretaría';
            if (!bySec[sec]) bySec[sec] = { total: 0, rp: 0, op: 0, count: 0 };
            bySec[sec].total += fTot;
            bySec[sec].rp += fRp;
            bySec[sec].op += fOp;
            bySec[sec].count += 1;

            if (r.pid) {
                const pKey = String(r.pid).trim();
                if (!byPid[pKey]) byPid[pKey] = [];
                byPid[pKey].push(r);
            }

            if (isDeptOnly(r.muni)) {
                deptRp += fRp;
                deptOp += fOp;
            }

            const munis = expandTerritories(r.muni, true);
            const mRp = Number(r.rp) || 0;
            const mOp = Number(r.op) || 0;
            const mTot = mRp + mOp;
            munis.forEach((canon) => {
                const bucket = byMuni[canon];
                if (!bucket) return;
                bucket.rp += mRp;
                bucket.op += mOp;
                bucket.total += mTot;
                bucket.count += 1;
                if ((r.split || 0) === 1) bucket.directTotal += mTot;
                bucket.rows.push(r);
            });
        });

        Object.values(byMuni).forEach((b) => {
            b.rows.sort((a, c) => ((c.rp || 0) + (c.op || 0)) - ((a.rp || 0) + (a.op || 0)));
        });

        const topMunis = Object.entries(byMuni)
            .map(([m, b]) => ({ muni: m, total: b.total, directTotal: b.directTotal, count: b.count }))
            .sort((a, b) => b.total - a.total);

        const topSecs = Object.entries(bySec)
            .map(([sec, s]) => ({ sec, ...s }))
            .sort((a, b) => b.total - a.total);

        return {
            label,
            rowCount: rows.length,
            uniquePids: Object.keys(byPid).length,
            totalRp,
            totalOp,
            total: totalRp + totalOp,
            deptRp,
            deptOp,
            fuentes,
            byMuni,
            bySec,
            byPid,
            topMunis,
            topSecs,
            raw: rows
        };
    }

    function indexSgrDataset(payload) {
        const rows = Array.isArray(payload && payload.data) ? payload.data : [];
        let total = 0;
        let reg = 0;
        let otras = 0;
        let deptTotal = 0;
        const byFuente = {};
        const byEstado = {};
        const bySec = {};
        const byMuni = {};
        const byPid = {};

        MUNICIPIOS_TOLIMA_CANON.forEach((m) => {
            byMuni[m] = { total: 0, reg: 0, otras: 0, count: 0, rows: [] };
        });

        rows.forEach((r) => {
            const fTot = Number(r.fullTotal) || 0;
            const fReg = Number(r.fullReg) || 0;
            const fOtras = Number(r.fullOtras) || 0;
            total += fTot;
            reg += fReg;
            otras += fOtras;

            const fuente = r.fuente || 'Sin fuente';
            if (!byFuente[fuente]) byFuente[fuente] = { total: 0, reg: 0, otras: 0, count: 0 };
            byFuente[fuente].total += fTot;
            byFuente[fuente].reg += fReg;
            byFuente[fuente].otras += fOtras;
            byFuente[fuente].count += 1;

            const estado = r.estado || 'Sin estado';
            if (!byEstado[estado]) byEstado[estado] = { total: 0, count: 0 };
            byEstado[estado].total += fTot;
            byEstado[estado].count += 1;

            const sec = r.sec || 'Sin entidad';
            if (!bySec[sec]) bySec[sec] = { total: 0, count: 0 };
            bySec[sec].total += fTot;
            bySec[sec].count += 1;

            if (r.pid) {
                const pKey = String(r.pid).trim();
                if (!byPid[pKey]) byPid[pKey] = [];
                byPid[pKey].push(r);
            }

            if (isDeptOnly(r.muni)) {
                deptTotal += fTot;
            }

            const munis = expandTerritories(r.muni, false);
            const mTot = Number(r.total) || 0;
            const mReg = Number(r.reg) || 0;
            const mOtras = Number(r.otras) || 0;
            munis.forEach((canon) => {
                const bucket = byMuni[canon];
                if (!bucket) return;
                bucket.total += mTot;
                bucket.reg += mReg;
                bucket.otras += mOtras;
                bucket.count += 1;
                bucket.rows.push(r);
            });
        });

        Object.values(byMuni).forEach((b) => {
            b.rows.sort((a, c) => (c.total || 0) - (a.total || 0));
        });

        const sortedRows = rows.slice().sort((a, b) => (b.fullTotal || 0) - (a.fullTotal || 0));
        const topMunis = Object.entries(byMuni)
            .map(([m, b]) => ({ muni: m, total: b.total, count: b.count }))
            .sort((a, b) => b.total - a.total);

        return {
            corte: (payload && payload.corte) || '31-10-2026',
            periodo: (payload && payload.periodo) || '2024-2027',
            rowCount: rows.length,
            uniquePids: Object.keys(byPid).length,
            total,
            reg,
            otras,
            deptTotal,
            byFuente,
            byEstado,
            bySec,
            byMuni,
            byPid,
            topMunis,
            rows: sortedRows
        };
    }

    function parseNumComma(v) {
        const n = parseFloat(String(v || '').replace('%', '').replace(',', '.').trim());
        return Number.isNaN(n) ? 0 : n;
    }

    function indexIpmDataset(payload, corteLabel) {
        const raw = Array.isArray(payload && payload.data) ? payload.data : [];
        if (raw.length < 2) return null;
        const headers = raw[0];
        const idxMap = {};
        headers.forEach((h, i) => { idxMap[norm(h)] = i; });
        const iMuni = idxMap['MUNICIPIO'] !== undefined ? idxMap['MUNICIPIO'] : 0;
        const iHab = idxMap['HABITANTES SISBEN'];
        const iTotal = idxMap['IPM TOTAL'];
        const iExt = idxMap['IPM EXTREMO'];
        const iMod = idxMap['IPM MODERADO'];
        const iVul = idxMap['IPM VULNERABLE'];
        const iNoPobre = idxMap['NO POBRE'];

        const byMuni = {};
        let tolima = null;

        for (let i = 1; i < raw.length; i++) {
            const row = raw[i];
            if (!row || !row[iMuni]) continue;
            const rawName = String(row[iMuni]).trim();
            const entry = {
                nombre: rawName,
                habitantes: iHab !== undefined ? parseInt(String(row[iHab]).replace(/\D/g, ''), 10) || 0 : 0,
                ipmTotalStr: iTotal !== undefined ? fmtPct(row[iTotal]) : '-',
                ipmTotalNum: iTotal !== undefined ? parseNumComma(row[iTotal]) : 0,
                extremo: iExt !== undefined ? fmtPct(row[iExt]) : '-',
                moderado: iMod !== undefined ? fmtPct(row[iMod]) : '-',
                vulnerable: iVul !== undefined ? fmtPct(row[iVul]) : '-',
                noPobre: iNoPobre !== undefined ? fmtPct(row[iNoPobre]) : '-',
                indicadores: []
            };
            for (let c = 7; c < headers.length; c++) {
                const hName = String(headers[c] || '');
                if (norm(hName) === 'FUENTE') continue;
                if (row[c] !== undefined && row[c] !== '') {
                    entry.indicadores.push({ nombre: hName, valor: fmtPct(row[c]), num: parseNumComma(row[c]) });
                }
            }
            if (norm(rawName) === 'TOLIMA') {
                tolima = entry;
            } else {
                const canon = resolveCanonMuni(rawName) || rawName;
                byMuni[canon] = entry;
            }
        }

        const ranking = Object.entries(byMuni)
            .map(([m, e]) => ({ muni: m, ipm: e.ipmTotalNum, ipmStr: e.ipmTotalStr, hab: e.habitantes }))
            .sort((a, b) => b.ipm - a.ipm);

        return { corteLabel, tolima, byMuni, ranking };
    }

    function indexDaneDemografia(inv2026Payload) {
        const yr = new Date().getFullYear() >= 2027 ? 2027 : 2026;
        const demoSrc = (yr >= 2027 && inv2026Payload && inv2026Payload.demo_2027)
            ? inv2026Payload.demo_2027
            : (inv2026Payload && inv2026Payload.demo) || {};
        const etSrc = (yr >= 2027 && inv2026Payload && inv2026Payload.etnico_2027)
            ? inv2026Payload.etnico_2027
            : (inv2026Payload && inv2026Payload.etnico) || {};

        const demo = {};
        const etnico = {};
        let totalPob = 0;

        Object.entries(demoSrc).forEach(([k, v]) => {
            const canon = resolveCanonMuni(k);
            if (canon && v) {
                demo[canon] = v;
                totalPob += Number(v.total) || 0;
            }
        });
        Object.entries(etSrc).forEach(([k, v]) => {
            if (norm(k) === 'TOLIMA') {
                etnico.TOLIMA = v;
            } else {
                const canon = resolveCanonMuni(k);
                if (canon && v) etnico[canon] = v;
            }
        });

        return { year: yr, totalPob, demo, etnico };
    }

    function detectMonitorId() {
        const path = (typeof window !== 'undefined' && window.location && window.location.pathname) || '';
        if (path.includes('/sgr')) return 'sgr';
        if (path.includes('/pobreza')) return 'pobreza';
        return 'inversion';
    }

    function readActiveUiState(monitorId) {
        if (typeof document === 'undefined') return {};
        const valOf = (id) => {
            const el = document.getElementById(id);
            return el ? el.value : '';
        };
        const activeVig = document.querySelector('.btn-vigencia.active');
        return {
            monitor: monitorId,
            vigencia: activeVig ? activeVig.textContent.trim() : '',
            subregion: valOf('subregionFilter') || valOf('subFilter'),
            municipio: valOf('muniFilter'),
            secretaria: valOf('secFilter'),
            fuente: valOf('fuenteFilter')
        };
    }

    function buildContext(store, question, uiState) {
        const qNorm = norm(question);
        const sections = [];

        // 1. Resumen ejecutivo global de los 3 monitores (siempre presente)
        const inv26 = store.inv2026;
        const inv25 = store.inv2025;
        const sgr = store.sgr;
        const ipm1 = store.ipmEne;
        const ipm2 = store.ipmJun;
        const dane = store.dane;

        const globalLines = [
            '=== ESTADO ACTUAL EN PANTALLA ===',
            `Monitor activo: ${(uiState && uiState.monitor || 'general').toUpperCase()}` +
            (uiState && uiState.vigencia ? ` | Vigencia/Corte seleccionado: ${uiState.vigencia}` : '') +
            (uiState && uiState.subregion ? ` | Subregión filtrada: ${uiState.subregion}` : '') +
            (uiState && uiState.municipio ? ` | Municipio filtrado: ${uiState.municipio}` : '') +
            (uiState && uiState.fuente ? ` | Fuente filtrada: ${uiState.fuente}` : '') +
            (uiState && uiState.secretaria ? ` | Secretaría filtrada: ${uiState.secretaria}` : ''),
            '',
            '=== RESUMEN GLOBAL DEPARTAMENTAL (TOLIMA - 47 MUNICIPIOS) ==='
        ];

        if (inv26) {
            globalLines.push(
                `1) MONITOR DE INVERSIÓN 2026 (sin SGR): Total ${fmtCOP(inv26.total)} (RP: ${fmtCOP(inv26.totalRp)} + Otras Inversiones: ${fmtCOP(inv26.totalOp)}) en ${inv26.rowCount} registros (${inv26.uniquePids} BPIN únicos). ` +
                `Fuentes RP: R. Propios ${fmtCOP(inv26.fuentes.propios)}, SGP ${fmtCOP(inv26.fuentes.sgp)}, Crédito ${fmtCOP(inv26.fuentes.credito)}, Cofinanciación ${fmtCOP(inv26.fuentes.cofin)}. ` +
                `Nivel Departamental no municipalizado (TOLIMA): ${fmtCOP(inv26.deptRp + inv26.deptOp)}.`
            );
        }
        if (inv25) {
            globalLines.push(
                `   MONITOR DE INVERSIÓN 2025 (sin SGR): Total RP ${fmtCOP(inv25.totalRp)} en ${inv25.rowCount} registros (${inv25.uniquePids} BPIN únicos).`
            );
        }
        if (sgr) {
            const fuentesStr = Object.entries(sgr.byFuente)
                .sort((a, b) => b[1].total - a[1].total)
                .map(([k, v]) => `${k}: ${fmtCOP(v.total)} (${v.count} reg.)`)
                .join(' | ');
            const estadosStr = Object.entries(sgr.byEstado)
                .sort((a, b) => b[1].count - a[1].count)
                .map(([k, v]) => `${k}: ${v.count} (${fmtCOP(v.total)})`)
                .join(' | ');
            globalLines.push(
                `2) MONITOR REGALÍAS SGR (${sgr.periodo}, corte ${sgr.corte}): Gran Total ${fmtCOP(sgr.total)} = Regalías ${fmtCOP(sgr.reg)} + Otras Fuentes ${fmtCOP(sgr.otras)} en ${sgr.rowCount} registros (${sgr.uniquePids} proyectos BPIN únicos). ` +
                `Nivel Departamental no dividido: ${fmtCOP(sgr.deptTotal)}.`,
                `   SGR por Fuente: ${fuentesStr}`,
                `   SGR por Estado: ${estadosStr}`
            );
        }
        if (ipm1 && ipm1.tolima) {
            const t = ipm1.tolima;
            globalLines.push(
                `3) MONITOR POBREZA (IPM) — Corte Enero 2026 (2026-1): TOLIMA IPM Total ${t.ipmTotalStr} | Sisbén ${fmtInt(t.habitantes)} hab. | ` +
                `A Extrema ${t.extremo}, B Moderada ${t.moderado}, C Vulnerable ${t.vulnerable}, D No Pobre ${t.noPobre}.`
            );
        }
        if (ipm2 && ipm2.tolima) {
            const t = ipm2.tolima;
            globalLines.push(
                `   MONITOR POBREZA (IPM) — Corte Junio 2026 (2026-2): TOLIMA IPM Total ${t.ipmTotalStr} | Sisbén ${fmtInt(t.habitantes)} hab. | ` +
                `A Extrema ${t.extremo}, B Moderada ${t.moderado}, C Vulnerable ${t.vulnerable}, D No Pobre ${t.noPobre}.`
            );
        }
        if (dane) {
            let etStr = '';
            if (dane.etnico && dane.etnico.TOLIMA) {
                const e = dane.etnico.TOLIMA;
                etStr = ` | Étnico-Racial Tolima: Indígena ${fmtInt(e.indigena)}, Afro/NARP ${fmtInt(e.afro)}, Raizal ${fmtInt(e.raizal)}, Palenquero ${fmtInt(e.palenquero)}, Rrom ${fmtInt(e.rrom)}, Ninguno ${fmtInt(e.ninguno)}.`;
            }
            globalLines.push(`   DANE Proyección ${dane.year}: Población departamental ${fmtInt(dane.totalPob)} hab.${etStr}`);
        }
        sections.push(globalLines.join('\n'));

        // 2. Detectar municipios y subregiones mencionados en la pregunta o activos en pantalla
        const matchedMunis = [];
        const addMuni = (canon) => {
            if (canon && !matchedMunis.includes(canon) && matchedMunis.length < 4) {
                matchedMunis.push(canon);
            }
        };

        MUNICIPIOS_TOLIMA_CANON.forEach((canon) => {
            if (qNorm.includes(norm(canon))) addMuni(canon);
        });
        if (/\bMARIQUITA\b/.test(qNorm)) addMuni('SAN SEBASTIÁN DE MARIQUITA');
        if (/\bARMERO\b/.test(qNorm)) addMuni('ARMERO GUAYABAL');

        const uiMuni = uiState && uiState.municipio ? resolveCanonMuni(uiState.municipio) : null;
        if (matchedMunis.length === 0 && uiMuni) {
            addMuni(uiMuni);
        }

        const matchedSubs = [];
        Object.keys(SUBREGIONES).forEach((sub) => {
            if (qNorm.includes(norm(sub))) matchedSubs.push(sub);
        });
        if (matchedSubs.length === 0 && uiState && uiState.subregion && SUBREGIONES[uiState.subregion]) {
            matchedSubs.push(uiState.subregion);
        }

        // 3. Detalle integral de cada municipio detectado (cruzando los 3 monitores + DANE)
        matchedMunis.forEach((canon) => {
            const sub = getSubregionOfMuni(canon);
            const lines = [`\n=== FICHA INTEGRAL DEL MUNICIPIO: ${canon} (Subregión ${sub}) ===`];

            if (inv26 && inv26.byMuni[canon]) {
                const m26 = inv26.byMuni[canon];
                lines.push(`• Inversión 2026: Total asignado ${fmtCOP(m26.total)} (RP ${fmtCOP(m26.rp)} + Otras ${fmtCOP(m26.op)}) en ${m26.count} registros (Inversión directa exclusiva: ${fmtCOP(m26.directTotal)}).`);
                const top3 = m26.rows.slice(0, 6).map((r) =>
                    `  - [${r.pid || 'S/B'}] ${r.pname} (${r.sec}) -> ${fmtCOP((r.rp || 0) + (r.op || 0))} en municipio (Total proyecto: ${fmtCOP((r.fullRp || 0) + (r.fullOp || 0))}, split=${r.split || 1}, estado: ${r.estado})`
                );
                if (top3.length) lines.push('  Principales proyectos Inversión 2026:\n' + top3.join('\n'));
            }
            if (inv25 && inv25.byMuni[canon]) {
                const m25 = inv25.byMuni[canon];
                lines.push(`• Inversión 2025: RP asignado ${fmtCOP(m25.rp)} en ${m25.count} registros (Directa exclusiva: ${fmtCOP(m25.directTotal)}).`);
            }
            if (sgr && sgr.byMuni[canon]) {
                const ms = sgr.byMuni[canon];
                lines.push(`• Regalías SGR 2024–2027: Total impacto municipal ${fmtCOP(ms.total)} (Regalías ${fmtCOP(ms.reg)} + Otras ${fmtCOP(ms.otras)}) en ${ms.count} registros.`);
                ms.rows.slice(0, 10).forEach((r) => {
                    lines.push(
                        `  - [BPIN ${r.pid}] ${r.pname} | ${r.concepto} ${r.anio} | Fuente: ${r.fuente} | Estado: ${r.estado} | ` +
                        `Av. Físico: ${r.avanceFisico}% | Av. Fin.: ${r.avanceFinanciero}% | Asignado mpio: ${fmtCOP(r.total)} (Total proy.: ${fmtCOP(r.fullTotal)}) | Acto: ${r.acto} | Ejecutor: ${r.sec}`
                    );
                });
            }
            if (ipm1 && ipm1.byMuni[canon]) {
                const p1 = ipm1.byMuni[canon];
                const topInd1 = p1.indicadores.slice().sort((a, b) => b.num - a.num).slice(0, 6)
                    .map((x) => `${x.nombre}: ${x.valor}`).join('; ');
                lines.push(`• IPM Enero 2026 (2026-1): IPM Total ${p1.ipmTotalStr} | Sisbén ${fmtInt(p1.habitantes)} hab. | A Extrema ${p1.extremo}, B Moderada ${p1.moderado}, C Vulnerable ${p1.vulnerable}, D No Pobre ${p1.noPobre}. Mayores privaciones: ${topInd1}`);
            }
            if (ipm2 && ipm2.byMuni[canon]) {
                const p2 = ipm2.byMuni[canon];
                const topInd2 = p2.indicadores.slice().sort((a, b) => b.num - a.num).slice(0, 6)
                    .map((x) => `${x.nombre}: ${x.valor}`).join('; ');
                lines.push(`• IPM Junio 2026 (2026-2): IPM Total ${p2.ipmTotalStr} | Sisbén ${fmtInt(p2.habitantes)} hab. | A Extrema ${p2.extremo}, B Moderada ${p2.moderado}, C Vulnerable ${p2.vulnerable}, D No Pobre ${p2.noPobre}. Mayores privaciones: ${topInd2}`);
            }
            if (dane && dane.demo[canon]) {
                const d = dane.demo[canon];
                const et = dane.etnico[canon];
                const etTxt = et ? ` | Étnico: Indígena ${fmtInt(et.indigena)}, Afro ${fmtInt(et.afro)}, Raizal ${fmtInt(et.raizal)}, Palenquero ${fmtInt(et.palenquero)}, Rrom ${fmtInt(et.rrom)}, Ninguno ${fmtInt(et.ninguno)}` : '';
                lines.push(
                    `• DANE ${dane.year}: Pob. Total ${fmtInt(d.total)} (Urbana ${fmtInt(d.urbana)}, Rural ${fmtInt(d.rural)}, Hombres ${fmtInt(d.hombres)}, Mujeres ${fmtInt(d.mujeres)})${etTxt}`
                );
            }
            sections.push(lines.join('\n'));
        });

        // 4. Detalle de subregión(es) si aplica
        matchedSubs.forEach((sub) => {
            const list = SUBREGIONES[sub] || [];
            const lines = [`\n=== SUBREGIÓN ${sub.toUpperCase()} (${list.length} municipios) ===`];
            list.forEach((m) => {
                const i26 = inv26 && inv26.byMuni[m] ? fmtCOP(inv26.byMuni[m].total) : '$0';
                const sg = sgr && sgr.byMuni[m] ? fmtCOP(sgr.byMuni[m].total) : '$0';
                const ip = ipm2 && ipm2.byMuni[m] ? ipm2.byMuni[m].ipmTotalStr : (ipm1 && ipm1.byMuni[m] ? ipm1.byMuni[m].ipmTotalStr : '-');
                lines.push(`- ${m}: Inv.2026 ${i26} | SGR ${sg} | IPM Jun.2026 ${ip}`);
            });
            sections.push(lines.join('\n'));
        });

        // 5. Búsqueda por código BPIN explícito
        const bpinMatches = question.match(/\b\d{10,15}\b/g) || [];
        if (bpinMatches.length > 0) {
            const bLines = ['\n=== RESULTADOS POR BPIN ==='];
            bpinMatches.slice(0, 4).forEach((bpin) => {
                if (sgr && sgr.byPid[bpin]) {
                    sgr.byPid[bpin].forEach((r) => {
                        bLines.push(`- [SGR] BPIN ${bpin}: ${r.pname} | ${r.muni} | ${r.fuente} | ${r.estado} | Av.Físico ${r.avanceFisico}% / Av.Fin ${r.avanceFinanciero}% | Total ${fmtCOP(r.fullTotal)} (Reg ${fmtCOP(r.fullReg)}, Otras ${fmtCOP(r.fullOtras)}) | ${r.sec} | ${r.acto}`);
                    });
                }
                if (inv26 && inv26.byPid[bpin]) {
                    inv26.byPid[bpin].forEach((r) => {
                        bLines.push(`- [Inv.2026] BPIN ${bpin}: ${r.pname} | Alcance: ${r.muni} (split=${r.split}) | ${r.sec} | RP ${fmtCOP(r.fullRp)} + Otras ${fmtCOP(r.fullOp)} | ${r.estado}`);
                    });
                }
                if (inv25 && inv25.byPid[bpin]) {
                    inv25.byPid[bpin].forEach((r) => {
                        bLines.push(`- [Inv.2025] BPIN ${bpin}: ${r.pname} | Alcance: ${r.muni} | ${r.sec} | RP ${fmtCOP(r.fullRp)}`);
                    });
                }
            });
            sections.push(bLines.join('\n'));
        }

        // 6. Detalle SGR (si el usuario pregunta por regalías/SGR/fuentes o está en el monitor SGR)
        const mentionsSgr = /\b(SGR|REGALIAS|GESPROY|REGIONAL 40|REGIONAL 60|DIRECTAS|PAZ|AMBIENTAL|CONTRATAD|OCAD)\b/.test(qNorm) ||
            (uiState && uiState.monitor === 'sgr');
        if (sgr && mentionsSgr) {
            let filteredSgr = sgr.rows;
            if (qNorm.includes('REGIONAL 40')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente) === 'REGIONAL 40%');
            else if (qNorm.includes('REGIONAL 60')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente) === 'REGIONAL 60%');
            else if (qNorm.includes('DIRECTAS')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente) === 'DIRECTAS');
            else if (qNorm.includes('PAZ')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente) === 'PAZ');
            else if (qNorm.includes('AMBIENTAL')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente).includes('AMBIENTAL'));
            else if (qNorm.includes('PROPIOS')) filteredSgr = filteredSgr.filter((r) => norm(r.fuente) === 'R. PROPIOS');

            const sLines = [`\n=== PROYECTOS SGR RELEVANTES (${filteredSgr.length} coinciden, ordenados por valor) ===`];
            filteredSgr.slice(0, 22).forEach((r) => {
                sLines.push(
                    `- [BPIN ${r.pid}] ${r.pname} | Cobertura: ${r.muni} | ${r.concepto} ${r.anio} | Fuente: ${r.fuente} | Estado: ${r.estado} | ` +
                    `Físico: ${r.avanceFisico}% / Fin: ${r.avanceFinanciero}% | Total: ${fmtCOP(r.fullTotal)} (SGR ${fmtCOP(r.fullReg)} + Otras ${fmtCOP(r.fullOtras)}) | ${r.sec}`
                );
            });
            sections.push(sLines.join('\n'));
        }

        // 7. Rankings y comparativos generales (cuando preguntan mayor/menor/top/ranking/peor/mejor/comparar)
        const mentionsRanking = /\b(TOP|MAYOR|MENOR|PEOR|MEJOR|RANKING|MAS ALTO|MAS BAJO|COMPAR|CUANTO|CUALES|SECRETARIA|DEPENDENCIA|ENTIDAD|POBREZA|IPM)\b/.test(qNorm);
        if (mentionsRanking) {
            const rLines = ['\n=== RANKINGS Y COMPARATIVOS DEPARTAMENTALES ==='];
            if (inv26) {
                rLines.push('Top 10 Secretarías / Entidades Inversión 2026: ' +
                    inv26.topSecs.slice(0, 10).map((s) => `${s.sec} (${fmtCOP(s.total)})`).join(' | '));
                rLines.push('Top 10 Municipios por Inversión 2026: ' +
                    inv26.topMunis.slice(0, 10).map((m) => `${m.muni} (${fmtCOP(m.total)})`).join(' | '));
            }
            if (sgr) {
                rLines.push('Top 10 Municipios por Regalías SGR 2024–2027: ' +
                    sgr.topMunis.slice(0, 10).map((m) => `${m.muni} (${fmtCOP(m.total)}, ${m.count} proy.)`).join(' | '));
            }
            if (ipm2 && ipm2.ranking.length) {
                rLines.push('Top 10 Mayor IPM Junio 2026: ' +
                    ipm2.ranking.slice(0, 10).map((m) => `${m.muni} (${m.ipmStr})`).join(' | '));
                rLines.push('5 Menor IPM Junio 2026: ' +
                    ipm2.ranking.slice(-5).reverse().map((m) => `${m.muni} (${m.ipmStr})`).join(' | '));
            }
            if (ipm1 && ipm1.ranking.length) {
                rLines.push('Top 10 Mayor IPM Enero 2026: ' +
                    ipm1.ranking.slice(0, 10).map((m) => `${m.muni} (${m.ipmStr})`).join(' | '));
            }
            sections.push(rLines.join('\n'));
        }

        // 8. Búsqueda por palabras clave en nombres de proyectos / secretarías (salud, educación, vías, agua, agropecuario, cultura, deporte, TIC, etc.)
        const stopwords = new Set(['COMO', 'CUAL', 'CUALES', 'CUANTO', 'CUANTA', 'DONDE', 'ENTRE', 'SOBRE', 'PARA', 'DESDE', 'HASTA', 'TIENE', 'TIENEN', 'TOLIMA', 'MONITOR', 'PROYECTO', 'PROYECTOS', 'INVERSION', 'DATOS', 'INFORME', 'MUNICIPIO', 'MUNICIPIOS', 'SUBREGION', 'ENERO', 'JUNIO', 'TOTAL', 'VALOR', 'MONTO', 'ESTADO', 'FUENTE']);
        const keywords = qNorm.split(/[^A-Z0-9]+/).filter((w) => w.length >= 4 && !stopwords.has(w) && !CANON_BY_NORM[w]);
        if (keywords.length > 0 && inv26) {
            const secHits = inv26.topSecs.filter((s) => keywords.some((kw) => norm(s.sec).includes(kw)));
            const projHits26 = inv26.raw.filter((r) => keywords.some((kw) => norm(r.pname + ' ' + r.sec + ' ' + (r.bien || '')).includes(kw)))
                .sort((a, b) => ((b.fullRp || 0) + (b.fullOp || 0)) - ((a.fullRp || 0) + (a.fullOp || 0)));

            if (secHits.length > 0 || projHits26.length > 0) {
                const kLines = ['\n=== COINCIDENCIAS POR TEMA / SECRETARÍA (INVERSIÓN 2026) ==='];
                if (secHits.length > 0) {
                    kLines.push('Dependencias coincidentes: ' + secHits.slice(0, 6).map((s) => `${s.sec}: ${fmtCOP(s.total)} (${s.count} reg.)`).join(' | '));
                }
                if (projHits26.length > 0) {
                    kLines.push(`Proyectos coincidentes (${projHits26.length} encontrados, top 10):`);
                    projHits26.slice(0, 10).forEach((r) => {
                        kLines.push(`- [${r.pid || 'S/B'}] ${r.pname} | ${r.muni} | ${r.sec} | Total ${fmtCOP((r.fullRp || 0) + (r.fullOp || 0))}`);
                    });
                }
                sections.push(kLines.join('\n'));
            }
        }

        let combined = sections.join('\n');
        if (combined.length > MAX_CONTEXT_CHARS) {
            combined = combined.slice(0, MAX_CONTEXT_CHARS) + '\n[...contexto recortado por límite de tamaño...]';
        }
        return combined;
    }

    // -----------------------------------------------------------------
    // Renderizado seguro de texto (Markdown básico -> HTML sin XSS)
    // -----------------------------------------------------------------
    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatInlineMarkdown(escapedLine) {
        return escapedLine
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    function renderSafeMarkdown(text) {
        const lines = String(text || '').split(/\r?\n/);
        const html = [];
        let inList = false;

        lines.forEach((rawLine) => {
            const line = rawLine.trim();
            const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
            if (bulletMatch) {
                if (!inList) {
                    html.push('<ul>');
                    inList = true;
                }
                html.push('<li>' + formatInlineMarkdown(escapeHtml(bulletMatch[1])) + '</li>');
            } else {
                if (inList) {
                    html.push('</ul>');
                    inList = false;
                }
                if (line === '') {
                    html.push('<div class="amaia-spacer"></div>');
                } else if (line.startsWith('### ')) {
                    html.push('<p class="amaia-subtitle">' + formatInlineMarkdown(escapeHtml(line.slice(4))) + '</p>');
                } else {
                    html.push('<p>' + formatInlineMarkdown(escapeHtml(line)) + '</p>');
                }
            }
        });
        if (inList) html.push('</ul>');
        return html.join('');
    }

    // -----------------------------------------------------------------
    // Controlador de UI y Comunicación con Google Apps Script
    // -----------------------------------------------------------------
    const amaiaState = {
        mounted: false,
        open: false,
        loadingData: false,
        dataReady: false,
        sending: false,
        sessionId: 'amaia_' + Math.random().toString(36).slice(2, 10),
        history: [],
        store: {
            inv2026: null,
            inv2025: null,
            sgr: null,
            ipmEne: null,
            ipmJun: null,
            dane: null
        }
    };

    function getEndpointUrl() {
        try {
            const override = localStorage.getItem(STORAGE_KEY_ENDPOINT);
            if (override && override.trim()) return override.trim();
        } catch (e) { }
        return (AMAIA_ENDPOINT_URL || '').trim();
    }

    async function fetchJsonSafe(url) {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error('HTTP ' + resp.status + ' en ' + url);
        return await resp.json();
    }

    async function ensureAllDataLoaded() {
        if (amaiaState.dataReady || amaiaState.loadingData) return;
        amaiaState.loadingData = true;
        updateStatusPill('Sincronizando datos de Inversión, SGR e IPM...', 'loading');

        try {
            const [inv26Res, inv25Res, sgrRes, ipm1Res, ipm2Res] = await Promise.allSettled([
                fetchJsonSafe('../inversion/datos_2026.json'),
                fetchJsonSafe('../inversion/datos_2025.json'),
                fetchJsonSafe('../sgr/datos_sgr.json'),
                fetchJsonSafe('../pobreza/datos_2026-1.json'),
                fetchJsonSafe('../pobreza/datos_2026-2.json')
            ]);

            if (inv26Res.status === 'fulfilled') {
                amaiaState.store.inv2026 = indexInversionDataset(inv26Res.value, '2026');
                amaiaState.store.dane = indexDaneDemografia(inv26Res.value);
            }
            if (inv25Res.status === 'fulfilled') {
                amaiaState.store.inv2025 = indexInversionDataset(inv25Res.value, '2025');
            }
            if (sgrRes.status === 'fulfilled') {
                amaiaState.store.sgr = indexSgrDataset(sgrRes.value);
            }
            if (ipm1Res.status === 'fulfilled') {
                amaiaState.store.ipmEne = indexIpmDataset(ipm1Res.value, 'Enero 2026');
            }
            if (ipm2Res.status === 'fulfilled') {
                amaiaState.store.ipmJun = indexIpmDataset(ipm2Res.value, 'Junio 2026');
            }

            amaiaState.dataReady = true;
            const endpointConfigured = Boolean(getEndpointUrl());
            updateStatusPill(
                endpointConfigured
                    ? 'Conectada · 3 monitores en línea (Inversión, SGR e IPM)'
                    : 'Datos cargados · Falta configurar URL de Apps Script',
                endpointConfigured ? 'ready' : 'warn'
            );
        } catch (err) {
            console.error('[AMAIA] Error cargando fuentes:', err);
            updateStatusPill('Error parcial al sincronizar fuentes de datos', 'warn');
        } finally {
            amaiaState.loadingData = false;
        }
    }

    function updateStatusPill(text, mode) {
        const el = document.getElementById('amaiaStatusText');
        const dot = document.getElementById('amaiaStatusDot');
        if (el) el.textContent = text;
        if (dot) {
            dot.className = 'amaia-status-dot amaia-dot-' + (mode || 'ready');
        }
    }

    function getPromptSuggestions(monitorId) {
        if (monitorId === 'sgr') {
            return [
                'Resume el consolidado total del SGR 2024–2027 por fuentes',
                '¿Qué proyectos SGR hay financiados con Regional 40%?',
                'Top 5 municipios con más recursos SGR e inversión 2026'
            ];
        }
        if (monitorId === 'pobreza') {
            return [
                '¿Cuál es el IPM total del Tolima en Enero y Junio 2026?',
                '¿Qué municipios tienen mayor IPM en Junio 2026 y cuánto reciben de SGR?',
                'Compara la población DANE y Sisbén de Ibagué e inversión 2026'
            ];
        }
        return [
            'Compara la Inversión 2026, SGR e IPM del municipio seleccionado',
            '¿Cuáles son las 5 secretarías con mayor presupuesto en 2026?',
            'Resume los proyectos del Sistema General de Regalías (SGR)'
        ];
    }

    function appendMessage(role, content, isHtml) {
        const log = document.getElementById('amaiaMessages');
        if (!log) return null;
        const msg = document.createElement('div');
        msg.className = 'amaia-msg ' + (role === 'user' ? 'amaia-msg-user' : 'amaia-msg-bot');
        msg.innerHTML = isHtml ? content : renderSafeMarkdown(content);
        log.appendChild(msg);
        log.scrollTop = log.scrollHeight;
        return msg;
    }

    function renderWelcome() {
        const log = document.getElementById('amaiaMessages');
        if (!log) return;
        log.innerHTML = '';

        const monitorId = detectMonitorId();
        const monitorNames = {
            inversion: 'Monitor de Inversión',
            sgr: 'Monitor Regalías (SGR)',
            pobreza: 'Monitor de Pobreza (IPM)'
        };

        const greeting = [
            `Hola, soy **AMAIA**, asistente territorial de la Gobernación del Tolima.`,
            `Estás navegando el **${monitorNames[monitorId] || 'Portal Territorial'}**, pero tengo acceso simultáneo a los **3 monitores** (Inversión 2025–2026, SGR 2024–2027, IPM Enero/Junio 2026 y DANE).`,
            `¿Qué municipio, BPIN, fuente o indicador deseas consultar?`
        ].join('\n\n');

        appendMessage('bot', greeting, false);

        if (!getEndpointUrl()) {
            appendMessage(
                'bot',
                '<div class="amaia-setup-note"><strong>Pendiente de conexión:</strong> pega tu URL <code>/exec</code> de Google Apps Script en <code>AMAIA_ENDPOINT_URL</code> dentro de <code>assets/js/amaia.js</code> (ver <code>docs/GUIA_DESPLIEGUE_AMAIA_APPS_SCRIPT.md</code>).</div>',
                true
            );
        }

        const chipsWrap = document.createElement('div');
        chipsWrap.className = 'amaia-chips';
        getPromptSuggestions(monitorId).forEach((promptText) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'amaia-chip';
            chip.textContent = promptText;
            chip.onclick = () => sendQuestion(promptText);
            chipsWrap.appendChild(chip);
        });
        log.appendChild(chipsWrap);
    }

    function setComposerBusy(busy) {
        amaiaState.sending = busy;
        const input = document.getElementById('amaiaInput');
        const btn = document.getElementById('amaiaSendBtn');
        if (input) input.disabled = busy;
        if (btn) btn.disabled = busy;
    }

    async function sendQuestion(explicitText) {
        if (amaiaState.sending) return;
        const input = document.getElementById('amaiaInput');
        const question = (explicitText !== undefined ? String(explicitText) : (input ? input.value : '')).trim();
        if (!question) return;

        if (explicitText === undefined && input) {
            input.value = '';
            input.style.height = 'auto';
        }

        const endpoint = getEndpointUrl();
        appendMessage('user', escapeHtml(question), true);

        if (!endpoint) {
            appendMessage(
                'bot',
                'Aún no se ha configurado la URL del proxy en Google Apps Script (`AMAIA_ENDPOINT_URL`). Sigue la guía en `docs/GUIA_DESPLIEGUE_AMAIA_APPS_SCRIPT.md` para activar la API gratuita de AI Studio.',
                false
            );
            return;
        }

        await ensureAllDataLoaded();
        setComposerBusy(true);

        const typingEl = appendMessage(
            'bot',
            '<div class="amaia-typing"><span></span><span></span><span></span></div>',
            true
        );

        try {
            const monitorId = detectMonitorId();
            const uiState = readActiveUiState(monitorId);
            const contextStr = buildContext(amaiaState.store, question, uiState);

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                redirect: 'follow',
                body: JSON.stringify({
                    message: question,
                    context: contextStr,
                    history: amaiaState.history.slice(-MAX_HISTORY_TURNS),
                    sessionId: amaiaState.sessionId
                })
            });

            const result = await response.json();
            if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);

            if (!result || !result.ok) {
                const errMsg = (result && result.error) || 'No fue posible procesar la consulta en este momento.';
                appendMessage('bot', '⚠️ ' + errMsg, false);
                return;
            }

            const reply = result.reply || '';
            appendMessage('bot', reply, false);

            amaiaState.history.push({ role: 'user', text: question });
            amaiaState.history.push({ role: 'model', text: reply });
            if (amaiaState.history.length > MAX_HISTORY_TURNS * 2) {
                amaiaState.history = amaiaState.history.slice(-MAX_HISTORY_TURNS * 2);
            }
        } catch (err) {
            if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
            console.error('[AMAIA] Error de red:', err);
            appendMessage(
                'bot',
                '⚠️ No fue posible conectar con el servicio de AMAIA en Google Apps Script. Verifica que la Web App esté publicada con acceso **"Cualquier persona"** y que la URL termine en `/exec`.',
                false
            );
        } finally {
            setComposerBusy(false);
            if (input) input.focus();
        }
    }

    function toggleChat() {
        const panel = document.getElementById('ai-chat-sidebar');
        const btn = document.getElementById('ai-chat-btn');
        if (!panel || !btn) return;

        amaiaState.open = panel.classList.toggle('open');
        btn.classList.toggle('hidden', amaiaState.open);

        if (amaiaState.open) {
            ensureAllDataLoaded();
            const input = document.getElementById('amaiaInput');
            if (input) setTimeout(() => input.focus(), 250);
        }

        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 420);
    }

    function resetChat() {
        if (amaiaState.sending) return;
        amaiaState.history = [];
        amaiaState.sessionId = 'amaia_' + Math.random().toString(36).slice(2, 10);
        renderWelcome();
    }

    function mountAmaia() {
        if (amaiaState.mounted) return;
        const layout = document.querySelector('.main-layout');
        if (!layout) return;
        amaiaState.mounted = true;

        const sidebar = document.createElement('aside');
        sidebar.id = 'ai-chat-sidebar';
        sidebar.className = 'chat-panel';
        sidebar.setAttribute('aria-label', 'Asistente de Inteligencia Territorial AMAIA');
        sidebar.innerHTML = `
            <div class="chat-card">
                <div class="chat-header">
                    <div class="assistant-profile">
                        <div class="avatar-circle" aria-hidden="true">IA</div>
                        <div class="assistant-details">
                            <h2>AMAIA</h2>
                            <span>Asistente Territorial · 3 Monitores</span>
                        </div>
                    </div>
                    <div class="chat-actions">
                        <button id="btnResetChat" type="button" class="btn-chat-action" title="Reiniciar conversación" aria-label="Reiniciar conversación">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M23 4v6h-6"></path>
                                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                            </svg>
                        </button>
                        <button id="btnCloseChat" type="button" class="btn-chat-action" title="Cerrar chat" aria-label="Cerrar chat">
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="messenger-wrapper">
                    <div class="amaia-status">
                        <span id="amaiaStatusDot" class="amaia-status-dot amaia-dot-loading"></span>
                        <span id="amaiaStatusText">Listo para sincronizar Inversión, SGR e IPM</span>
                    </div>
                    <div id="amaiaMessages" class="amaia-messages" role="log" aria-live="polite"></div>
                    <form id="amaiaForm" class="amaia-composer">
                        <textarea id="amaiaInput" class="amaia-input" rows="1" placeholder="Pregunta sobre Inversión, SGR o IPM..." aria-label="Escribe tu pregunta para AMAIA"></textarea>
                        <button id="amaiaSendBtn" type="submit" class="amaia-send-btn" title="Enviar pregunta" aria-label="Enviar pregunta">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        `;

        const floatBtn = document.createElement('button');
        floatBtn.id = 'ai-chat-btn';
        floatBtn.type = 'button';
        floatBtn.title = 'Hablar con AMAIA';
        floatBtn.setAttribute('aria-label', 'Abrir asistente virtual AMAIA');
        floatBtn.innerHTML = `
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                <circle cx="9" cy="10" r="1"></circle>
                <circle cx="15" cy="10" r="1"></circle>
            </svg>
        `;

        layout.appendChild(sidebar);
        layout.appendChild(floatBtn);

        floatBtn.addEventListener('click', toggleChat);
        sidebar.querySelector('#btnCloseChat').addEventListener('click', toggleChat);
        sidebar.querySelector('#btnResetChat').addEventListener('click', resetChat);

        const form = sidebar.querySelector('#amaiaForm');
        const input = sidebar.querySelector('#amaiaInput');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            sendQuestion();
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendQuestion();
            }
        });
        input.addEventListener('input', () => {
            input.style.height = 'auto';
            input.style.height = Math.min(input.scrollHeight, 110) + 'px';
        });

        renderWelcome();
    }

    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', mountAmaia);
        } else {
            mountAmaia();
        }
        global.AMAIA = { toggleChat, resetChat, sendQuestion };
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            indexInversionDataset,
            indexSgrDataset,
            indexIpmDataset,
            indexDaneDemografia,
            buildContext,
            resolveCanonMuni
        };
    }
})(typeof window !== 'undefined' ? window : globalThis);
