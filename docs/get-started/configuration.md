# Configuration

Modelryx is configured through environment variables in the root `.env` file, which Docker Compose passes to every service. This page covers the settings you are most likely to change. The complete, commented list is in [`.env.example`](https://github.com/Modelryx/Modelryx/blob/main/.env.example).

!!! warning "Keep secrets private"

    Never commit `.env`, `server/.env` or `.worker-keys/`. After editing `.env` on a running install, run `docker compose up -d`: a plain restart does not apply changed Compose variables.

## Configuration files { #files }
| File                        | Used by                                                                                   |
|-----------------------------|-------------------------------------------------------------------------------------------|
| `.env`                      | Docker Compose and every backend service: database, secrets, worker keys, AI, networking. |
| `server/.env`               | A host Python API (development only). Uses a `localhost` database URL.                    |
| `.modelryx.local.props`     | Local FreeCAD executable path for MSBuild tooling.                                        |
| `.worker-keys/<worker>.env` | Key lines generated for each Windows CAD worker, to copy into that worker's own `.env`.   |
| `workers/freecad/.env`      | The standalone FreeCAD worker.                                                            |

## Required settings { #required }
| Setting | Purpose |
|---------|---------|
| `POSTGRES_PASSWORD` | Database password. Use a URL-safe value. |
| `MODELRYX_JWT_SECRET` | Signs sign-in tokens. At least 32 characters in production. |
| `MODELRYX_STEP_WORKER_KEY`, `MODELRYX_STEP_HEARTBEAT_KEY` | Keys between the server and the STEP worker, one for each direction. |
| `MODELRYX_BOOTSTRAP_ADMIN_USERNAME`, `MODELRYX_BOOTSTRAP_ADMIN_PASSWORD` | First administrator account. |
| `MODELRYX_ENVIRONMENT` | `development` for a local setup. `production` turns on strict checks of the secrets. |

Generate each secret separately:

```sh
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

## Server and networking { #server }
| Setting                                                          | Default                     | Purpose                                                                                                                         |
|------------------------------------------------------------------|-----------------------------|---------------------------------------------------------------------------------------------------------------------------------|
| `MODELRYX_SERVER_URL`                                            | `http://localhost:8000`     | Server address that clients can reach.                                                                                          |
| `MODELRYX_CORS_ORIGINS`                                          | `["http://localhost:5173"]` | JSON list of exact frontend origins allowed to call the API.                                                                    |
| `MODELRYX_API_BIND_ADDRESS`, `MODELRYX_API_PORT`                 | `127.0.0.1:8000`            | Host address the API is published on.                                                                                           |
| `MODELRYX_STEP_WORKER_BIND_ADDRESS`, `MODELRYX_STEP_WORKER_PORT` | `127.0.0.1:8080`            | Host address the STEP worker is published on. CAD worker hosts that convert previews through STEP need it on a private address. |
| `MODELRYX_POSTGRES_PORT`                                         | `5432`                      | Host PostgreSQL port (loopback only).                                                                                           |
| `MODELRYX_TRUSTED_PROXIES`                                       | `[]`                        | Reverse proxies whose `X-Forwarded-For` is trusted, so sign-in throttling counts each client separately.                        |
| `COMPOSE_PROJECT_NAME`                                           | `modelryx-platform`         | Give each clone a unique name to keep its data separate.                                                                        |

Compose publishes the API, STEP worker and PostgreSQL on `127.0.0.1` only. To reach them from other machines, use [HTTPS](#https) or your own TLS reverse proxy, or set the bind address to a private interface deliberately, never `0.0.0.0` on a public interface.

## HTTPS for other computers { #https }
`compose.https.yaml` adds a web server that serves the web app and the API together at one HTTPS address. It is off until you set it up in `.env`:

```dotenv
COMPOSE_FILE=compose.yaml,compose.https.yaml
COMPOSE_PATH_SEPARATOR=,
MODELRYX_WEB_HOST=192.168.1.20
```

`MODELRYX_WEB_HOST` is the name or IP address that people open. Start it with `docker compose up -d --build`. It makes its own certificate, which each computer must trust once, or uses yours with `MODELRYX_WEB_TLS`. Then allow the new address in the [Local CAD Agent](../workers/setup.md#client) on each computer. The [HTTPS guide](https://github.com/Modelryx/Modelryx/blob/main/docs/operations/https.md) has every step.

## CAD worker credentials { #worker-keys }
Every worker and every direction has its own key, sent in the `X-Modelryx-Worker-Key` header. A compromised worker host only holds the keys it needs.

| Direction                                          | Server setting (`.env`)                                      | Worker setting                                                                                                           |
|----------------------------------------------------|--------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|
| Server → STEP worker                               | `MODELRYX_STEP_WORKER_KEY`                                   | Wired by Compose                                                                                                         |
| CAD worker host → STEP worker (preview conversion) | `MODELRYX_STEP_WORKER_CLIENT_KEYS` (comma-separated)         | `StepWorker__ApiKey`                                                                                                     |
| Server → external CAD worker                       | `MODELRYX_CAD_WORKER_KEYS` (JSON keyed by worker origin)     | `Worker__ApiKey` (AutoCAD, Inventor and other Windows workers); `MODELRYX_WORKER_API_KEYS` (FreeCAD, Python SDK workers) |
| STEP heartbeats → server                           | `MODELRYX_STEP_HEARTBEAT_KEY`                                | Wired by Compose                                                                                                         |

```dotenv
MODELRYX_STEP_WORKER_CLIENT_KEYS=<Inventor StepWorker__ApiKey>,<AutoCAD StepWorker__ApiKey>
MODELRYX_CAD_WORKER_KEYS={"http://host.docker.internal:5091":"<Inventor Worker__ApiKey>","http://host.docker.internal:5080":"<AutoCAD Worker__ApiKey>"}
```

The server only sends a key to the exact origin (`scheme://host:port`) it is configured for. If you register a worker at a new URL, add a key for that origin. Production requires every key to be at least 32 characters and all dedicated keys to differ. `scripts/configure-project.ps1 -CadWorkers` fills these for you; see [worker setup](../workers/setup.md#keys).

!!! note "Legacy shared key"

    `MODELRYX_INTERNAL_WORKER_KEY` is the earlier single key. While set, it is accepted everywhere and used for any worker without a dedicated key. Move to per-worker keys, confirm every worker is online, then remove it from the server, the STEP worker and every worker host.

## CAD routing settings { #cad-routing }
| Setting                                       | Purpose                                                                                                                              |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| `MODELRYX_STEP_WORKER_URL`                    | STEP service URL. Default `http://step-worker:8080`.                                                                                 |
| `MODELRYX_CAD_WORKER_URL`                     | Optional default external CAD worker. Enabled matching registrations take precedence.                                                |
| `MODELRYX_CAD_PREPROCESSOR_URL`               | Optional deployment-wide fallback for server-side package analysis. Workstation preprocessors are configured in the Local CAD Agent. |
| `MODELRYX_EXTERNAL_WORKER_READY_WAIT_SECONDS` | How long a job waits for an unavailable worker before failing as `WORKER_UNAVAILABLE` (default 900).                                 |
| `MODELRYX_EXTERNAL_WORKER_BUSY_RETRY_SECONDS` | How often queued jobs re-check a worker that is at capacity (default 10).                                                            |
| `MODELRYX_CAD_EDITING_ENABLED`                | Lets designers [change CAD values](../workers/setup.md#editing) from Modelryx (default `true`).                                      |

## Processing and database capacity { #processing }
| Setting                                                      | Default     | Purpose                                                                                              |
|--------------------------------------------------------------|-------------|------------------------------------------------------------------------------------------------------|
| `MODELRYX_GENERAL_WORKER_CONCURRENCY`                        | 2 (1 to 32) | Job slots per general worker process.                                                                |
| `MODELRYX_GENERAL_WORKER_REFRESH_CONCURRENCY`                | 1 (0 to 8)  | Separate lane for knowledge index refreshes.                                                         |
| `MODELRYX_DATABASE_MAX_CONNECTIONS`                          | 80          | Connection budget shared by API processes and workers. Keep it below PostgreSQL's `max_connections`. |
| `MODELRYX_API_PROCESSES`, `MODELRYX_GENERAL_WORKER_REPLICAS` | auto, 1     | How many processes share the budget.                                                                 |

Scale out with `docker compose up -d --scale general-worker=3`. Every replica must reach the same object storage.

## Object storage { #storage }
By default, files live in the persistent `object-data` volume (`MODELRYX_STORAGE_BACKEND=local`). Set `MODELRYX_STORAGE_BACKEND=s3` with `MODELRYX_S3_BUCKET`, `MODELRYX_S3_REGION` and, for S3-compatible stores, `MODELRYX_S3_ENDPOINT_URL` to use an existing private bucket. Read the [object storage guide](https://github.com/Modelryx/Modelryx/blob/main/docs/operations/object-storage.md) before switching an existing install.

## Daily backups { #backups }
`scripts/modelryx_backup.py` backs up the database and the stored files together. It can run every day, put an encrypted copy into a folder on another computer, remove old backups and test a restore every month:

```dotenv
MODELRYX_BACKUP_COPY_DIR=\\nas\modelryx-backups
MODELRYX_BACKUP_AGE_RECIPIENT=age1...
```

```powershell
python scripts/modelryx_backup.py run
python scripts/modelryx_backup.py schedule --time 02:00
```

Administrators see the result under **Administration › Operations**, and get a notification when a backup fails or is overdue. Read [backup and restore](https://github.com/Modelryx/Modelryx/blob/main/docs/operations/backup-and-restore.md) first, because it explains the encryption key.

## Release approvals { #approvals }
| Setting                                                                 | Default |
|-------------------------------------------------------------------------|---------|
| `MODELRYX_REQUIRE_RELEASE_APPROVAL`                                     | `false` |
| `MODELRYX_APPROVAL_REQUIRED_COUNT`                                      | 1       |
| `MODELRYX_APPROVAL_ASSEMBLY_REQUIRED_COUNT`                             | 1       |
| `MODELRYX_APPROVAL_DUE_HOURS` / `MODELRYX_APPROVAL_EMERGENCY_DUE_HOURS` | 72 / 4  |

## AI providers (optional) { #ai }
Modelryx works fully without AI: structured search, lexical retrieval, revision comparison, validation and BOM analysis stay available. With a provider configured, you also get natural-language search, the **Ask Modelryx** assistant and semantic retrieval. Supported chat providers are OpenAI, Anthropic Claude, Gemini and any OpenAI-compatible gateway.

```dotenv
MODELRYX_AI_GATEWAY_BASE_URL=https://your-gateway.example/v1
MODELRYX_AI_GATEWAY_API_KEY=replace-me
MODELRYX_AI_CHAT_MODEL=your-chat-model
MODELRYX_AI_EMBEDDING_MODEL=your-embedding-model
MODELRYX_AI_EMBEDDING_DIMENSIONS=1536
```

For a native provider, set `MODELRYX_AI_CHAT_PROVIDER` to `openai`, `anthropic` or `gemini` together with `MODELRYX_AI_CHAT_API_KEY` and `MODELRYX_AI_CHAT_MODEL`. Embeddings must have 1536 dimensions to match the database schema. AI requests respect existing access controls, and nothing is changed until a person confirms it. Check `/api/v1/ai/status` for status, and see the [provider guide](https://github.com/Modelryx/Modelryx/blob/main/docs/ai/providers.md).

## Production checklist { #production }
1.  Set `MODELRYX_ENVIRONMENT=production`, the public `MODELRYX_SERVER_URL` and exact `MODELRYX_CORS_ORIGINS`.

2.  Use independent secrets: JWT and worker keys of at least 32 characters, an admin password of at least 16.

3.  Turn on [HTTPS](#https). With your own reverse proxy instead, put it in front of API port 8000 and set `MODELRYX_TRUSTED_PROXIES`.

4.  With your own web server, build the frontend with `npm run build` in `front` and serve `dist` with single-page application routing. The web app and API must use the same host name for sign-in sessions.

5.  Keep CAD workers on private networks and use TLS across hosts.

6.  Schedule [daily backups](#backups) with a copy on another computer.

7.  Start and verify:

    ```sh
    docker compose config --quiet
    docker compose up -d --build
    curl https://your-domain.example/health/ready
    ```

See the [deployment guide](https://github.com/Modelryx/Modelryx/blob/main/docs/operations/deployment.md) and [worker security](https://github.com/Modelryx/Modelryx/blob/main/docs/security/worker-security.md) for details.
