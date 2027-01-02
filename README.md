# Stemmo

Kleine Trainings-App fürs iPhone: 739 Übungen, davon 698 mit 3D-Ablauf, Startseite mit Wochenüberblick, eigene Workouts mit Supersätzen und Aufwärmsätzen, automatischer Aufwärmteil, Pausen-Timer, Kalender, Muskelübersicht, Körperwerte, Fortschritt und Sicherung. Läuft offline und ohne Konto.

- **Übungen:** stehen in `data/`, getrennt vom Code. `uebungen.json`: Grundübungen mit eigenem Text. `katalog.json`: die grosse Liste. `aufwaermen.json`: der Aufwärmteil. `original.json`: englische Originaltexte der Quelle.
- **3D-Abläufe:** `data/ablaeufe.json` ordnet einer Übung über ihre Kennung eine Bewegung zu. Übungen ohne Eintrag zeigen Text und Muskeln, ihr Vorschaubild ist die Figur mit dem Hauptmuskel (`muskel-….webp`).
- **3D-Ablauf ergänzen:** in der passenden Datei unter `werkzeuge/ablaeufe/` einen Eintrag schreiben, `node werkzeuge/ablaeufe.mjs` ausführen, auf `werkzeuge/pruefen.html` ansehen und ein Vorschaubild `data/vorschau/<Kennung>.webp` (160 × 160, durchsichtiger Hintergrund) ablegen. Die Liste für den Offline-Speicher (`data/vorschau.json`) schreibt das Werkzeug selbst. Das Format erklären `js/bewegung.js` und der Anfang von `werkzeuge/ablaeufe.mjs`.
- **3D-Abläufe messen:** `node werkzeuge/messen.mjs [Kennung …]` geht jede Bewegung durch und meldet Rucke, verdrehte Gelenke und Körperteile oder Gewichte, die ineinander stecken (`--teil=1/6` misst nur einen Teil). Zwischenhaltungen, damit Hände und Füsse einen freien Weg nehmen, stehen in `werkzeuge/ablaeufe/feinschliff.mjs`.
- **Geräte in 3D:** jedes einmal in `js/geraete.js`, in echten Massen.
- **Name und Symbol:** Die App heisst Stemmo. Das Symbol steht in `icons/symbol.svg`, die drei PNG daneben sind daraus gemacht. Speicher und Zwischenspeicher heissen weiter `trainings-app…`, sonst wären die Einträge auf dem Gerät weg.
- **Aussehen:** alle Farben für Hell und Dunkel stehen am Anfang von `css/style.css`. Die Oberfläche ist neutral, von Weiss bis Hellschwarz. Bunt sind nur die Muskeln (`js/muskeln.js`). Wie die Figur im Hellen und im Dunkeln wirkt, steht unter `AUSSEHEN` in `js/figur.js`. Dazu gehören die vier Standbilder `data/figur/ruhe-….webp`. Die App folgt der Einstellung des iPhones, ausser in den Einstellungen ist etwas anderes gewählt.
- **Auftakt:** Die Bewegung beim Öffnen steht in `css/style.css` unter «Auftakt», wann sie läuft in `js/auftakt.js`.
- **Seiten:** `js/start.js` ist die Startseite. `js/verlauf.js` und `js/analyse.js` bilden zusammen die Seite Verlauf.
- **Essen:** `js/essen.js` ist die Seite, `js/ernaehrung.js` rechnet, `js/scanner.js` liest Strichcodes. `data/naehrwerte.json` stammt aus der [Schweizer Nährwertdatenbank](https://naehrwertdaten.ch/de/downloads/) des BLV (mit Quellenangabe frei verwendbar) und entsteht mit `werkzeuge/naehrwerte.py`. Gescannte Produkte fragt die App bei [Open Food Facts](https://world.openfoodfacts.org) ab (ODbL). Dorthin geht nur die Nummer. Sonst schickt die App nichts ins Internet, ausser man schaltet die Online-Sicherung ein.
- **Barcode-Leser:** [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) 3.1.9 (MIT, siehe `lib/zxing-LICENSE.txt`), mit esbuild zu `lib/zxing.min.js` gebündelt.
- **Planen:** `js/termine.js` und `js/planen.js`. Geplante Trainings bleiben auf dem Gerät. Erst der Knopf «In Google Kalender eintragen» öffnet bei Google einen ausgefüllten Termin mit Name, Datum und Uhrzeit.
- **Beispiel:** `js/beispiel.js` erfindet zwei Monate Training. Es erscheint nur unter der Adresse mit `?beispiel`, wird nie gespeichert und nie gesendet. Die eigene App enthält keinen Hinweis darauf.
- **Online-Sicherung:** `js/online.js` lädt auf Wunsch nach jeder Änderung die Sicherung des Tages in einen eigenen privaten GitHub-Speicher `stemmo-sicherung`, `js/onlineblatt.js` ist der Abschnitt in den Einstellungen. Der Schlüssel liegt getrennt in `localStorage` und kommt nie in eine Sicherung.
- **Steigern:** `steigerung()` in `js/modell.js`. Waren letztes Mal alle Sätze bei der oberen Zahl, schlägt das Training das nächste Gewicht vor, das sich mit den eigenen Scheiben auflegen lässt.
- **Verpasst:** `verpasst()` und `holeNach()` in `js/termine.js`. Nachholen schiebt die folgenden Termine nur so weit wie nötig, die Reihenfolge bleibt.
- **Kontrolle:** `js/kontrolle.js` vergleicht alle zwei Wochen Gewicht, Bauchumfang und Kraft und rät zum Limit, `js/kontrollblatt.js` ist die Seite. Die Regeln gelten nur fürs Abnehmen und senken das Limit nie unter eine feste Grenze.
- **Sicherung:** `js/sicherung.js` legt eine Notiz mit Datum und Uhrzeit in Obsidian ab. Darin steckt ein Link wie der persönliche, mit allen Einträgen. Lange Notizen gehen über die Zwischenablage. Im Hintergrund kann eine Web-App auf dem iPhone nichts tun, darum erinnert die Startseite ab der gewählten Uhrzeit.
- **Persönlicher Link:** `js/uebernahme.js` liest Workouts und Termine aus einer Adresse mit `#/uebernehmen/…`. Der Teil hinter dem # bleibt auf dem Gerät. Solche Links gehören nie in dieses Projekt.
- **Nach jeder Änderung:** in `sw.js` die Zahl bei `VERSION` um 1 erhöhen. Sonst zeigt das iPhone die alte Fassung.
- **Trainingsdaten:** bleiben auf dem Gerät. Sie gehören nie in diesen Ordner.
- **Figur:** `data/figur/` entsteht aus `ecorche.glb` mit `werkzeuge/1_vereinfachen.mjs` und danach `werkzeuge/2_figur_bauen.py`. Die Farben der Muskelgruppen stehen in `js/muskeln.js`.
- **Aufbau der Daten:** steht in `js/modell.js`. Daten der ersten Fassung werden beim Start übernommen, das Original bleibt auf dem Gerät liegen.
- **Aufwärmen:** Übungen in `data/aufwaermen.json` (selbst verfasst, ungeprüft), Regeln für Auswahl und Dauer in `js/aufwaermen.js`.
- **Tests:** `node --test tests/`. `tests/bewegung.test.mjs` prüft bei jedem 3D-Ablauf Hände, Füsse und Boden.

Die 3D-Darstellung nutzt [Three.js](https://threejs.org) 0.188.0 (MIT-Lizenz, siehe `lib/three-LICENSE.txt`).

## Quelle der Übungen

Ein Teil der Übungen stammt aus [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, gemeinfrei), auf Deutsch neu geschrieben. Die Bilder dieser Quelle werden nicht verwendet, weil ihre Herkunft unklar ist. Die übrigen Übungen sind selbst verfasst. Alle Texte sind fachlich ungeprüft, bis du sie in der App abhakst.

## Lizenz der Figur

Die Dateien in `data/figur/` sind eine Bearbeitung von [Écorché](https://github.com/Charleeh/ecorche) und stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Écorché beruht auf:

- BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0 International (ältere Fassung: CC BY-SA 2.1 Japan)
- Z-Anatomy, the libre 3D atlas of anatomy, von Gauthier Kervyn, CC BY-SA 4.0

Geändert wurde: verdeckte Teile entfernt, Dreiecke verringert, Grösse angepasst, Muskelgruppen eingefärbt, Bauchmuskeln freigelegt und ein bewegliches Skelett ergänzt.
