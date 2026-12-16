# Notizen

Stand: 11. Dezember 2026.

## Abgeschlossen

Der Fehlerbericht vom 30. November (`BUG_REPORT.md`) ist historisch. Lint und die 13 Tests sind mit `PATCH.md` behoben. Spätere Läufe auf `main` waren grün, einschließlich Veröffentlichung.

`noUncheckedIndexedAccess` bleibt aus. Ein Probe-Lauf zeigte fünf Stellen (`readiness-schedule.ts`, `db.ts`, `BlockOracle.tsx`, `NeonKeirin.tsx`). `strict` ist an.

## Veröffentlichung

Der Build schreibt Node 22 und überspringt die Migration, solange `DATABASE_URL` fehlt. Die Plattform setzt die Variable. TanStack Start steht auf 1.168.60.

Dieser Arbeitsstand enthält Prisma 7 (`prisma.config.ts`, die URL nur dort). Er ist nicht derselbe Commit wie das zuletzt veröffentlichte `main`. Wer die GitHub-Pipeline startet, veröffentlicht den älteren Stand ohne diesen Prisma-Zuschnitt.

## Drift

SQL von Prisma-Basis und `migrations/0001` plus `0002` ist gleich. Das Modell nennt die Fremdschlüssel von `session.userId` und `account.userId` nicht. `migrate deploy` löscht sie nicht. `migrate dev` würde Drift melden und braucht eine Schattendatenbank, die hier nicht gesetzt ist.

Neon bucht in `_prisma_migrations`, die Vorschau in `_migrations`. Dieselben Tabellen, zwei Listen. Zeilen aus der Vorschau gehen nicht mit.

## Schnittstellen

| Aufruf | Erwartet ohne Sitzung |
|---|---|
| `GET /api/auth/ok` | 200, `{"ok":true}` |
| `GET /api/auth/get-session` | 200, `null` |
| `POST /api/auth/sign-in/email` | 401 bei unbekanntem Konto, 400 bei defektem JSON |
| `POST /api/auth/sign-up/email` | 400, wenn das Passwort kürzer als 8 Zeichen ist |
| `POST /api/auth/sign-out` | 415 ohne JSON, 200 mit `{}` |
| `GET /api/rtc` | 404, nicht angeschlossen |

Vorstellungen sind Serverfunktionen, keine eigene URL.

## Offen

- Peer-Signalisierung unter `/api/rtc` ist nur kommentiert.
- Der Kommentar in `migrations/0001_auth.sql` nennt den Ordner noch als Neon-Quelle. Das gilt nur noch für die Vorschau.
- Die fünf reparierten Automaten sind spielbar und bleiben zugleich die Gruben der Archäologie.
