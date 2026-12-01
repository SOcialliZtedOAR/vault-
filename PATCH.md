# Patch: Linter und 13 Testfehler

Stand: 1. Dezember 2026, Branch `fix/tests`.
Die Halle bleibt unverändert in dem, was sie ausliefert: Anmeldung an, eigene Share-Karte, eigene Migration. Geändert wird nur, wo der Code die Regel bricht oder die Tests noch die leere Vorlage prüfen.

## 1. Leerer `catch`

`no-empty` in `src/lib/app-data/client.server.ts`.

Ein Token ohne gültiges JWT fällt auf den Hash des Rohtexts zurück. Der `catch` bleibt absichtlich ohne Anweisung und enthält jetzt einen Kommentar, den die Regel verlangt.

## 2. Anmeldung ist an

`.grok/app-env.json` nennt `VITE_AUTH_ENABLED` jetzt ausdrücklich `"true"`. Fehlt der Schalter, gilt die Anmeldung ebenfalls als an. Das Verhalten ändert sich nicht, der Wrapper gibt den Wert aber weiter.

| Test | Neu |
|---|---|
| `scripts/check-auth-invariant.test.mjs` | Build liest `true`. Ein gesetztes `"false"` gewinnt trotzdem. |
| `scripts/with-app-env.test.mjs` | Die Datei und der Wrapper, auch über einen Symlink, liefern `"true"`. |

## 3. Share-Karte der Halle

`injectGrokPwaHead` liest ohne eigenen Ordner `src/lib/og/site.json` und `public/og.jpg`. Das ist für die Halle richtig und bleibt so.

Die acht Tests in `scripts/grok-pwa-plugin.test.mjs`, die einen Platzhalter oder einen übergebenen Titel prüfen, bekommen `cwd: BLANK_CWD`. Das ist ein leeres Verzeichnis, also ohne Karte und ohne Titel der Halle.

## 4. Migrationen

`migrations/auth/0001_auth.sql` bleibt die Quelle. Mit Anmeldung liegt die Kopie in `migrations/0001_auth.sql`, dazu `migrations/0002_introductions.sql`.

`scripts/migration-plan.test.mjs` erwartet genau diese beiden Dateien im Applier-Ordner und die Quelle daneben. Die Action **Linter und Tests** führt `npm run lint` und `npm test` aus. Veröffentlichen wartet auf Typen, Build, diese Prüfung, Ende-zu-Ende und die Geheimnis-Scanner. `.grok/app-env.json` liegt nicht im Repository. Die Auth-Tests akzeptieren deshalb eine fehlende Variable als an und scheitern nur bei einem ausdrücklichen `"false"`.

