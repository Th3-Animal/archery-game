# iOS-Plan (Capacitor)

Entscheidung: HTML5/JS-Spiel bleibt Single Source, ein WebView-Wrapper (Capacitor) liefert die iOS-App.

## Voraussetzungen
- Mac mit Xcode und Apple-Developer-Account (in dieser Linux-Umgebung nicht möglich).
- Node.js; npm-Pakete (Vite, `@capacitor/core`, `@capacitor/ios`, `@capacitor/cli`, `@capacitor/preferences`) müssen vom Nutzer freigegeben werden. Die Installation wurde in dieser Sitzung abgelehnt und nicht ausgeführt.

## Status
- Done: Capacitor project in `game/ios` (landscape on iPhone), `npm run build:web` copies the web game to `www/`, `npm run ios:sync` syncs it into the Xcode project.
- On a Mac: `cd game && npm install && npm run ios:sync && npx cap open ios`, then set the signing team in Xcode.

## Schritte
1. **Spiel fertigstellen:** Logik von Darstellung trennen (reine Simulation, Canvas-Rendering, Eingabe), Tests mit `node:test`.
2. **Mobile-Tauglichkeit:** Pointer-Events, Querformat, Skalierung, `viewport-fit=cover` plus Safe-Areas, Audio erst nach erster Geste starten, Pause bei `visibilitychange`.
3. **Persistenz:** Speicherstand hinter einer kleinen Schnittstelle; Web nutzt `localStorage`, iOS `@capacitor/preferences`.
4. **Schrift und Assets lokal bündeln:** Keine Netzwerk-Fonts, damit die App offline läuft. Nur eigene oder lizenzierte Assets, Lizenzen dokumentieren.
5. **Capacitor einrichten:** `npx cap init`, `npx cap add ios`, Build-Ordner als `webDir`, `npx cap sync ios`.
6. **App-Elemente:** Icon, Launch-Screen, Bundle-ID, Anzeigename, Ausrichtung auf Querformat sperren, optional Haptik.
7. **Test:** Simulator und echtes Gerät, 60-FPS-Messung, Speicherverbrauch, Unterbrechungen (Anruf, App-Wechsel).
8. **Veröffentlichung:** Signing, TestFlight, Datenschutzangaben, Altersfreigabe, App-Store-Beschreibung und Screenshots.

## iOS ohne Mac (Einschätzung, vor Nutzung in aktuellen Docs prüfen)
- **Empfohlen: Capacitor + Cloud-Mac.** Der Code bleibt unverändert. Ein macOS-CI-Runner (GitHub Actions `macos-*`, Codemagic o. Ä.) führt `npm run ios:sync` und `xcodebuild` aus und lädt das Ergebnis zu TestFlight hoch.
- **Expo/EAS:** Cloud-Builds ohne eigenen Mac, setzt aber ein React-Native-Projekt voraus. Das Spiel müsste in eine WebView eingebettet oder neu geschrieben werden. Für ein Canvas-Spiel kein Vorteil gegenüber Capacitor.
- **Voraussetzung in allen Fällen:** Apple Developer Program (kostenpflichtig) für Signing, TestFlight und App Store. Ohne Mac lassen sich Zertifikate über die Apple-Developer-Webseite bzw. App-Store-Connect-API-Key erzeugen.
- **Ohne Account:** Als PWA über GitHub Pages ("Zum Home-Bildschirm") nutzbar.

## Hinweise
- Das Original-Spiel und seine Assets dürfen nicht in die App.
- Offen: Monetarisierung, Sprachen (aktuell Deutsch), minimale iOS-Version.
