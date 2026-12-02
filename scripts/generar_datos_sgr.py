"""Genera sgr/datos_sgr.json desde cero a partir del consolidado oficial:
datos/sgr/REGALIAS TOLIMA 2024-2026 ACTUALIZADO 31-10-2026.csv

Conserva los datos demográficos DANE (demo, demo_2027), étnico-raciales
(etnico, etnico_2027) e ipm_data desde inversion/datos_2026.json.
"""
import collections
import csv
import json
import os
import re
import unicodedata

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)
CSV_PATH = os.path.join(ROOT_DIR, 'datos', 'sgr', 'REGALIAS TOLIMA 2024-2026 ACTUALIZADO 31-10-2026.csv')
INV_2026_JSON = os.path.join(ROOT_DIR, 'inversion', 'datos_2026.json')
OUT_PATH = os.path.join(ROOT_DIR, 'sgr', 'datos_sgr.json')

MUNICIPIOS_CANON = [
    "ALPUJARRA", "ALVARADO", "AMBALEMA", "ANZOÁTEGUI", "ARMERO GUAYABAL", "ATACO", "CAJAMARCA",
    "CARMEN DE APICALÁ", "CASABIANCA", "CHAPARRAL", "COELLO", "COYAIMA", "CUNDAY", "DOLORES",
    "ESPINAL", "FALAN", "FLANDES", "FRESNO", "GUAMO", "HERVEO", "HONDA", "IBAGUÉ", "ICONONZO",
    "LÉRIDA", "LÍBANO", "SAN SEBASTIÁN DE MARIQUITA", "MELGAR", "MURILLO", "NATAGAIMA", "ORTEGA",
    "PALOCABILDO", "PIEDRAS", "PLANADAS", "PRADO", "PURIFICACIÓN", "RIOBLANCO", "RONCESVALLES",
    "ROVIRA", "SALDAÑA", "SAN ANTONIO", "SAN LUIS", "SANTA ISABEL", "SUÁREZ", "VALLE DE SAN JUAN",
    "VENADILLO", "VILLAHERMOSA", "VILLARRICA",
]


def na(s):
    return re.sub(
        r'\s+',
        ' ',
        ''.join(
            c for c in unicodedata.normalize('NFD', str(s or '').upper().strip())
            if unicodedata.category(c) != 'Mn'
        ),
    )


CANON_MUNI = {na(m): m for m in MUNICIPIOS_CANON}
CANON_MUNI.update({
    'MARIQUITA': 'SAN SEBASTIÁN DE MARIQUITA',
    'SAN SEBASTIAN DE MARIQUITA': 'SAN SEBASTIÁN DE MARIQUITA',
    'EL ESPINAL': 'ESPINAL',
    'EL GUAMO': 'GUAMO',
    'ARMERO': 'ARMERO GUAYABAL',
    'TOLIMA': 'TOLIMA',
})

MULTI_MUNI_MAP = {
    'RONSESVALLES SAN ANTONIO ROVIRA': ('RONCESVALLES, SAN ANTONIO, ROVIRA', 3),
    'RONCESVALLES SAN ANTONIO ROVIRA': ('RONCESVALLES, SAN ANTONIO, ROVIRA', 3),
    'RIOBLANCO Y PLANADAS': ('RIOBLANCO, PLANADAS', 2),
    'FALAN PALOCABILDO': ('FALAN, PALOCABILDO', 2),
    'CARMEN DE APICALA MELGAR': ('CARMEN DE APICALÁ, MELGAR', 2),
    'MARIQUITA VENADILLO': ('SAN SEBASTIÁN DE MARIQUITA, VENADILLO', 2),
}


def parse_municipio(raw):
    m = na(raw)
    if not m:
        return None, 0
    if m == 'TOLIMA':
        return 'TOLIMA', 0
    if m in MULTI_MUNI_MAP:
        return MULTI_MUNI_MAP[m]
    if m in CANON_MUNI:
        return CANON_MUNI[m], 1
    parts = [p.strip() for p in re.split(r'[,.\-]|\bY\b', m) if p.strip()]
    resolved = []
    for p in parts:
        c = CANON_MUNI.get(p)
        if not c or c == 'TOLIMA':
            return None, 0
        if c not in resolved:
            resolved.append(c)
    if resolved:
        return ', '.join(resolved), len(resolved)
    return None, 0


def parse_money(s):
    s = str(s or '').replace('$', '').replace('"', '').strip()
    if not s or s == '-':
        return 0.0
    s = s.replace(',', '').replace(' ', '')
    try:
        return float(s)
    except ValueError:
        return 0.0


def parse_pct(s):
    s = str(s or '').replace('%', '').replace(',', '.').strip()
    if not s:
        return 0.0
    try:
        return float(s)
    except ValueError:
        return 0.0


EJECUTOR_MAP = {
    'SECRETARIA DE INFRAESTRUCTURA Y HABITAT DEL TOLIMA': 'Secretaría de Infraestructura y Hábitat del Tolima',
    'SECRETARIA DE DESARROLLO AGROPECUARIO Y PRODUCCION ALIMENTARIA DEL TOLIMA': 'Secretaría de Desarrollo Agropecuario y Producción Alimentaria del Tolima',
    'SECRETARIA DE EDUCACION DEL TOLIMA': 'Secretaría de Educación del Tolima',
    'SECRETARIA DE PLANEACION, PROSPECTIVA Y TIC DEL TOLIMA': 'Secretaría de Planeación, Prospectiva y TIC del Tolima',
    'SECRETARIA DE SALUD DEL TOLIMA': 'Secretaría de Salud del Tolima',
    'CORPORACION AUTONOMA REGIONAL DEL TOLIMA - CORTOLIMA': 'Corporación Autónoma Regional del Tolima - CORTOLIMA',
    'EMPRESA GENERADORA DE ENERGIA DEL TOLIMA S.A. E.S.P. - EGETSA': 'Empresa Generadora de Energía del Tolima S.A. E.S.P. - EGETSA',
    'HOSPITAL MARIA INMACULADA DE RIOBLANCO': 'Hospital María Inmaculada de Rioblanco',
    'MUNICIPIO DE COYAIMA': 'Municipio de Coyaima',
    'MUNICIPIO DE EL GUAMO': 'Municipio de El Guamo',
    'MUNICIPIO DE FRESNO': 'Municipio de Fresno',
    'MUNICIPIO DE HONDA': 'Municipio de Honda',
    'MUNICIPIO DE MELGAR': 'Municipio de Melgar',
    'MUNICIPIO DE ORTEGA': 'Municipio de Ortega',
    'MUNICIPO DE PURIFICACION': 'Municipio de Purificación',
    'MUNICIPIO DE PURIFICACION': 'Municipio de Purificación',
    'MUNICIPIO DE RIOBLANCO': 'Municipio de Rioblanco',
    'MUNICIPIO DE SANTA ISABEL': 'Municipio de Santa Isabel',
    'MUNICIPIO DE VALLE DE SAN JUAN': 'Municipio de Valle de San Juan',
    'MUNICIPIO DE VILLAHERMOSA': 'Municipio de Villahermosa',
    'MUNICIPIO DEL LIBANO': 'Municipio del Líbano',
}


def norm_ejecutor(raw):
    k = na(raw).rstrip('.').strip()
    return EJECUTOR_MAP.get(k)


ESTADO_MAP = {
    'CERRADO': 'CERRADO',
    'TERMINADO': 'TERMINADO',
    'CONTRATADO EN EJECUCION': 'CONTRATADO EN EJECUCIÓN',
    'EN EJECUCION': 'CONTRATADO EN EJECUCIÓN',
    'SIN CONTRATAR': 'SIN CONTRATAR',
    'SIN CONTARTAR': 'SIN CONTRATAR',
    'EN PROCESO DE CONTRATACION': 'EN PROCESO DE CONTRATACIÓN',
}


def norm_estado(raw):
    k = na(raw)
    return ESTADO_MAP.get(k, k or 'SIN DEFINIR')


ENTIDAD_DESIGNO_MAP = {
    'GOBERNACION DEL TOLIMA': 'Gobernación del Tolima',
    'OCAD CENTRO SUR': 'OCAD Centro Sur',
    'OCAD PAZ': 'OCAD Paz',
    'MINISTERIO DE AMBIENTE Y DESARROLLO SOSTENIBLE': 'Ministerio de Ambiente y Desarrollo Sostenible',
}


def norm_entidad_designo(raw):
    k = na(raw)
    if not k:
        return 'No especificada'
    return ENTIDAD_DESIGNO_MAP.get(k, str(raw).strip())


def main():
    with open(CSV_PATH, encoding='utf-8-sig') as f:
        raw_rows = list(csv.reader(f))

    records = []
    problems = []
    for idx, r in enumerate(raw_rows[1:], start=2):
        if not r or na(r[0]) == 'TOTAL':
            continue
        muni, sp = parse_municipio(r[4])
        sec = norm_ejecutor(r[13])
        if not muni or not sec:
            problems.append((idx, r[4], r[13]))
            continue

        full_reg = parse_money(r[5])
        full_otras = parse_money(r[7])
        full_total = parse_money(r[8])
        assert abs((full_reg + full_otras) - full_total) < 0.05, (
            f"Fila {idx}: reg({full_reg}) + otras({full_otras}) != total({full_total})"
        )

        reg_muni = (full_reg / sp) if sp > 0 else 0.0
        otras_muni = (full_otras / sp) if sp > 0 else 0.0
        total_muni = (full_total / sp) if sp > 0 else 0.0

        records.append({
            'muni': muni,
            'sec': sec,
            'split': sp,
            'fullReg': full_reg,
            'fullOtras': full_otras,
            'fullTotal': full_total,
            'reg': reg_muni,
            'otras': otras_muni,
            'total': total_muni,
            'pid': str(r[3] or '').strip(),
            'pname': re.sub(r'\s+', ' ', str(r[2] or '')).strip(),
            'concepto': re.sub(r'\s+', ' ', str(r[0] or '')).strip().upper(),
            'anio': str(r[1] or '').strip(),
            'fuente': re.sub(r'\s+', ' ', str(r[6] or '')).strip(),
            'estado': norm_estado(r[9]),
            'acto': re.sub(r'\s+', ' ', str(r[10] or '')).strip(),
            'avanceFisico': parse_pct(r[11]),
            'avanceFinanciero': parse_pct(r[12]),
            'entidadDesigno': norm_entidad_designo(r[14]),
        })

    assert len(problems) == 0, f"Problemas de mapeo: {problems}"
    assert len(records) == 48, f"Se esperaban 48 filas SGR, encontradas {len(records)}"

    sum_reg = sum(q['fullReg'] for q in records)
    sum_otras = sum(q['fullOtras'] for q in records)
    sum_tot = sum(q['fullTotal'] for q in records)
    assert abs(sum_reg - 340850196727.63) < 0.05, f"Total Regalias descuadrado: {sum_reg}"
    assert abs(sum_otras - 29340710808.89) < 0.05, f"Total Otras descuadrado: {sum_otras}"
    assert abs(sum_tot - 370190907536.52) < 0.05, f"Total General descuadrado: {sum_tot}"

    inv_base = json.load(open(INV_2026_JSON, encoding='utf-8'))
    payload = {
        'ok': True,
        'corte': '31 de octubre de 2026',
        'periodo': '2024-2027',
        'data': records,
        'demo': inv_base.get('demo', {}),
        'demo_2027': inv_base.get('demo_2027', {}),
        'etnico': inv_base.get('etnico', {}),
        'etnico_2027': inv_base.get('etnico_2027', {}),
        'ipm_data': inv_base.get('ipm_data', {}),
    }

    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))

    print(f"Filas SGR procesadas: {len(records)} | Problemas: {len(problems)}")
    print(f"Total Regalías SGR:  ${sum_reg:,.2f}")
    print(f"Total Otras Fuentes: ${sum_otras:,.2f}")
    print(f"Total General SGR:   ${sum_tot:,.2f}")
    cats = collections.Counter()
    for q in records:
        cats['TOLIMA (No divisible)' if q['muni'] == 'TOLIMA' else ('MULTI-MPIO' if q['split'] > 1 else 'MUNICIPAL')] += 1
    print("Cobertura:", dict(cats))
    print("Escrito:", OUT_PATH)


if __name__ == '__main__':
    main()
