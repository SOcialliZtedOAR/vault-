# Fehlerbericht

Stand: 30. November 2026, Branch `fix/tests`.
Einmaliger Lauf von `npm run lint` und `npm test`. Der Befund unten ist der Stand dieses Laufs.

Nachtrag, 11. Dezember 2026: behoben, siehe `PATCH.md`. Lint und Typen sind danach ohne Fehler. Die aktuellen Notizen stehen in `NOTIZEN.md`.

## Linter

`npm run lint` endet mit 1 Fehler.

| Datei | Zeile | Regel | Befund |
|---|---|---|---|
| `src/lib/app-data/client.server.ts` | 281 | `no-empty` | Leerer Block |

## Tests

`npm test` endet nach der ersten Suite: 184 bestanden, 13 fehlgeschlagen.
Die zweite Suite (`src/lib/**/*.test.ts`) startet nicht, weil das Skript bei dem ersten Fehler abbricht.

Die 13 Fehlschläge haben drei Ursachen.

### 1. Anmeldung ist an, die Tests erwarten sie aus

`.grok/app-env.json` enthält kein `VITE_AUTH_ENABLED`. Fehlt der Schalter, gilt die Anmeldung als an. Die Tests prüfen noch die Vorlage, in der sie aus ist.

| Test | Datei | Erwartet | Tatsächlich |
|---|---|---|---|
| the build side resolves the template's shipped app-env | `scripts/check-auth-invariant.test.mjs` | `false` | `true` |
| the template ships auth off | `scripts/with-app-env.test.mjs` | `{ VITE_AUTH_ENABLED: "false" }` | `{}` |
| the wrapped command runs with the app env applied | `scripts/with-app-env.test.mjs` | `false` | `undefined` |
| the CLI still runs when invoked through a symlinked path | `scripts/with-app-env.test.mjs` | `false` | `undefined` |

### 2. Die Share-Karte liest die echte Halle

`injectGrokPwaHead` nimmt ohne eigenen Ordner das Projektverzeichnis. `public/og.jpg` und der Titel in `src/lib/og/site.json` („Satoshi Retro Empire“) überschreiben den Dokumenttitel und den übergebenen Namen. Die Tests wollen den Platzhalter von `og.grok.me` oder den Namen aus dem Aufruf.

| Test | Datei |
|---|---|
| platform chrome overwrites share-card metas and always sets og:title | `scripts/grok-pwa-plugin.test.mjs` |
| published grok.me slug is still a title fallback | `scripts/grok-pwa-plugin.test.mjs` |
| emits og:image for a public host and prefers a custom card | `scripts/grok-pwa-plugin.test.mjs` |
| placeholder og:image appends site.color when it is 6-digit hex | `scripts/grok-pwa-plugin.test.mjs` |
| document title entities are not double-escaped on og:title | `scripts/grok-pwa-plugin.test.mjs` |
| injects into documents with no head element | `scripts/grok-pwa-plugin.test.mjs` |
| streaming injector matches `</HEAD>` case-insensitively | `scripts/grok-pwa-plugin.test.mjs` |
| uses the app name in the injected title tag | `scripts/grok-pwa-plugin.test.mjs` |

### 3. Migrationen liegen im Ordner, den der Applier liest

Der Test erwartet in `migrations/` nur das Unterverzeichnis `auth/`. Im Ordner liegen `0001_auth.sql` und `0002_introductions.sql`.

| Test | Datei | Erwartet | Tatsächlich |
|---|---|---|---|
| the auth schema ships outside the globbed directory | `scripts/migration-plan.test.mjs` | keine pending Migrationen | `0001_auth.sql`, `0002_introductions.sql` |
