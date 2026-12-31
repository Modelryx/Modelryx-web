# FAQ and troubleshooting

Quick answers to common questions, and fixes for the problems people hit most often during setup.

## General { #general }
??? question "Is Modelryx free to use?"

    Yes. The platform is open source under the Apache License 2.0. Native CAD workers drive commercial CAD applications, which you license separately from their vendors.

??? question "Is Modelryx ready for production?"

    Modelryx is in development ahead of its first public release, and a release version and date have not been assigned yet. Package versions currently identify the 0.1.0 development series.

??? question "Which CAD formats are supported?"

    STEP (`.step`, `.stp`) is built in. FreeCAD (`.FCStd`) has an open reference worker in the repository. AutoCAD (`.dwg`, `.dxf`) and Inventor (`.ipt`, `.iam`, `.idw`, `.ipn`, and its own `.dwg` and `.dxf`) need their separately distributed workers from the [downloads page](../workers/downloads.md). Any other system can be added with a custom worker.

??? question "Do I need an AI provider?"

    No. Without one, structured search, lexical retrieval, revision comparison, validation and BOM analysis all work. A chat provider adds natural-language search and the Ask Modelryx assistant; an embedding model adds semantic retrieval. See [AI providers](../get-started/configuration.md#ai).

??? question "Which CAD versions do the workers use?"

    The AutoCAD and Inventor workers are built for AutoCAD 2027 and Inventor 2027. The FreeCAD worker runs with FreeCAD 1.1.3 or 26.3; see [moving to 26.3](../workers/setup.md#freecad-version).

??? question "Can workers modify my CAD files?"

    Never the files you checked in. Workers process copies of immutable source snapshots. When a designer [edits a CAD value](../user-guide/05-change-a-design.md#edit-cad-values), the worker changes a copy, and the result becomes a new version or revision only after the designer has reviewed and confirmed it. Administrators can [switch editing off](../workers/setup.md#editing). The native source stays authoritative; only Modelryx publishes engineering records.

??? question "Where are my files stored?"

    In the persistent `object-data` Docker volume by default, or in an S3-compatible bucket with `MODELRYX_STORAGE_BACKEND=s3`. Metadata is in PostgreSQL (`postgres-data` volume).

## Setup problems { #setup }
??? question "Port 5432 is already in use"

    Rerun the helper with `-PostgresPort 5433`, or set `MODELRYX_POSTGRES_PORT` in `.env`. Another clone running Modelryx can also hold the ports; stop it or give each clone its own `COMPOSE_PROJECT_NAME`.

??? question "I changed .env but nothing changed"

    Run `docker compose up -d` to recreate the affected services. `docker compose restart` does not apply changed Compose environment variables.

??? question "I changed POSTGRES_PASSWORD and the API can't connect"

    The password is set when the database volume is first created. Changing the file does not change the existing database password; update it in PostgreSQL separately.

??? question "The frontend shows a CORS or sign-in error"

    Add the exact frontend origin, such as `http://192.168.1.20:5173`, to `MODELRYX_CORS_ORIGINS` and recreate the API. On the sign-in screen, enter the server address the browser can reach. For sign-in sessions, the web app and API must use the same host name.

??? question "/health/ready reports an outdated schema"

    Run the migrations (`python -m modelryx.migrate`, which the Compose `initialize-db` service runs on start). Back up first and stop `api` and `general-worker` during upgrades.

??? question "Should I run docker compose down -v to reset?"

    Only if you want to delete everything. `-v` removes the database and file volumes permanently. Use `docker compose down` for a normal stop.

## CAD worker problems { #workers }
??? question "My worker is running but files are not processed"

    Starting a worker does not register it. Add its URL under **Administration › Operations › Register server** and enable the registration.

??? question "My worker is online but gets no jobs after an update"

    Its capabilities changed. Select it under **Administration › Operations** and choose **Re-register**. See [updating workers](../workers/setup.md#update).

??? question "The worker shows as offline or unauthorized"

    Check that the URL you registered matches the origin in `MODELRYX_CAD_WORKER_KEYS` exactly (scheme, host and port), and that the worker's `Worker__ApiKey` is the same value. From Docker Desktop, use `host.docker.internal` rather than `localhost`, and make sure the worker listens on an address the container can reach.

??? question "Processing fails with "ambiguous" or multiple matching workers"

    Two enabled registrations match the same extension and CAD system. Disable one; Modelryx never picks between them arbitrarily.

??? question "Previews are missing for AutoCAD or Inventor files"

    The Windows workers convert previews through the STEP worker. Its key must be in `MODELRYX_STEP_WORKER_CLIENT_KEYS`, and the worker host must reach port 8080. If the worker is on another machine, set `MODELRYX_STEP_WORKER_BIND_ADDRESS` to a private interface on the Modelryx host, and use that address in the worker's `StepWorker__ServiceUrl`. **CAD server availability** shows the reason when a worker cannot reach the STEP worker.

??? question "Dimensions and tolerances on the 3D model are missing"

    They come from Inventor models and STEP AP242 files. Update the Modelryx server, the STEP worker and the Inventor worker, re-register the Inventor worker, and choose **Generate metadata & preview** on the revision. Assemblies need Inventor 2026 or later.

??? question "Edit CAD dimensions is missing in the More menu"

    It appears for designers on a working revision that nobody else has checked out, if the worker offers editing for that file. Re-register the worker, and generate the metadata of older revisions again. FreeCAD and Inventor parts and AutoCAD `.dwg` drawings can be edited; assemblies and `.dxf` files cannot.

??? question "Jobs fail with WORKER_UNAVAILABLE"

    The worker was off or not ready for longer than `MODELRYX_EXTERNAL_WORKER_READY_WAIT_SECONDS` (900 s by default). Check that the CAD application starts and is licensed on the worker host, and look at the worker's logs.

??? question "Open CAD File does not list my CAD system"

    Install the Local CAD Agent, register the preprocessor with the same worker ID, CAD system and extensions as the server registration, and restart the agent. The server must have an enabled registration for that worker, and the frontend origin must be allowed in the agent settings.

??? question "Open CAD File reports missing references"

    The preprocessor could not find referenced documents. Fix the paths in the CAD application (or project file) and try again; missing references block acceptance until repaired.

## Where to look { #logs }
```sh
docker compose ps
docker compose logs -f api
docker compose logs -f general-worker
docker compose logs -f db
```

Still stuck? Search or open an issue on [GitHub](https://github.com/Modelryx/Modelryx/issues). Report security concerns privately as described in the [security policy](https://github.com/Modelryx/Modelryx/blob/main/SECURITY_POLICY.md).
