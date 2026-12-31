# CAD worker setup

Install a native CAD worker on a Windows host with the CAD application, connect it to Modelryx with its own keys, register it, and install the matching preprocessor on each user's computer so **Open CAD File** works.

## How the pieces fit { #overview }
| Piece                  | Where it runs                                                  | What it does                                                                                                       |
|------------------------|----------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **Server worker**      | A Windows host with the CAD application installed and licensed | Receives job-scoped sources from Modelryx over HTTP, extracts metadata, and produces previews and derived outputs. |
| **STEP worker**        | The Modelryx Docker host                                       | Converts geometry exported by the CAD worker into browser previews.                                                |
| **Local CAD Agent**    | Each user's computer, on `127.0.0.1:47832`                     | Shows the native file dialog for **Open CAD File** and runs the installed preprocessor.                            |
| **Local preprocessor** | Each user's computer, registered with the agent                | Resolves references and packages the root document with its dependencies before upload.                            |

| Worker   | CAD system ID | Files                                             | Default port | Example origin from Docker Desktop |
|----------|---------------|---------------------------------------------------|--------------|------------------------------------|
| AutoCAD  | `autocad`     | `.dwg`, `.dxf`                                    | 5080         | `http://host.docker.internal:5080` |
| Inventor | `inventor`    | `.ipt`, `.iam`, `.idw`, `.ipn`, `.dwg`, `.dxf`    | 5091         | `http://host.docker.internal:5091` |
| FreeCAD  | `freecad`     | `.FCStd`                                          | 8090         | `http://host.docker.internal:8090` |

## Worker host requirements { #requirements }
These are for the AutoCAD and Inventor workers. The [FreeCAD worker](#freecad) runs in Docker instead.

- Windows x64 with AutoCAD 2027 or Inventor 2027 installed, activated and licensed for automation on that machine. Runtime licensing is the worker host's responsibility.
- The .NET 10 and ASP.NET Core 10 x64 Runtimes. Older worker versions used .NET 8, which no longer gets security fixes.
- Network access from the Modelryx general worker to the worker port, and from the worker to the STEP worker (port 8080) for preview conversion.
- For a worker on a different machine than Modelryx: a private network or TLS, and `MODELRYX_STEP_WORKER_BIND_ADDRESS` set to a private interface on the Modelryx host.

## 1. Generate keys { #keys }
On the Modelryx host, run the configuration helper with the workers you need:

```powershell
.\scripts\configure-project.ps1 -CadWorkers inventor,autocad
```

It adds the server side to `.env` (`MODELRYX_CAD_WORKER_KEYS`, `MODELRYX_STEP_WORKER_CLIENT_KEYS`) and writes each worker's lines to `.worker-keys/<worker>.env`. If the workers are not on the Docker Desktop host, add `-CadWorkerHost <host name or IP>`. Rerunning keeps existing keys.

The generated worker files look like this:

```dotenv
# .worker-keys/autocad.env
Worker__ApiKey=<key the server sends to this worker>
StepWorker__ApiKey=<key this worker sends to the STEP worker>

# .worker-keys/inventor.env
Worker__ApiKey=<key the server sends to this worker>
StepWorker__ApiKey=<key this worker sends to the STEP worker>
```

!!! note "Inventor heartbeat key"

    The helper still writes `MODELRYX_WORKER_HEARTBEAT_KEY` and `MODELRYX_STEP_WORKER_KEY` for Inventor. Only the old Inventor polling agent used them, and it has been removed. The current worker needs just the two keys above.

On Linux or macOS, generate each key with `python3 -c "import secrets; print(secrets.token_urlsafe(32))"` and fill in the same settings by hand, as shown on the [configuration page](../get-started/configuration.md#worker-keys).

Apply the server changes with `docker compose up -d`.

## 2. Install and start the worker { #install }
1.  Download the server worker package from the [downloads page](downloads.md) and extract it on the worker host.

2.  Copy `.env.example` to `.env` in the extracted folder and add the lines from `.worker-keys/<worker>.env`. Keep this file private.

3.  Check these settings in the worker's `.env`:

    | Setting | AutoCAD | Inventor |
    |---------|---------|----------|
    | `ASPNETCORE_URLS`, the address the worker listens on | `http://0.0.0.0:5080` | `http://127.0.0.1:5091`. If Modelryx in Docker Desktop shows the worker offline, use `http://0.0.0.0:5091` |
    | CAD program | `ContractWorker__CoreConsole`, the path of `accoreconsole.exe` | `MODELRYX_INVENTOR_EXE`, the path of `Inventor.exe` |
    | Data folder. Use an absolute path outside the version folder, so that an update keeps it | `ContractWorker__DataDirectory` | `Worker__DataDirectory` |
    | `StepWorker__ServiceUrl`, the STEP worker that makes 3D previews | `http://127.0.0.1:8080`, or the address in `MODELRYX_STEP_WORKER_BIND_ADDRESS` | The same |

    The workers use plain HTTP. When one listens on more than `127.0.0.1`, let only the Modelryx server through the Windows firewall.

4.  Start the worker. For Inventor, use a Windows session dedicated to the worker, and complete any license or first-run prompts in it.

    ```powershell
    .\scripts\start-autocad-server.ps1     # AutoCAD
    .\scripts\start-inventor-server.ps1    # Inventor
    ```

    The script warns when the STEP worker does not answer or refuses the key. The `.env` file is read again on every start.

5.  Check the worker from the Modelryx host, with port 5080 for AutoCAD or 5091 for Inventor. `/ready` answers 503 until the first check of the CAD program is done:

    ```sh
    curl http://<worker-host>:5091/health
    curl http://<worker-host>:5091/ready
    ```

!!! note "Starting is not registering"

    A running worker is not used until you register it in Modelryx in the next step.

## 3. Register the worker in Modelryx { #register }
1.  Sign in as an administrator, open **Administration › Operations** and select **Register server**.
2.  Enter the worker URL, for example `http://host.docker.internal:5091`. It must match the origin in `MODELRYX_CAD_WORKER_KEYS` exactly.
3.  Choose a worker ID (lowercase, for example `inventor` or `autocad`) and enable the registration. Modelryx fetches and caches the worker's capabilities.
4.  Check that the worker shows as online under **CAD server availability**. The list also shows the installed CAD version, and says when an AutoCAD or Inventor worker cannot reach the STEP worker, so that 3D previews would be missing.

Modelryx selects a worker by enabled registration, file extension and CAD system. If two enabled registrations match the same file, processing fails as ambiguous instead of picking one. AutoCAD and other systems can share `.dwg`/`.dxf`; the CAD system chosen in the file dialog decides.

## 4. Set up user computers { #client }
Each user who opens native CAD files from the browser needs the Local CAD Agent and the matching preprocessor. From a Modelryx checkout on that computer:

```powershell
# Install the agent (prebuilt in a release package; source installs need the .NET 10 SDK)
.\local_cad_agent\install-windows.ps1 -AllowedOrigins https://modelryx.example.com

# Register the preprocessor, from the folder of the extracted preprocessor package
.\register-preprocessor.ps1 -WorkerId inventor
```

- `-WorkerId` must be the worker ID from step 3, for example `inventor` or `autocad`.
- Keep the complete extracted folder together, not just the main executable.
- The AutoCAD and Inventor preprocessors use the CAD application on the user's computer to find references, so it must be installed there, with the .NET 10 x64 Runtime. AutoCAD LT alone is not enough.
- If AutoCAD is not in its default folder, set `MODELRYX_AUTOCAD_CORE_CONSOLE` for the agent.
- Restart the Local CAD Agent after registering. Reinstalling the agent keeps registered preprocessors and allowed origins.
- For LAN or production use, allow the exact frontend origin in both the agent and `MODELRYX_CORS_ORIGINS`.

## 5. Verify end to end { #verify }
1.  In the browser, open the check-in workflow and click **Open CAD File**.
2.  Choose the CAD system and select a part. Dependency analysis should complete and fill the file list. Fix any missing references before uploading.
3.  Commit the upload and watch the processing job. It should finish with metadata, a 3D preview and, for drawings, a PDF.
4.  Try an assembly with repeated and nested components and confirm the BOM review shows the expected occurrences.

Health and an online status card prove the service is reachable, not that native licensing or extraction is correct. Qualify representative files before relying on a worker.

## What each worker delivers { #results }
| Result | FreeCAD | Inventor | AutoCAD |
|--------|---------|----------|---------|
| 3D preview | Parts and assemblies | Parts and assemblies | Drawings with solids, surfaces or meshes, in the colors of the drawing |
| Drawing PDF | Drawing pages in the file, also those inside a part or assembly | Drawings, and drawings that belong to a part or assembly | 2D drawings |
| Metadata | Material, mass, features, holes, sketches and parameters | Material, mass, features, all filled-in iProperties, and parameters | Title block, dimensions, tolerances, notes, layers, blocks and Xrefs |
| [Dimensions and tolerances on the 3D model](../user-guide/04-revision-workspace.md#pmi) | No | Yes, for assemblies with Inventor 2026 or later | No |
| STEP file to download | Every part and assembly | No | No |
| Configurations | A row of the configuration table | Model states | No |
| [CAD edits](#editing) | Dimensions and material of parts, new parts, automatic drawings | Parameters and material of parts | Title block values and parameters of `.dwg` drawings |

## CAD editing { #editing }
Designers can change values in the CAD file from Modelryx. The worker makes the change in a copy, rebuilds and checks it, and nothing reaches the item until the designer reviews and saves the result. [Edit CAD values from Modelryx](../user-guide/05-change-a-design.md#edit-cad-values) shows how it works for users.

Editing is **on by default** in the server and in all three workers. To switch it off, set the value to `false`:

| Where | Setting |
|-------|---------|
| Modelryx server, for every CAD system | `MODELRYX_CAD_EDITING_ENABLED` |
| FreeCAD worker | `MODELRYX_FREECAD_EDITING_ENABLED` |
| Inventor worker | `Worker__Editing__Enabled` |
| AutoCAD worker | `ContractWorker__Editing__Enabled` |

Restart the worker and [re-register it](#update) after changing its setting.

## Updating workers { #update }
1.  **Update the Modelryx server first**, together with its STEP worker. The current workers send metadata in the PartMetadata 2.0 format, which an older server does not accept. The server accepts both 1.0 and 2.0, so the workers can follow one at a time.
2.  Wait until the worker has no active jobs. Keep the previous package and back up the data folder.
3.  Install the new version and start it with the same `.env`. If it moved from .NET 8, install the .NET 10 runtimes first.
4.  Under **Administration › Operations**, select the worker and choose **Re-register**. Until you do this, Modelryx may send no jobs to a worker whose capabilities changed, and does not offer its new functions.
5.  Update the preprocessor on each user's computer, and the Local CAD Agent if it still runs on .NET 8.
6.  Existing revisions keep their earlier results. Choose **More › Generate metadata & preview** on a revision to process it with the new worker.

!!! note "Comparing drawings from before and after the update"

    Earlier AutoCAD and Inventor workers reported angles in the wrong unit, and AutoCAD wrong sheet sizes and some dimensions twice. A comparison between a revision processed before and one processed after the update can show these corrections as changes. Process both again to compare them.

## Rotating keys { #rotate }
Heartbeat keys can be a JSON list and FreeCAD and SDK workers accept comma-separated `MODELRYX_WORKER_API_KEYS`, so you can add a new key, restart, switch the server's value and then remove the old key. Moving from the legacy `MODELRYX_INTERNAL_WORKER_KEY` works the same way; see [upgrading from the shared key](https://github.com/Modelryx/Modelryx/blob/main/docs/security/worker-security.md#upgrading-from-the-shared-key).

## FreeCAD worker { #freecad }
FreeCAD ships in the repository as the open reference worker and runs in Docker:

```powershell
Copy-Item workers/freecad/.env.example workers/freecad/.env
# Set MODELRYX_WORKER_API_KEYS in workers/freecad/.env to the server's key for this URL
.\workers\freecad\scripts\start-freecad-server.ps1 -ListenAddress 0.0.0.0
```

Register `http://host.docker.internal:8090` with the worker ID `freecad` under **Administration › Operations › Register server**. For Open CAD File, build and register the FreeCAD preprocessor on each user's computer. Building needs the .NET 10 SDK; the finished folder `workers/freecad/artifacts/preprocessor` can be copied to the other computers, which need FreeCAD but no .NET:

```powershell
.\local_cad_agent\install-windows.ps1
.\workers\freecad\scripts\build-preprocessor.ps1
.\workers\freecad\scripts\register-preprocessor.ps1 -WorkerId freecad
```

### Settings { #freecad-settings }
Change these in `workers/freecad/.env` and run the start script again:

| Setting | Default | Meaning |
|---------|---------|---------|
| `MODELRYX_FREECAD_VERSION` | `1.1.3` | FreeCAD version of the worker, `1.1.3` or `26.3` |
| `MODELRYX_FREECAD_EDITING_ENABLED` | `true` | Allow [CAD edits](#editing). Re-register the worker after changing it |
| `MODELRYX_FREECAD_STEP_ENABLED` | `true` | Make a STEP file of every part and assembly. Re-register the worker after changing it |
| `MODELRYX_FREECAD_DRAWING_PROJECTION` | `third` | Views of automatic drawings: `third` angle (US, Canada) or `first` angle (Europe) |
| `MODELRYX_FREECAD_MEMORY_LIMIT` | `8g` | Memory for the worker |

### Moving to FreeCAD 26.3 { #freecad-version }
- Install 26.3 on all designers' computers at the same time. An edited part is saved in the format of the worker, and an older FreeCAD can lose features of such a file.
- Do not go back to 1.1.3 after parts were saved with 26.3. The older worker refuses to edit them.
- **Open CAD File** uses the installed FreeCAD that saved the file, or the next newer one.

The worker converts one file at a time, and further jobs wait in Modelryx. To share the work, start more workers and register each one with its own ID.

See the [FreeCAD worker README](https://github.com/Modelryx/Modelryx/blob/main/workers/freecad/README.md) for details.
