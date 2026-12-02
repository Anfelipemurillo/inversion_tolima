"""Actualiza pobreza/datos_2026-1.json (IPM Corte Enero 2026) a partir de:
datos/IPM/MONITOR IPM - ENERO 2026 (1).xlsx (hoja DATOS_IPM).

Conserva intactos los bloques demográficos DANE (demo, demo_2027),
étnico-raciales (etnico, etnico_2027), geo y scriptUrl.
"""
import json
import os
import shutil
import unicodedata
import openpyxl

SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPTS_DIR)
XLSX_PATH = os.path.join(ROOT_DIR, 'datos', 'IPM', 'MONITOR IPM - ENERO 2026 (1).xlsx')
JSON_PATH = os.path.join(ROOT_DIR, 'pobreza', 'datos_2026-1.json')
BACKUP_DIR = os.path.join(ROOT_DIR, 'backups')
FUENTE_TEXT = 'Fuente: Sisben IV Gobernación enero-2026'


def norm(s):
    return ''.join(
        c for c in unicodedata.normalize('NFD', str(s or '').upper().strip())
        if unicodedata.category(c) != 'Mn'
    )


def format_pct_cell(val, muni_norm, col_idx, old_val):
    if isinstance(val, (int, float)):
        # Salvaguarda: en el Excel la celda O2 (TOLIMA, Inasistencia Escolar 6-16)
        # está como 0.43 con formato 0.00% (43,00%), error de un decimal frente a 4,3%.
        if muni_norm == 'TOLIMA' and col_idx == 14 and abs(float(val) - 0.43) < 1e-9:
            print(
                f"[AVISO] Celda O2 (TOLIMA / INASISTENCIA ESCOLAR) viene como {val} (43,00%) "
                f"en el Excel; se conserva '{old_val}' (4,3%) para evitar error de escala 10x."
            )
            return str(old_val)
        pct = float(val) * 100.0
        txt = f"{pct:.2f}".rstrip('0').rstrip('.')
        return txt.replace('.', ',')

    s = str(val or '').strip().replace('%', '').replace(',', '.')
    if not s:
        return ''
    # Quitar '.0' cuando es entero exacto (ej. '10.0%' -> '10')
    if '.' in s:
        num_str = s.rstrip('0').rstrip('.')
    else:
        num_str = s
    return num_str.replace('.', ',')


def main():
    with open(JSON_PATH, encoding='utf-8') as f:
        payload = json.load(f)

    old_data = payload['data']
    canonical_header = list(old_data[0])
    old_by_muni = {norm(r[0]): r for r in old_data[1:]}

    wb = openpyxl.load_workbook(XLSX_PATH, data_only=True)
    ws = wb['DATOS_IPM']

    muni_rows = []
    tolima_row = None

    for r_idx in range(2, ws.max_row + 1):
        raw_muni = ws.cell(r_idx, 1).value
        if raw_muni is None or str(raw_muni).strip() == '':
            continue
        muni_name = str(raw_muni).strip()
        m_norm = norm(muni_name)
        old_row = old_by_muni.get(m_norm, [''] * len(canonical_header))

        hab_val = ws.cell(r_idx, 2).value
        hab_str = str(int(round(float(hab_val)))) if hab_val is not None else ''

        row_out = [muni_name, hab_str]
        for c_idx in range(2, 22):
            cell_val = ws.cell(r_idx, c_idx + 1).value
            old_cell = old_row[c_idx] if c_idx < len(old_row) else ''
            row_out.append(format_pct_cell(cell_val, m_norm, c_idx, old_cell))

        row_out.append(FUENTE_TEXT)

        if m_norm == 'TOLIMA':
            tolima_row = row_out
        else:
            muni_rows.append(row_out)

    muni_rows.sort(key=lambda r: norm(r[0]))
    if tolima_row is None:
        raise RuntimeError("No se encontró la fila TOLIMA en la hoja DATOS_IPM.")

    new_data = [canonical_header] + muni_rows + [tolima_row]

    # Contar diferencias respecto a la versión anterior
    changed_munis = []
    for row in new_data[1:]:
        m_norm = norm(row[0])
        old_r = old_by_muni.get(m_norm)
        if not old_r:
            changed_munis.append(row[0])
            continue
        diffs = sum(1 for i in range(1, 22) if str(row[i]) != str(old_r[i]))
        if diffs > 0:
            changed_munis.append(f"{row[0]} ({diffs} campos)")

    os.makedirs(BACKUP_DIR, exist_ok=True)
    shutil.copy(JSON_PATH, os.path.join(BACKUP_DIR, 'datos_2026-1.json.bak'))

    payload['data'] = new_data
    with open(JSON_PATH, 'w', encoding='utf-8') as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))

    print(f"Actualizado {os.path.relpath(JSON_PATH, ROOT_DIR)}: {len(new_data)} filas ({len(muni_rows)} municipios + TOLIMA).")
    print(f"Entidades con cambios ({len(changed_munis)}): {', '.join(changed_munis)}")


if __name__ == '__main__':
    main()
