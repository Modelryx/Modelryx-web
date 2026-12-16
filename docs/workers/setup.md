# CAD worker setup

Install a native CAD worker on a Windows host with the CAD application, connect it to Modelryx with its own keys, register it, and install the matching preprocessor on each user's computer so **Open CAD File** works.

## How the pieces fit { #overview }
| Piece                  | Where it runs                                                  | What it does                                                                                                       |
|------------------------|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **Server worker**      | A Windows host with the CAD application installed and licensed | Receives job-scoped sources from Modelryx over HTTP, extracts metadata, and produces previews and derived outputs. |
| **STEP worker**        | The Modelryx Docker host                                       | Converts geometry exported by the CAD worker into browser previews.                                                |
| **Local CAD Agent**    | Each user's computer, on `127.0.0.1:47832`                     | Shows the native file dialog for **Open CAD File** and runs the installed preprocessor.                            |
| **Local preprocessor** | Each user's computer, registered with the agent                | Resolves references and packages the root document with its dependencies before upload.                            |

| Worker     | CAD system ID | Default port | Example origin from Docker Desktop | Heartbeats       |
|------------|---------------|--------------|------------------------------------|------------------|
| AutoCAD    | `autocad`     | 5080         | `http://host.docker.internal:5080` | No               |
| Inventor   | `inventor`    | 5091         | `http://host.docker.internal:5091` | Yes (`INVENTOR`) |
| Solid Edge | `solidedge`   | 5092         | `http://host.docker.internal:5092` | No               |
| SOLIDWORKS | `solidworks`  | 5093         | `http://host.docker.internal:5093` | No               |
| Siemens NX | `nx`          | 5094         | `http://host.docker.internal:5094` | No               |
| FreeCAD    | `freecad`     | 8090         | `http://host.docker.internal:8090` | No               |

## Worker host requirements { #requirements }
- Windows x64 with the CAD application installed and licensed for automation on that machine. Runtime licensing is the worker host's responsibility.
- Network access from the Modelryx general worker to the worker port, and from the worker to the STEP worker (port 8080) for preview conversion.
- For a worker on a different machine than Modelryx: a private network or TLS, and `MODELRYX_STEP_WORKER_BIND_ADDRESS` set to a private interface on the Modelryx host.

## 1. Generate keys { #keys }
On the Modelryx host, run the configuration helper with the workers you need:

```powershell
.\scripts\configure-project.ps1 -CadWorkers inventor,autocad
```

It adds the server side to `.env` (`MODELRYX_CAD_WORKER_KEYS`, `MODELRYX_STEP_WORKER_CLIENT_KEYS` and, for Inventor, `MODELRYX_WORKER_HEARTBEAT_KEYS`) and writes each worker's lines to `.worker-keys/<worker>.env`. If the workers are not on the Docker Desktop host, add `-CadWorkerHost <host name or IP>`. Rerunning keeps existing keys.

The generated worker files look like this:

```dotenv
# .worker-keys/autocad.env
Worker__ApiKey=<key the server sends to this worker>
StepWorker__ApiKey=<key this worker sends to the STEP worker>

# .worker-keys/inventor.env
Worker__ApiKey=<key the server sends to this worker>
StepWorker__ApiKey=<key this worker sends to the STEP worker>
MODELRYX_WORKER_HEARTBEAT_KEY=<key for heartbeats to the server>
MODELRYX_STEP_WORKER_KEY=<same value as StepWorker__ApiKey>
```

On Linux or macOS, generate each key with `python3 -c "import secrets; print(secrets.token_urlsafe(32))"` and fill in the same settings by hand, as shown on the [configuration page](../get-started/configuration.md#worker-keys).

Apply the server changes with `docker compose up -d`.

## 2. Install and start the worker { #install }
1.  Download the server worker package from the [downloads page](downloads.md) and extract it on the worker host.

2.  Copy the lines from `.worker-keys/<worker>.env` into the worker's own `.env` (or set them as environment variables). Keep this file private.

3.  Point the worker at the STEP worker and, for Inventor, at the Modelryx server, using addresses the worker host can reach. Follow the README in the package for the exact setting names.

4.  Start the worker, then check it from the Modelryx host:

    ```sh
    curl http://<worker-host>:5091/health
    curl http://<worker-host>:5091/ready
    ```

!!! note "Starting is not registering"

    A running worker is not used until you register it in Modelryx in the next step.

## 3. Register the worker in Modelryx { #register }
1.  Sign in as an administrator and open **Administrator › External CAD Workers**.
2.  Add the worker URL, for example `http://host.docker.internal:5091`. It must match the origin in `MODELRYX_CAD_WORKER_KEYS` exactly.
3.  Choose a worker ID (lowercase, for example `inventor` or `autocad`) and enable the registration. Modelryx fetches and caches the worker's capabilities.
4.  Check that the worker shows as online on the operations status page.

Modelryx selects a worker by enabled registration, file extension and CAD system. If two enabled registrations match the same file, processing fails as ambiguous instead of picking one. AutoCAD and other systems can share `.dwg`/`.dxf`; the CAD system chosen in the file dialog decides. Re-register after updating a worker whose capabilities changed.

## 4. Set up user computers { #client }
Each user who opens native CAD files from the browser needs the Local CAD Agent and the matching preprocessor. From a Modelryx checkout on that computer:

```powershell
# Install the agent (prebuilt in a release package; source installs need the .NET 8 SDK)
.\local_cad_agent\install-windows.ps1 -AllowedOrigins https://modelryx.example.com

# Register the preprocessor from the downloaded package
& "$env:LOCALAPPDATA\Modelryx\LocalCadAgent\app\register-preprocessor.ps1" `
  -WorkerId inventor -CadSystem inventor -Version 1.0.0 `
  -Extensions .ipt,.iam `
  -SourceDirectory C:\Downloads\inventor-preprocessor `
  -Executable <executable name from the package>
```

- `-WorkerId`, `-CadSystem` and `-Extensions` must match the server registration.
- Copy the complete executable distribution, not just the main executable.
- Most preprocessors open documents with the locally installed CAD application to resolve references, so the user's computer usually needs it too. Check the package README.
- Restart the Local CAD Agent after registering. Reinstalling the agent keeps registered preprocessors and allowed origins.
- For LAN or production use, allow the exact frontend origin in both the agent and `MODELRYX_CORS_ORIGINS`.

## 5. Verify end to end { #verify }
1.  In the browser, open the check-in workflow and click **Open CAD File**.
2.  Choose the CAD system and select a part. Dependency analysis should complete and fill the file list. Fix any missing references before uploading.
3.  Commit the upload and watch the processing job. It should finish with metadata, a 3D preview and, for drawings, a PDF.
4.  Try an assembly with repeated and nested components and confirm the BOM review shows the expected occurrences.

Health and an online status card prove the service is reachable, not that native licensing or extraction is correct. Qualify representative files before relying on a worker.

## Rotating keys { #rotate }
Heartbeat keys can be a JSON list and FreeCAD and SDK workers accept comma-separated `MODELRYX_WORKER_API_KEYS`, so you can add a new key, restart, switch the server's value and then remove the old key. Moving from the legacy `MODELRYX_INTERNAL_WORKER_KEY` works the same way; see [upgrading from the shared key](https://github.com/Modelryx/Modelryx/blob/main/docs/security/worker-security.md#upgrading-from-the-shared-key).

## FreeCAD worker { #freecad }
FreeCAD ships in the repository as the open reference worker and runs in Docker:

```powershell
Copy-Item workers/freecad/.env.example workers/freecad/.env
# Set MODELRYX_WORKER_API_KEYS in workers/freecad/.env to the server's key for this URL
.\workers\freecad\scripts\start-freecad-server.ps1 -ListenAddress 0.0.0.0
```

Register `http://host.docker.internal:8090` under **External CAD Workers**. For Open CAD File, build and register the FreeCAD preprocessor on each user's computer:

```powershell
.\local_cad_agent\install-windows.ps1
.\workers\freecad\scripts\build-preprocessor.ps1
.\workers\freecad\scripts\register-preprocessor.ps1 -WorkerId freecad
```

See the [FreeCAD worker README](https://github.com/Modelryx/Modelryx/blob/main/workers/freecad/README.md) for details.
