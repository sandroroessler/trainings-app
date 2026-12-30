# Training

Kleine Trainings-App fürs iPhone: 26 Übungen mit 3D-Figur, eigene Workouts mit Supersätzen und Aufwärmsätzen, automatischer Aufwärmteil, Pausen-Timer, Zusammenfassung, Fortschritt und Sicherung. Läuft offline und ohne Konto.

- **Übungen:** stehen in `data/uebungen.json`, getrennt vom Code. Jede Übung hat Technik, Muskeln, Eingabeart (`messung`: `gewicht`, `koerper` oder `zeit`) und Bewegung (`start` und `phasen`). Das Format der Haltungen erklärt `js/bewegung.js`. Am Ende stehen die Vorschläge für Workouts.
- **Neue Übung:** in `data/uebungen.json` ergänzen, unter `werkzeuge/pruefen.html` ansehen, ein Vorschaubild `data/vorschau/<id>.webp` (160 × 160) ablegen und dieses in die Liste in `sw.js` eintragen.
- **Nach jeder Änderung:** in `sw.js` die Zahl bei `VERSION` um 1 erhöhen. Sonst zeigt das iPhone die alte Fassung.
- **Trainingsdaten:** bleiben auf dem Gerät. Sie gehören nie in diesen Ordner.
- **Figur:** `data/figur/` entsteht aus `ecorche.glb` mit `werkzeuge/1_vereinfachen.mjs` und danach `werkzeuge/2_figur_bauen.py`. Die Farben der Muskelgruppen stehen in `js/muskeln.js`.
- **Aufbau der Daten:** steht in `js/modell.js`. Daten der ersten Fassung werden beim Start übernommen, das Original bleibt auf dem Gerät liegen.
- **Aufwärmen:** Übungen in `data/aufwaermen.json` (selbst verfasst, ungeprüft), Regeln für Auswahl und Dauer in `js/aufwaermen.js`.
- **Tests:** `node --test tests/protokoll.test.mjs`

Die 3D-Darstellung nutzt [Three.js](https://threejs.org) 0.188.0 (MIT-Lizenz, siehe `lib/three-LICENSE.txt`).

## Lizenz der Figur

Die Dateien in `data/figur/` sind eine Bearbeitung von [Écorché](https://github.com/Charleeh/ecorche) und stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Écorché beruht auf:

- BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International (ältere Fassung: CC BY-SA 2.1 Japan)
- Z-Anatomy, the libre 3D atlas of anatomy, von Gauthier Kervyn, CC BY-SA 4.0

Geändert wurde: verdeckte Teile entfernt, Dreiecke verringert, Grösse angepasst, Muskelgruppen eingefärbt, Bauchmuskeln freigelegt und ein bewegliches Skelett ergänzt.
