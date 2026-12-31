"""Macht aus der Schweizer Nährwertdatenbank die Datei data/naehrwerte.json.

Aufruf: python werkzeuge/naehrwerte.py Schweizer_Nahrwertdatenbank.xlsx
Quelle: https://naehrwertdaten.ch/de/downloads/ (Bundesamt für Lebensmittelsicherheit und Veterinärwesen BLV).
Die Daten dürfen mit Quellenangabe verwendet werden. Braucht openpyxl.
Jede Zeile: [Kennung, Name, andere Namen, kcal, Eiweiss, Kohlenhydrate, Fett], alle Werte pro 100 g.
"""
import json
import sys

import openpyxl

SPALTEN = {'kcal': 'Energie, Kilokalorien (kcal)', 'eiweiss': 'Protein (g)', 'kh': 'Kohlenhydrate, verfügbar (g)', 'fett': 'Fett, total (g)'}


def zahl(wert):
    """«Sp.» heisst Spuren, «<0.5» weniger als ein halbes Gramm. Beides zählt als 0. Fehlt ein Wert, gibt es None."""
    if isinstance(wert, (int, float)):
        return round(wert, 1)
    text = str(wert or '').strip()
    if text == 'Sp.' or text.startswith('<'):
        return 0
    try:
        return round(float(text), 1)
    except ValueError:
        return None


def lies(blatt):
    zeilen = list(blatt.iter_rows(values_only=True))
    kopf = next(i for i, z in enumerate(zeilen) if z and z[0] == 'ID')
    name, synonyme = zeilen[kopf].index('Name'), zeilen[kopf].index('Synonyme')
    stellen = [zeilen[kopf].index(s) for s in SPALTEN.values()]
    for z in zeilen[kopf + 1:]:
        if not z[0]:
            continue
        werte = [zahl(z[i]) for i in stellen]
        if None in werte:
            print('ausgelassen, Wert fehlt:', z[name])
            continue
        yield [f'ch-{z[0]}', str(z[name]).strip(), str(z[synonyme] or '').strip(), *(int(w) if w == int(w) else w for w in werte)]


mappe = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
daten = {'quelle': 'Schweizer Nährwertdatenbank, Version 7.1, BLV', 'pro': '100 g', 'lebensmittel': sorted((z for b in mappe.worksheets[:2] for z in lies(b)), key=lambda z: z[1].lower())}
with open('data/naehrwerte.json', 'w', encoding='utf8') as datei:
    datei.write(json.dumps(daten, ensure_ascii=False, separators=(',', ':')).replace('],["ch', '],\n["ch') + '\n')
print(len(daten['lebensmittel']), 'Lebensmittel')
