# Kurs 04 · AB4 Datenbank und ORM
Hallo TEKO

Die Beiträge-API aus AB3 speichert die Beiträge jetzt in PostgreSQL.
Die vier Datenbankabfragen liegen in `src/db/posts.ts`. PostgreSQL
vergibt die IDs. Eine frisch migrierte Datenbank liefert bei `GET /posts`
eine leere Liste.

## Starten

Falls der Kurscontainer noch fehlt, im Terminal einmal ausführen:

```sh
docker run -d --name kurs04-postgres -p 127.0.0.1:5434:5432 -e POSTGRES_PASSWORD=kurs04 -e POSTGRES_DB=kurs04 -v pgdata04:/var/lib/postgresql postgres:18
```

Einen vorhandenen, gestoppten Container mit `docker start kurs04-postgres`
starten. Wenn `docker exec kurs04-postgres pg_isready -h 127.0.0.1 -U postgres -d kurs04`
«accepting connections» meldet, im Projektordner ausführen:

```sh
bun install --frozen-lockfile
cp -n .env.example .env
bun run migrate
bun run start
```

Die mitgelieferte Konfiguration verwendet den lokalen Datenbankport 5434.
Wer einen anderen Host-Port verwendet, passt `DATABASE_URL` in `.env` an.
Falls die AB3-API noch auf Port 3000 läuft, kann AB4 mit
`PORT=3001 bun run start` separat gestartet werden.

## Mit Postman prüfen

Die Basis-URL ist `http://localhost:3000`. Bei POST und PUT unter
**Body → raw → JSON** zum Beispiel `{"text":"Block 4"}` senden.

| Methode und Pfad | Erwartete Antwort |
| --- | --- |
| `GET /posts` | `200` mit der Beitragsliste |
| `POST /posts` | `201` mit neuer ID und Text |
| `PUT /posts/:id` | `200` mit geänderter Zeile |
| `DELETE /posts/:id` | `204` ohne Body |

Für PUT und DELETE die ID aus der POST-Antwort übernehmen. Nach einem
Neustart der API bleiben Beiträge in der Datenbank erhalten. Die
`Idempotency-Key`-Antworten aus AB3 werden während der Laufzeit der API
zwischengespeichert.

## Zusatzaufgabe

Zuerst `bun run demo:transaction --fail` ausführen und die Liste mit
`GET /posts` prüfen. Der absichtliche Fehler führt zum Rollback.
Danach `bun run demo:transaction` ausführen. Jetzt zeigt GET beide
neuen Beiträge.

Die Typprüfung läuft mit `bun run check`.
