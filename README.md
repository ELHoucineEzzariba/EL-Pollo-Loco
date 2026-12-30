# El Pollo Loco

Jump-and-Run im Browser. Pepe läuft durch die Wüste, sammelt Münzen und Flaschen, springt auf Hühner und trifft am Ende auf das große Huhn. Geschrieben mit JavaScript und Canvas, ohne Spiele-Engine.

**Spielen:** [elpolloloco.pages.dev](https://elpolloloco.pages.dev)

| Taste | Aktion |
| --- | --- |
| Pfeil links, rechts | Laufen |
| Pfeil hoch | Springen |
| Leertaste | Flasche werfen |

Am Handy gibt es Tasten auf dem Bildschirm.

## Mein Teil

Das Grundgerüst habe ich 2025 gebaut: Spielfigur, Gegner, Kollisionen, das Einsammeln und die Anzeige dafür. Springen, Lebensenergie, Flaschenwurf, Endgegner-Kampf und Sound kamen im Juli 2026 mit Claude dazu, die Steuerung am Handy im Dezember 2026.

## Starten

Es muss nichts installiert werden. `index.html` im Browser öffnen oder einen kleinen Server starten:

```bash
python3 -m http.server
```

## Aufbau

| Ort | Aufgabe |
| --- | --- |
| `js/game.js` | Start, Pause und Tasten |
| `models/world.class.js` | Zeichnet die Welt und prüft Treffer |
| `models/movable-object.class.js` | Gemeinsame Grundlage für alles, was sich bewegt |
| `models/character.class.js` | Die Spielfigur |
| `models/sound-manager.class.js` | Erzeugt Musik und Geräusche im Browser, ohne Audiodateien |
| `levels/level1.js` | Aufbau des Levels |
