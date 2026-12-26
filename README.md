# Straßenimperium – eigene Spiel-App (PWA)

Fiktives Straßen-Handelsspiel als installierbare Web-App. Läuft komplett ohne
externe Server oder CDNs, speichert den Spielstand lokal auf dem Handy
(localStorage) und funktioniert nach dem ersten Laden auch offline.

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | Spielseite |
| `style.css` | Design (Handy-optimiert, kein horizontales Scrollen) |
| `app.js` | Komplette Spiellogik (Canvas-Stadt, NPCs, Markt, Lieferanten) |
| `manifest.webmanifest` | App-Name, Icon, Vollbild-Modus |
| `sw.js` | Service Worker für Offline-Betrieb |
| `icon-192.png`, `icon-512.png` | App-Icons |
| `apple-touch-icon.png` | Icon für den iPhone-Homescreen |

## Auf GitHub Pages veröffentlichen

1. Auf [github.com](https://github.com) ein neues Repository anlegen,
   z. B. `strassenimperium` (öffentlich / public).
2. Alle Dateien aus diesem Ordner ins Repository hochladen
   („Add file“ → „Upload files“). Wichtig: Die Dateien müssen im
   Hauptverzeichnis (Root) des Repos liegen, nicht in einem Unterordner.
3. Im Repository auf **Settings → Pages** gehen.
4. Unter „Build and deployment“ als Source **Deploy from a branch** wählen,
   Branch `main`, Ordner `/ (root)`, dann **Save**.
5. Nach ca. 1 Minute ist das Spiel erreichbar unter:
   `https://<dein-github-name>.github.io/strassenimperium/`

## Auf dem iPhone installieren (eigene App auf dem Homescreen)

1. Den GitHub-Pages-Link in **Safari** öffnen (nicht in Chrome o. ä.).
2. Unten auf das **Teilen-Symbol** tippen (Quadrat mit Pfeil nach oben).
3. **„Zum Home-Bildschirm“** auswählen.
4. Name bestätigen („Straßenimperium“) und **„Hinzufügen“** tippen.
5. Fertig: Das Spiel liegt jetzt als eigene App mit eigenem Icon auf dem
   Homescreen, startet im Vollbild und läuft auch offline.

> Hinweis: Den Link einmal in Safari öffnen und kurz spielen, damit der
> Service Worker alles für den Offline-Modus speichert.

## Spielen

- **Laufen:** Virtueller Joystick unten links (Desktop: WASD / Pfeiltasten).
- **Verkaufen:** An eine Person mit Namensschild heranlaufen, dann
  **ANSPRECHEN** tippen (Desktop: Taste `E`). Der farbige Punkt über dem
  Kopf zeigt, was die Person sucht – Static und Fresh Frozen bringen am
  meisten, besonders bei „Kennern“.
- **Einkaufen:** Unten auf **Lieferanten**. Neue Lieferanten schalten sich
  über deinen Ruf frei (bis zum Static Room, Blanco und Großhändler).
- **Kurse:** Schwanken laufend und jeden Tag neu. Günstig einkaufen, teuer
  verkaufen.
- **Heat:** Jeder Deal erhöht die Polizei-Aufmerksamkeit. Bei hoher Heat
  fährt die Polizei vorbei und kann dich kontrollieren. Schlafen senkt die
  Heat.
- **Mehr:** Schlafen (neuer Tag), Kredithai, Upgrades (Rucksack, Lookout,
  Läufer, Auto) und Logbuch.

Der Spielstand wird automatisch auf dem Gerät gespeichert. Zum Neustart auf
dem Startbildschirm „Spielstand löschen“ tippen.

## Lokal testen

```bash
cd strassenimperium-app
python3 -m http.server 8000
# dann http://localhost:8000 im Browser öffnen
```

Alle Personen, Preise und Orte sind erfunden. Reines fiktives Spiel.
