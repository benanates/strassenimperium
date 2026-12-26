# Straßenimperium – eigene Spiel-App (PWA, 3D)

Fiktives Straßen-Handelsspiel als installierbare Web-App mit echter
Third-Person-3D-Nachtstadt (Three.js, lokal gebündelt – keine externen
CDNs). Läuft nach dem ersten Laden auch offline, der Spielstand wird
lokal auf dem Handy gespeichert (localStorage).

Design: raue Berliner Nachtstraße – Schwarz, Creme und Signalgelb,
warmes Natriumlicht, fette Condensed-Schrift, Menüs wie Preistafeln.
Einfach gehalten: fünf klare Bereiche (Spielen, Kurse, Einkaufen,
Rucksack, Mehr) und ein Verkauf in drei Schritten.

## Preise (realistisch, €/g)

Straßenkurse schwanken nur moderat um diese Basiswerte. Lieferanten
sind günstiger als der Straßenverkauf, ab 25 g gibt es Mengenrabatt.

| Ware | Basis-Straßenkurs |
|---|---|
| Hash | 8 €/g |
| Grün | 9 €/g |
| Kush | 11 €/g |
| Amnesia Haze | 12 €/g |
| Speed | 15 €/g |
| Cali | 25 €/g |
| Static | 32 €/g |
| Fresh Frozen | 38 €/g |
| MDMA | 45 €/g |
| Rosin | 55 €/g |
| Kokain | 85 €/g |

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Spielseite |
| `style.css` | Design (Schwarz/Creme/Signalgelb, Handy-optimiert) |
| `app.js` | 3D-Stadt, Personen, Autos, Spiellogik, Markt, Lieferanten |
| `three.module.min.js` | Three.js 0.160.0 (MIT-Lizenz, siehe unten) |
| `manifest.webmanifest` | App-Name, Icon, Vollbild-Modus |
| `sw.js` | Service Worker für Offline-Betrieb |
| `icon-192.png`, `icon-512.png` | App-Icons |
| `apple-touch-icon.png` | Icon für den iPhone-Homescreen |

## Auf GitHub Pages veröffentlichen / aktualisieren

1. Alle Dateien aus diesem Ordner ins Repository hochladen
   („Add file“ → „Upload files“), direkt in den Root des Repos.
   Bei Updates die geänderten Dateien ersetzen – wichtig sind
   `index.html`, `style.css`, `app.js`, `three.module.min.js`,
   `sw.js`, `manifest.webmanifest` und diese README.
2. Im Repository auf **Settings → Pages**: Source
   **Deploy from a branch**, Branch `main`, Ordner `/ (root)`, **Save**.
3. Nach ca. 1 Minute ist das Spiel erreichbar unter:
   `https://<dein-github-name>.github.io/strassenimperium/`
4. Falls auf dem Handy noch die alte Version erscheint: Seite einmal
   neu laden – der Service Worker holt die neue Version (Cache v2).

## Auf dem iPhone installieren (eigene App auf dem Homescreen)

1. Den GitHub-Pages-Link in **Safari** öffnen.
2. Unten auf das **Teilen-Symbol** tippen.
3. **„Zum Home-Bildschirm“** auswählen und **„Hinzufügen“** tippen.
4. Das Spiel startet im Vollbild mit eigenem Icon und läuft offline.
   Querformat fühlt sich am meisten wie ein echtes Spiel an.

## Spielen

- **1 · Einkaufen:** Unten auf „Einkaufen“. Neue Lieferanten schalten
  sich über deinen Ruf frei (Static Room, Blanco, Großhändler).
- **2 · Verkaufen:** Joystick links zum Laufen, rechts wischen für die
  Kamera, SPRINT zum Rennen (Desktop: WASD + Maus ziehen, Shift).
  An eine Person mit Namensschild ranlaufen, **ANSPRECHEN** tippen
  (Desktop: Taste `E`), dann Ware und Menge wählen.
- **3 · Cash machen:** Kurse in €/g beobachten, günstig einkaufen,
  teuer verkaufen. Static und Fresh Frozen sind Premium – Kenner
  zahlen am meisten.
- **Heat:** Sterne oben links zeigen die Polizei-Aufmerksamkeit.
  Bei hoher Heat fährt die Polizei vorbei und kann dich kontrollieren.
  Schlafen (unter „Mehr“) senkt die Heat und bringt neue Kurse.
- **Mehr:** Schlafen, Kredithai, Upgrades (Rucksack, Lookout, Läufer,
  Auto), Grafik Hoch/Flüssig und Logbuch.

Der Spielstand wird automatisch auf dem Gerät gespeichert. Zum Neustart
auf dem Startbildschirm „Spielstand löschen“ tippen.

## Lokal testen

```bash
cd strassenimperium-app
python3 -m http.server 8000
# dann http://localhost:8000 im Browser öffnen
```

## Lizenz-Hinweis

`three.module.min.js` ist Three.js 0.160.0, Copyright 2010–2023
Three.js Authors, MIT-Lizenz (https://threejs.org). Die Datei wird
unverändert lokal mit ausgeliefert, damit die App offline läuft.

Alle Personen, Preise und Orte sind erfunden. Reines fiktives Spiel.
