# So funktioniert das analysierte Flash-Spiel (`artifacts/BMP.swf`)

Eigene Beschreibung in eigenen Worten. Grundlage ist statische Analyse: Der ActionScript-2-Code wurde mit dem JPEXS-Dekompiler exportiert und gelesen, das Spiel wurde **nicht ausgeführt**. Es wird kein Code, keine Grafik und kein Ton übernommen. Quellen sind die Klassen im SWF-Ordner `__Packages` (Dateinamen in Klammern).

## Datei
- SWF Version 8, zlib-komprimiert, 2.685.483 Bytes, 801 exportierte Skripte (REA-Inventar und JPEXS-Export).
- REA liefert für SWF nur den Container. Die Spiellogik stammt aus dem Dekompilat.

## Steuerung (`ShooterDrag`, `Hero`)
- Maustaste halten und ziehen: Die Zugdistanz ergibt die Kraft (Distanz geteilt durch eine Maximaldistanz), die Zugrichtung den Winkel.
- Loslassen löst den aktuell gewählten Skill aus. Liegt die Kraft unter einem Mindestwert, wird nicht geschossen.
- Zwei Zielmodi (`GameVars.g_classic_shooting`): Zugpunkt am Schützen oder am Mauszeiger.
- Tasten A/D bewegen den Helden, W besetzt ein Gebäude (Schuss von dort), S verlässt es. Bewegung ist gesperrt, solange die Maus gedrückt ist.
- Der Held läuft auf einem Höhenfeld (`LevelManager.getElevation`).

## Pfeilphysik (`Projectile`)
- Jeder Frame: Gravitation wird zur vertikalen Geschwindigkeit addiert (`LevelManager.m_gravity`, Wert 0,15 pro Frame, mit Spielgeschwindigkeit skaliert), danach wird die Position aktualisiert.
- Ziele werden etwa alle 30 Frames neu gesammelt (bei Wechsel über/unter die Maximalhöhe sofort).
- Treffer: Abstand Pfeil–Ziel kleiner als der Zielradius. Die Basisklasse verursacht 1000 Schaden und zerstört den Pfeil.
- Berührt der Pfeil das Terrain oder verlässt das Spielfeld, wird er entfernt.
- Pfeil-Unterklassen (nur die im Code gefundenen Werte; erben meist von `StandardArrow`):
  - Feuer: Einschlagschaden 35, wirkt zusätzlich Brandschaden über die Zeit, abhängig von einem Feuer-Multiplikator des Ziels und mit ±20 % Zufall (`FireArrow`).
  - Eis: Einschlagschaden 1, Verlangsamung auf Faktor 0,5, Frostdauer 1000 Einheiten (`IceArrow`).
  - Bombe: Flächenschaden mit Radius und Maximalschaden, die der Skill vorgibt (`BombArrow`, `FlakBombArrow`).
  - Pierce: durchschlägt, solange „Momentum“ (Startwert 2) übrig ist (`PierceArrow`).
  - Donner, Komet, Meteor, Heilwelle: eigene Klassen und Spezialeffekte (`ThunderArrow`, `CometArrow`, `Meteor`, `HealWaveArrow`); ihre Zahlenwerte wurden nicht ausgewertet.
- Zielen (`ShooterDrag`): maximale Zugdistanz 180, Mindestkraft 5, ein Korrekturfaktor 0,08 skaliert die Abschussgeschwindigkeit.

## Skills und Aktionsleisten (`SkillManager`, `SkillFactory`)
- Drei Aktionsleisten mit je 10 Slots, Wechsel hoch/runter.
- Es gibt Pfeil-Skills (Feuer, Eis, Bombe, Flak, Wellen, Donner, Komet, Meteor, Pierce) und Einheiten-Skills (Archer, Grunt, Tall Grunt, Mount, Priest, Trebuchet).
- Jeder Skill hat Erfahrung. Feuer und Eis haben je 75 Basisschaden und Erfahrungsfortschritt 0,1 (`GameVars`).

## Upgrades und Profil (`UpgradeManager`, `Profile`, `ProfileManager`)
- Skills werden mit Gold freigeschaltet. Preise im Code: Feuer/Eis 1000, Bombe/Flak 2000, Wellen 1500–3000, Pierce 3000, Donner/Komet/Meteor 5000, Archer/Grunt 1000, Mount 1500, Tall Grunt 1500, Priester 2000, Trebuchet 2500.
- Der Kauf prüft Gold größer als Preis und dass der Skill noch nicht gekauft wurde.
- Profile speichern Gold und Fortschritt. Es gibt Highscores und Freischaltungen (`Unlockables`).

## Schwierigkeit (`GameVars`)
| Stufe | Tempo | Leben | Schaden |
|---|---|---|---|
| Easy | 0,75 | 0,5 | 0,5 |
| Medium | 0,9 | 1,0 | 1,0 |
| Hard | 1,1 | 1,5 | 1,5 |
| Insane | 2,0 | 2,5 | 2,5 |

## Einheiten und Gegner
- Beide Seiten haben Teams (gut/böse), Listen für Boden- und Lufteinheiten und für Strukturen (`LevelManager`).
- Typen laut Klassennamen: Grunt, großer Grunt, Reiter, Priester, Archer, Trebuchet, Drachenspäher (Gift/Feuer/Eis), Feuer- und Eisdämon, Boss „Gorath“ (`TestBoss`, Spezialangriffe `SpGorath*`).

## Spielmodi und Wellen (`LevelManager`, `WaveManager`)
- Zustandsprüfungen für Defend, Castle, Attack, CTF und Elimination, jeweils mit Sieg/Niederlage (`victory`, `gameOver`).
- `WaveManager`: Welle von bis zu 10 Einheiten, danach Pause von 900 plus Zufall bis 300 Frames. Eine Leiste zeigt den Fortschritt bis zur nächsten Welle.
- Zusätzlich Nachschublisten für Flaggen- und Burgmodus.

## Inhalt
- 30 Levels im Tiefland plus je ein Level in elf weiteren Welten, Zwischensequenzen, Hilfe, Einstellungen, Credits.

## Nicht geklärt
- Konkrete Level-Daten, Balance einzelner Einheiten, Donner/Komet/Meteor-Werte und das Verhalten von `Fighter` wurden nicht im Detail gelesen. Dafür müsste `LevelManager` (ca. 79 KB) und `Fighter` genauer ausgewertet oder das Spiel gespielt werden.

## Konsequenz für das eigene Spiel
Übernommen werden nur allgemeine Genre-Prinzipien (Zug-Zielen, Gravitation, Wellen, Gold-Upgrades, mehrere Pfeilarten). Namen, Zahlen, Grafik, Levels und Ton sind eigenständig (siehe `game/config.js`).
