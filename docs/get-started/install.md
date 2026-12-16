# Install Modelryx

Run the Modelryx backend with Docker Compose, start the browser frontend, and sign in as the bootstrap administrator.

## Prerequisites { #prerequisites }
- **Docker Engine with Docker Compose v2.** Compose runs the API, PostgreSQL, the general worker and the STEP worker.
- **Node.js 22.12 or later** for the frontend.
- **Python 3.11 or later**, only if you develop the server on the host. The Docker images bring their own Python.
- Enough memory and disk for CAD workloads. The separate FreeCAD service has a default container memory limit of 8 GiB.

## 1. Clone the repository { #clone }
```sh
git clone https://github.com/Modelryx/Modelryx.git
cd Modelryx
```

## 2. Configure the project { #configure }
### Windows: configuration helper

Run the helper from the repository root in PowerShell. It prompts for the environment, the bootstrap administrator and an optional local FreeCAD executable, generates any missing database, JWT and worker secrets, and writes `.env`, `server/.env` and `.modelryx.local.props`.

```powershell
.\scripts\configure-project.ps1
```

Useful options:

| Option                         | Effect                                                                                                                                             |
|--------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| `-NonInteractive`              | No prompts. If no admin password exists, one is generated and stored in `.env` as `MODELRYX_BOOTSTRAP_ADMIN_PASSWORD`.                             |
| `-PostgresPort 5433`           | Use another host port when 5432 is taken.                                                                                                          |
| `-CadWorkers inventor,autocad` | Generate keys for Windows CAD workers (any of `inventor`, `autocad`, `solidedge`, `solidworks`, `nx`). See [worker setup](../workers/setup.md#keys). |
| `-CadWorkerHost <host>`        | Host name of the CAD workers when they are not on the Docker Desktop host.                                                                         |
| `-InstallLocalCadAgent`        | Also install the Windows Local CAD Agent used by **Open CAD File**.                                                                                |

### Linux, macOS or manual setup

Copy the template and generate a separate value for each secret:

```sh
cp .env.example .env

python3 - <<'EOF'
import secrets
print(f"POSTGRES_PASSWORD={secrets.token_urlsafe(16)}")
print(f"MODELRYX_JWT_SECRET={secrets.token_urlsafe(32)}")
print(f"MODELRYX_STEP_WORKER_KEY={secrets.token_urlsafe(32)}")
print(f"MODELRYX_STEP_HEARTBEAT_KEY={secrets.token_urlsafe(32)}")
print(f"MODELRYX_BOOTSTRAP_ADMIN_PASSWORD={secrets.token_urlsafe(16)}")
EOF
```

Paste the values over the matching placeholders in `.env`. The full list of settings is on the [configuration page](configuration.md).

!!! warning "Running a second copy?"

    Set a unique `COMPOSE_PROJECT_NAME` in that clone's `.env`. Otherwise both clones share the default `modelryx-platform` Docker project and its data.

## 3. Start the backend and frontend { #start }
Start the API, database and workers from the repository root:

```sh
docker compose up --build
```

In a second terminal, start the frontend:

```sh
cd front
npm ci
npm run dev
```

Open <http://localhost:5173>. On the sign-in screen, enter `http://localhost:8000` as the server URL.

## 4. Sign in { #sign-in }
- **Username:** `MODELRYX_BOOTSTRAP_ADMIN_USERNAME` (the template uses `admin`)
- **Password:** the value of `MODELRYX_BOOTSTRAP_ADMIN_PASSWORD` in `.env`

## 5. Check that it works { #verify }
| Check                         | Address                              |
|-------------------------------|--------------------------------------|
| API liveness                  | <http://localhost:8000/health/live>  |
| Database readiness and schema | <http://localhost:8000/health/ready> |
| Interactive API docs          | <http://localhost:8000/docs>         |
| AI configuration and indexing | `/api/v1/ai/status`                  |

```sh
docker compose ps
docker compose logs -f api
docker compose logs -f general-worker
```

## 6. Add CAD workers { #next }
STEP files work out of the box. For native formats, install a worker and register it:

- [Download](../workers/downloads.md) the AutoCAD or Inventor worker package.
- Follow [worker setup](../workers/setup.md) to configure keys, start the worker and register it under **Administrator › External CAD Workers**.
- For **Open CAD File** in the browser, install the Local CAD Agent and the matching preprocessor on each user's computer.

## Host Python development { #host-python }
To run the API outside Docker, start only the database and install the packages in a virtual environment:

```sh
docker compose up -d db
python -m pip install -e ./worker-sdk
python -m pip install -e './server[dev]'
cd server
python -m modelryx.migrate
python -m uvicorn modelryx.api.main:app --reload --host 0.0.0.0 --port 8000
```

Copy `server/.env.example` to `server/.env` first and point `MODELRYX_DATABASE_URL` at `localhost`, not the Docker host name `db`. A host API process does not start the conversion workers. See [DEVELOPMENT.md](https://github.com/Modelryx/Modelryx/blob/main/DEVELOPMENT.md).
