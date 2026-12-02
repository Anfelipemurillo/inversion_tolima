"""Convierte el CSV oficial de inversión 2026 en datos_2026.json (conserva demo e ipm_data).

Reglas territoriales en la columna MUNICIPIO:
- TOLIMA: Inversión departamental no municipalizada (gastos operativos, transversales, etc.).
  NO se divide en los municipios (split=0, rp=0, fullRp=valor). Solo aparece en la
  Visión Global del Tolima (inversión departamental), no en vistas municipales ni subregionales.
- TOLIMA 47 MUNICIPIOS: Cobertura departamental completa (split=47, rp=fullRp/47).
- TOLIMA 46 MUNICIPIOS / TOLIMA 46: Cobertura departamental excluyendo Ibagué
  (p.ej. Secretaría de Educación, split=46, rp=fullRp/46).
- Municipios individuales o listas multi-municipio: split=N, rp=fullRp/N.
"""
import collections
import json
import os
import re
import shutil
import unicodedata
import openpyxl

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)
XLSX = os.path.join(ROOT_DIR, 'datos', 'inversion', '2026 - Inversion por Municipios CONSOLIDADO 30 SEP V3.xlsx')
OUT = os.path.join(ROOT_DIR, 'inversion', 'datos_2026.json')
BACKUP_DIR = os.path.join(ROOT_DIR, 'backups')


def n(s):
    """Parsea montos numéricos o en formato texto US ($1,234,567.89) o colombiano ($1.234.567,89)."""
    if s is None or s == '':
        return 0.0
    if isinstance(s, (int, float)):
        return float(s)
    s = str(s).replace('$', '').replace('"', '').strip()
    if not s:
        return 0.0
    # Quitar espacios internos
    s = re.sub(r'\s+', '', s)
    if ',' in s and '.' in s:
        if s.rfind('.') > s.rfind(','):
            # Formato US: 1,234,567.89
            s = s.replace(',', '')
        else:
            # Formato CO: 1.234.567,89
            s = s.replace('.', '').replace(',', '.')
    elif ',' in s:
        # Si tiene múltiples comas o exactamente 3 dígitos después de la coma -> separador de miles
        parts = s.split(',')
        if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3):
            s = s.replace(',', '')
        else:
            s = s.replace(',', '.')
    try:
        return float(s)
    except ValueError:
        return 0.0


def na(s):
    return re.sub(
        r'\s+',
        ' ',
        ''.join(
            c for c in unicodedata.normalize('NFD', str(s or '').upper().strip())
            if unicodedata.category(c) != 'Mn'
        ),
    )


def load_xlsx_rows(path):
    """Lee la hoja 'Formato' del Excel oficial V3."""
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    ws = wb['Formato']
    raw_rows = list(ws.iter_rows(values_only=True))
    wb.close()

    header_idx = next(
        i for i, r in enumerate(raw_rows)
        if r and r[0] is not None and str(r[0]).strip().upper() == 'ITEM'
    )
    rows = []
    for r in raw_rows[header_idx + 1:]:
        if r and len(r) >= 28 and r[0] is not None and str(r[0]).strip().isdigit():
            rows.append(r)
    return rows


old = json.load(open(OUT, encoding='utf-8'))
d = old['data']

MUNICIPIOS_CANON = [
    "ALPUJARRA", "ALVARADO", "AMBALEMA", "ANZOÁTEGUI", "ARMERO GUAYABAL", "ATACO", "CAJAMARCA",
    "CARMEN DE APICALÁ", "CASABIANCA", "CHAPARRAL", "COELLO", "COYAIMA", "CUNDAY", "DOLORES",
    "ESPINAL", "FALAN", "FLANDES", "FRESNO", "GUAMO", "HERVEO", "HONDA", "IBAGUÉ", "ICONONZO",
    "LÉRIDA", "LÍBANO", "SAN SEBASTIÁN DE MARIQUITA", "MELGAR", "MURILLO", "NATAGAIMA", "ORTEGA",
    "PALOCABILDO", "PIEDRAS", "PLANADAS", "PRADO", "PURIFICACIÓN", "RIOBLANCO", "RONCESVALLES",
    "ROVIRA", "SALDAÑA", "SAN ANTONIO", "SAN LUIS", "SANTA ISABEL", "SUÁREZ", "VALLE DE SAN JUAN",
    "VENADILLO", "VILLAHERMOSA", "VILLARRICA",
]

canon = {na(m): m for m in MUNICIPIOS_CANON}
canon.update({
    'MARIQUITA': 'SAN SEBASTIÁN DE MARIQUITA',
    'SAN SEBASTIAN DE MARIQUITA': 'SAN SEBASTIÁN DE MARIQUITA',
    'EL ESPINAL': 'ESPINAL',
    'CAJAMARCA DE APICALA': 'CARMEN DE APICALÁ',
    'ARMERO': 'ARMERO GUAYABAL',
    'TOLIMA': 'TOLIMA',
    'TOLIMA 47 MUNICIPIOS': 'TOLIMA 47 MUNICIPIOS',
    'TOLIMA 47': 'TOLIMA 47 MUNICIPIOS',
    'TOLIMA 46 MUNICIPIOS': 'TOLIMA 46 MUNICIPIOS',
    'TOLIMA 46': 'TOLIMA 46 MUNICIPIOS',
})

S = {
    'EDUCACION': 'Secretaría de Educación',
    'SECRETARIA DE SALUD': 'Secretaría de Salud',
    'SECRETARIA DE CULTURA Y TURISMO': 'Secretaría de Cultura y Turismo',
    'INDEPORTES TOLIMA': 'Indeportes Tolima',
    'SECRETARIA DE AMBIENTE Y GESTION DEL RIESGO': 'Secretaría de Ambiente y Gestión del Riesgo',
    'SECRETARIA DE DESARROLLO ECONOMICO': 'Secretaría de Desarrollo Económico',
    'EDAT SA ESP': 'EDAT S.A. E.S.P.',
    'SECRETARIA DE DESARROLLO AGROPECUARIO Y PRODUCCION ALIMENTARIA': 'Secretaría de Desarrollo Agropecuario y Producción Alimentaria',
    'SECRETARIA DE INFRAESTRUCTURA Y HABITAT': 'Secretaría de Infraestructura y Hábitat',
    'SECRETARIA DE INCLUSION SOCIAL Y ENFOQUE DIFERENCIAL': 'Secretaría de Inclusión Social y Poblacional',
    'SECRETARIA DE INTERIOR': 'Secretaría del Interior',
    'SECRETARIA DE CONVIVENCIA CIUDADANA SEGURIDAD Y ORDEN PUBLICO': 'Secretaría de Convivencia Ciudadana, Seguridad y Orden Público',
    'SECRETARIA DE LA MUJER': 'Secretaría de la Mujer',
    'TRANSITO': 'Secretaría de Tránsito y Transporte',
    'SECRETARIA DE PLANEACION, PROSPECTIVA Y TIC': 'Secretaría de Planeación, Prospectiva y TIC',
    'SECRETARIA DE PLANEACION PROSPECTIVA Y TIC': 'Secretaría de Planeación, Prospectiva y TIC',
    'SECRETARIA ADMINISTRATIVA Y DE TALENTO HUMANO': 'Secretaría Administrativa y de Talento Humano',
    'SECRETARIA DE HACIENDA': 'Secretaría de Hacienda',
}


def est(s):
    s = na(s)
    if s in ('EN EJECUCION', 'EJUCUCION'):
        return 'EN EJECUCION'
    if s in ('EJECUTADO', 'SUSPENDIDO'):
        return s
    return 'SIN DEFINIR'


def parse_municipio(raw_muni):
    """Devuelve (muni_canon, split) para valores simples, especiales TOLIMA* o multi-municipio."""
    m = na(raw_muni)
    if not m:
        return 'INVERSIÓN EXTRADEPARTAMENTAL', 0
    if m in canon:
        val = canon[m]
        if val == 'TOLIMA':
            return 'TOLIMA', 0
        if val == 'TOLIMA 47 MUNICIPIOS':
            return 'TOLIMA 47 MUNICIPIOS', 47
        if val == 'TOLIMA 46 MUNICIPIOS':
            return 'TOLIMA 46 MUNICIPIOS', 46
        return val, 1

    # Intentar parsear listas multi-municipio (separadas por ',', '.', '-', ' Y ')
    cleaned = re.sub(r'^TOLIMA\s*\((.*)\)$', r'\1', m).strip()
    parts = [p.strip() for p in re.split(r'[,.\-]|\bY\b', cleaned) if p.strip()]
    resolved = []
    for p in parts:
        c = canon.get(p)
        if not c or c in ('TOLIMA', 'TOLIMA 47 MUNICIPIOS', 'TOLIMA 46 MUNICIPIOS'):
            return None, 0
        if c not in resolved:
            resolved.append(c)
    if resolved:
        return ', '.join(resolved), len(resolved)
    return None, 0


rows = load_xlsx_rows(XLSX)
new, problems = [], []
dedup_c23_count = 0
dedup_c23_sum = 0.0
skipped_sgr_count = 0
skipped_sgr_sum = 0.0
for x in rows:
    muni, sp = parse_municipio(x[2])
    sec = S.get(na(x[27]))
    if not muni or not sec:
        problems.append((x[0], x[2], x[27]))
        continue
    full = n(x[14])
    c23 = n(x[23])
    c24 = n(x[24])
    c25 = n(x[25])
    # Si Col 14 (RP 2026) y Col 23 (RP vig. anterior) traen exactamente el mismo valor,
    # se prioriza el RP oficial de origen y se evita duplicar en Otras Inversiones.
    if full > 0 and abs(c23 - full) < 0.01:
        dedup_c23_count += 1
        dedup_c23_sum += c23
        c23 = 0.0
    full_op = c23 + c24 + c25
    f = [n(x[i]) for i in range(15, 20)]
    if f[1] > 0:
        other_f = f[0] + f[2] + f[3] + f[4]
        skipped_sgr_sum += f[1]
        if other_f <= 0 and full_op <= 0:
            skipped_sgr_count += 1
            continue
        full = max(0.0, full - f[1])
        f[1] = 0.0
    rp_muni = (full / sp) if sp > 0 else 0.0
    op_muni = (full_op / sp) if sp > 0 else 0.0
    new.append(dict(
        muni=muni,
        sec=sec,
        rp=rp_muni,
        op=op_muni,
        fullRp=full,
        fullOp=full_op,
        pid=str(x[7] or '').strip(),
        pname=str(x[8] or '').strip(),
        bien=str(x[21] or '').strip(),
        split=sp,
        estado=est(x[22]),
        propios=f[0],
        sgr=f[1],
        sgp=f[2],
        credito=f[3],
        cofin=f[4],
    ))

print('filas XLSX', len(rows), '| nuevas', len(new), '| problemas', problems)
print(f'deduplicadas Col23==RP: {dedup_c23_count} filas (${dedup_c23_sum:,.2f})')
print(f'excluidas SGR: {skipped_sgr_count} filas puras SGR | SGR retirado=${skipped_sgr_sum:,.2f}')

# Resumen por categoría territorial
cats = collections.Counter()
cat_totals = collections.defaultdict(float)
cat_op_totals = collections.defaultdict(float)
for q in new:
    if q['muni'] in ('TOLIMA', 'TOLIMA 47 MUNICIPIOS', 'TOLIMA 46 MUNICIPIOS', 'INVERSIÓN EXTRADEPARTAMENTAL'):
        k = q['muni']
    elif q['split'] > 1:
        k = 'MULTI-MUNICIPIO'
    else:
        k = 'MUNICIPIO INDIVIDUAL'
    cats[k] += 1
    cat_totals[k] += q['fullRp']
    cat_op_totals[k] += q['fullOp']

print('\n--- Resumen por cobertura territorial ---')
for k in sorted(cats):
    print(f"  {k:28s}: {cats[k]:4d} filas | RP=${cat_totals[k]:18,.2f} | Otras=${cat_op_totals[k]:18,.2f}")


def tot(L):
    t = collections.defaultdict(float)
    for q in L:
        t[q['sec']] += q['fullRp']
    return t


a, b = tot(d), tot(new)
print('\n--- Cambios RP por secretaría (> $10) ---')
for k in sorted(set(a) | set(b)):
    if abs(b.get(k, 0) - a.get(k, 0)) > 10:
        print(f"  {k}: {a.get(k, 0):,.2f} -> {b.get(k, 0):,.2f}")
total_op_new = sum(q['fullOp'] for q in new)
print('\nfilas JSON', len(d), '->', len(new), '| RP total', f"{sum(a.values()):,.2f} -> {sum(b.values()):,.2f}", '| Otras Inv.', f"{total_op_new:,.2f}", '| Gran Total', f"{sum(b.values()) + total_op_new:,.2f}")

os.makedirs(BACKUP_DIR, exist_ok=True)
shutil.copy(OUT, os.path.join(BACKUP_DIR, 'datos_2026.json.bak'))
old['data'] = new
json.dump(old, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('escrito', OUT)
