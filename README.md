# Satoshi Retro Empire

Spielhalle im Browser. 26 Automaten stehen im Katalog und lassen sich spielen. Karten, Saison, Schatzsuche und Archäologie liegen auf dem Gerät. Konten und Vorstellungen liegen in Postgres.

## Oberfläche

| Weg | Inhalt |
|---|---|
| `/` | Halle, spielbare Automaten zuerst |
| `/vault` | Katalog, Filter, nicht spielbare Kästen |
| `/play/$gameId` | Eine Runde, Abschluss schreibt ins Archiv |
| `/collection` | Karten |
| `/season` | Saison und Krone |
| `/archaeology` | Notizbuch zu den Funden |
| `/hunt` | Schatzsuche |
| `/council` | Rat, aus dem Archiv, ohne Server |
| `/wallet` | Lightning-Adresse, nur gespeichert |
| `/round` | Vorstellungen, Server, Anmeldung nötig |
| `/login` | Konto anlegen und anmelden |
| `/profile` | Name, Fortschritt, Abmelden |

Fünf Automaten sind zusätzlich Gruben: Tape War, Lantern Link, Merkle-Irrgarten, Phosphor-Sieb, Sektor Null. Unter `/archaeology` bleibt die Grabung, unter `/play` die Runde.

Das Archiv (Name, XP, Sats, Karten, Freischaltungen) steht in `localStorage` unter `satoshi-retro-empire`. Ein Konto verschiebt es nicht. Sats sind Spielgeld. Die Wallet speichert eine Adresse und zahlt nicht aus.

## Daten

Ohne `DATABASE_URL` läuft die Vorschau auf PGLite und wendet `migrations/*.sql` sowie `prisma/migrations/*/migration.sql` an. Mit `DATABASE_URL` legt der Build nur die Prisma-Ordner an (`prisma migrate deploy`). Die Basisdatei ist dasselbe SQL wie `0001_auth.sql` und `0002_introductions.sql`. Tabellen: `user`, `session`, `account`, `verification`, `introductions`.

Die Anmeldung ist an. Schnittstelle: `/api/auth/*`. Eine Sitzung ohne Cookie liefert `GET /api/auth/get-session` mit `null`.

## Prüfen

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Die App läuft auf Node 22. Die Actions selbst nutzen Node 24.
