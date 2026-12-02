"""Actualiza proyecciones DANE (demográficas 2026/2027 y étnico-raciales 2026/2027)
en los archivos JSON de Inversión y Pobreza a partir de los CSV oficiales del DANE.

Fuentes:
- PPED-AreaSexoEdadMun-2018-2042_VP.csv (proyección 2026 y 2027 por área, sexo y edad)
- anex-DCD-Proypoblacion-PerteneniaEtnicoRacialmun.csv (proyección étnico-racial 2026 y 2027)
"""
import csv
import json
import os
import unicodedata

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)

PPED_CSV = os.path.join(ROOT_DIR, 'datos', 'dane', 'PPED-AreaSexoEdadMun-2018-2042_VP.csv')
ETNICO_CSV = os.path.join(ROOT_DIR, 'datos', 'dane', 'anex-DCD-Proypoblacion-PerteneniaEtnicoRacialmun.csv')

INV_JSONS = [
    os.path.join(ROOT_DIR, 'inversion', 'datos_2025.json'),
    os.path.join(ROOT_DIR, 'inversion', 'datos_2026.json'),
    os.path.join(ROOT_DIR, 'sgr', 'datos_sgr.json'),
]
POB_JSONS = [
    os.path.join(ROOT_DIR, 'pobreza', 'datos_2026-1.json'),
    os.path.join(ROOT_DIR, 'pobreza', 'datos_2026-2.json'),
]


def norm(s):
    return ''.join(
        c for c in unicodedata.normalize('NFD', str(s or '').upper().strip())
        if unicodedata.category(c) != 'Mn'
    )


def pnum(s):
    s = str(s or '').replace(',', '').replace('"', '').strip()
    if not s:
        return 0
    return int(s) if s.isdigit() else float(s)


def fmt_int_co(n):
    return f"{int(round(n)):,}".replace(',', '.')


def fmt_pct_co(ratio):
    return f"{ratio * 100:.1f}%".replace('.', ',')


# Mapeo canónico por código DANE municipal (DPMP = 73xxx) -> (nombre_inversion_sin_tilde, nombre_pobreza_con_tilde)
DANE_CANON_BY_CODE = {
    '73001': ('IBAGUE', 'IBAGUÉ'),
    '73024': ('ALPUJARRA', 'ALPUJARRA'),
    '73026': ('ALVARADO', 'ALVARADO'),
    '73030': ('AMBALEMA', 'AMBALEMA'),
    '73043': ('ANZOATEGUI', 'ANZOÁTEGUI'),
    '73055': ('ARMERO GUAYABAL', 'ARMERO GUAYABAL'),
    '73067': ('ATACO', 'ATACO'),
    '73124': ('CAJAMARCA', 'CAJAMARCA'),
    '73148': ('CARMEN DE APICALA', 'CARMEN DE APICALÁ'),
    '73152': ('CASABIANCA', 'CASABIANCA'),
    '73168': ('CHAPARRAL', 'CHAPARRAL'),
    '73200': ('COELLO', 'COELLO'),
    '73217': ('COYAIMA', 'COYAIMA'),
    '73226': ('CUNDAY', 'CUNDAY'),
    '73236': ('DOLORES', 'DOLORES'),
    '73268': ('ESPINAL', 'ESPINAL'),
    '73270': ('FALAN', 'FALAN'),
    '73275': ('FLANDES', 'FLANDES'),
    '73283': ('FRESNO', 'FRESNO'),
    '73319': ('GUAMO', 'GUAMO'),
    '73347': ('HERVEO', 'HERVEO'),
    '73349': ('HONDA', 'HONDA'),
    '73352': ('ICONONZO', 'ICONONZO'),
    '73408': ('LERIDA', 'LÉRIDA'),
    '73411': ('LIBANO', 'LÍBANO'),
    '73443': ('SAN SEBASTIAN DE MARIQUITA', 'SAN SEBASTIÁN DE MARIQUITA'),
    '73449': ('MELGAR', 'MELGAR'),
    '73461': ('MURILLO', 'MURILLO'),
    '73483': ('NATAGAIMA', 'NATAGAIMA'),
    '73504': ('ORTEGA', 'ORTEGA'),
    '73520': ('PALOCABILDO', 'PALOCABILDO'),
    '73547': ('PIEDRAS', 'PIEDRAS'),
    '73555': ('PLANADAS', 'PLANADAS'),
    '73563': ('PRADO', 'PRADO'),
    '73585': ('PURIFICACION', 'PURIFICACIÓN'),
    '73616': ('RIOBLANCO', 'RIOBLANCO'),
    '73622': ('RONCESVALLES', 'RONCESVALLES'),
    '73624': ('ROVIRA', 'ROVIRA'),
    '73671': ('SALDANA', 'SALDAÑA'),
    '73675': ('SAN ANTONIO', 'SAN ANTONIO'),
    '73678': ('SAN LUIS', 'SAN LUIS'),
    '73686': ('SANTA ISABEL', 'SANTA ISABEL'),
    '73770': ('SUAREZ', 'SUÁREZ'),
    '73854': ('VALLE DE SAN JUAN', 'VALLE DE SAN JUAN'),
    '73861': ('VENADILLO', 'VENADILLO'),
    '73870': ('VILLAHERMOSA', 'VILLAHERMOSA'),
    '73873': ('VILLARRICA', 'VILLARRICA'),
}


def load_pped_by_year():
    with open(PPED_CSV, encoding='utf-8-sig') as f:
        rows = list(csv.reader(f))
    hdr = rows[2]
    start_tot = next(i for i, h in enumerate(hdr) if i > 8 and ('Total_0' in h or 'Total 0' in h))
    tot_indices = [i for i in range(start_tot, len(hdr)) if hdr[i].startswith('Total')]
    assert len(tot_indices) == 101, f"Se esperaban 101 edades (0..100+), encontradas {len(tot_indices)}"

    by_year = {'2026': {}, '2027': {}}
    for row in rows[3:]:
        if len(row) < 10:
            continue
        code = str(row[2] or '').strip()
        yr = str(row[4] or '').strip()
        area = str(row[5] or '').strip()
        if yr not in by_year or code not in DANE_CANON_BY_CODE:
            continue
        entry = by_year[yr].setdefault(code, {})
        if area == 'Cabecera Municipal':
            entry['urbana'] = pnum(row[6])
        elif 'Rural' in area:
            entry['rural'] = pnum(row[6])
        elif area == 'Total':
            tot = pnum(row[6])
            hom = pnum(row[7])
            muj = pnum(row[8])
            ages = [pnum(row[i]) for i in tot_indices]
            assert sum(ages) == tot, f"Suma edades != total en {code} {yr}: {sum(ages)} vs {tot}"
            entry.update({
                'total': tot,
                'hombres': hom,
                'mujeres': muj,
                'nna': sum(ages[0:18]) / tot if tot else 0.0,
                'jovenes': sum(ages[18:29]) / tot if tot else 0.0,
                'adultos': sum(ages[29:60]) / tot if tot else 0.0,
                'amayor': sum(ages[60:]) / tot if tot else 0.0,
            })

    for yr, mp in by_year.items():
        assert len(mp) == 47, f"PPED {yr}: se esperaban 47 municipios, encontrados {len(mp)}"
    return by_year


def load_etnico_by_year():
    with open(ETNICO_CSV, encoding='utf-8-sig') as f:
        rows = list(csv.reader(f))

    by_year = {'2026': {}, '2027': {}}
    for row in rows[1:]:
        if len(row) < 13:
            continue
        code = str(row[2] or '').strip()
        yr = str(row[4] or '').strip()
        area = str(row[5] or '').strip()
        if yr not in by_year or code not in DANE_CANON_BY_CODE or area != 'Total':
            continue
        tot = int(pnum(row[6]))
        ind = int(pnum(row[7]))
        rrom = int(pnum(row[8]))
        rai = int(pnum(row[9]))
        pal = int(pnum(row[10]))
        afro = int(pnum(row[11]))
        nin = int(pnum(row[12]))
        assert ind + rrom + rai + pal + afro + nin == tot, f"Suma étnica != total en {code} {yr}"
        by_year[yr][code] = {
            'total': tot,
            'indigena': ind,
            'rrom': rrom,
            'raizal': rai,
            'palenquero': pal,
            'afro': afro,
            'ninguno': nin,
        }

    for yr, mp in by_year.items():
        assert len(mp) == 47, f"Étnico {yr}: se esperaban 47 municipios, encontrados {len(mp)}"
    return by_year


def build_inv_demo_dict(pped_map):
    ordered = sorted(DANE_CANON_BY_CODE.items(), key=lambda kv: kv[1][0])
    out = {}
    for code, (inv_name, _) in ordered:
        d = pped_map[code]
        out[inv_name] = {
            'total': d['total'],
            'urbana': d['urbana'],
            'rural': d['rural'],
            'hombres': d['hombres'],
            'mujeres': d['mujeres'],
            'nna': d['nna'],
            'jovenes': d['jovenes'],
            'adultos': d['adultos'],
            'amayor': d['amayor'],
        }
    return out


def build_pob_demo_table(pped_map):
    header = [
        'MUNICIPIO', 'POB. TOTAL', 'URBANA', 'RURAL', 'HOMBRES', 'MUJERES',
        '% NIÑOS, NIÑAS Y ADOLESCENTES (0-17)', '% JÓVENES (18-28)',
        '% ADULTOS (29-59)', '% ADULTO MAYOR (60+)'
    ]
    rows = [header]
    ordered = sorted(DANE_CANON_BY_CODE.items(), key=lambda kv: kv[1][0])
    for code, (_, pob_name) in ordered:
        d = pped_map[code]
        rows.append([
            pob_name,
            fmt_int_co(d['total']),
            fmt_int_co(d['urbana']),
            fmt_int_co(d['rural']),
            fmt_int_co(d['hombres']),
            fmt_int_co(d['mujeres']),
            fmt_pct_co(d['nna']),
            fmt_pct_co(d['jovenes']),
            fmt_pct_co(d['adultos']),
            fmt_pct_co(d['amayor']),
        ])
    return rows


def build_etnico_dict(et_map):
    ordered = sorted(DANE_CANON_BY_CODE.items(), key=lambda kv: kv[1][0])
    out = {}
    tolima_sum = {'total': 0, 'indigena': 0, 'rrom': 0, 'raizal': 0, 'palenquero': 0, 'afro': 0, 'ninguno': 0}
    for code, (inv_name, _) in ordered:
        e = et_map[code]
        out[inv_name] = dict(e)
        for k in tolima_sum:
            tolima_sum[k] += e[k]
    out['TOLIMA'] = tolima_sum
    return out


def main():
    pped_by_year = load_pped_by_year()
    etnico_by_year = load_etnico_by_year()

    inv_demo_2026 = build_inv_demo_dict(pped_by_year['2026'])
    inv_demo_2027 = build_inv_demo_dict(pped_by_year['2027'])
    pob_demo_2026 = build_pob_demo_table(pped_by_year['2026'])
    pob_demo_2027 = build_pob_demo_table(pped_by_year['2027'])
    etnico_2026 = build_etnico_dict(etnico_by_year['2026'])
    etnico_2027 = build_etnico_dict(etnico_by_year['2027'])

    for path in INV_JSONS:
        data = json.load(open(path, encoding='utf-8'))
        data['demo'] = inv_demo_2026
        data['demo_2027'] = inv_demo_2027
        data['etnico'] = etnico_2026
        data['etnico_2027'] = etnico_2027
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f"Actualizado {os.path.relpath(path, ROOT_DIR)}: demo={len(inv_demo_2026)}, demo_2027={len(inv_demo_2027)}, etnico={len(etnico_2026)}")

    for path in POB_JSONS:
        data = json.load(open(path, encoding='utf-8'))
        data['demo'] = pob_demo_2026
        data['demo_2027'] = pob_demo_2027
        data['etnico'] = etnico_2026
        data['etnico_2027'] = etnico_2027
        json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f"Actualizado {os.path.relpath(path, ROOT_DIR)}: demo={len(pob_demo_2026)-1} mpios, demo_2027={len(pob_demo_2027)-1} mpios, etnico={len(etnico_2026)}")

    print("\nArmero Guayabal 2026 demo:", inv_demo_2026['ARMERO GUAYABAL'])
    print("Armero Guayabal 2027 demo:", inv_demo_2027['ARMERO GUAYABAL'])
    print("Armero Guayabal 2026 etnico:", etnico_2026['ARMERO GUAYABAL'])
    print("Tolima 2026 etnico:", etnico_2026['TOLIMA'])
    print("Tolima 2027 etnico:", etnico_2027['TOLIMA'])


if __name__ == '__main__':
    main()
