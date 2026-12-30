# Training

Kleine Trainings-App fürs iPhone. Testversion mit einer Übung.

- **Übungen:** stehen in `data/uebungen.json`, getrennt vom Code. Die Testversion zeigt nur die erste. Vor weiteren Übungen braucht die App noch eine Auswahl.
- **Nach jeder Änderung:** in `sw.js` die Zahl bei `VERSION` um 1 erhöhen. Sonst zeigt das iPhone die alte Fassung.
- **Trainingsdaten:** bleiben auf dem Gerät. Sie gehören nie in diesen Ordner.
- **Tests:** `node --test tests/protokoll.test.mjs`

Die 3D-Darstellung nutzt [Three.js](https://threejs.org) 0.188.0 (MIT-Lizenz, siehe `lib/three-LICENSE.txt`).
