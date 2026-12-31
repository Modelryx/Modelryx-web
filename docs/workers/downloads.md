# Downloads

Native CAD worker packages for Modelryx. Each worker has a **server worker** for the Windows host
that runs the CAD application, and a **local preprocessor** for users' computers so they can
open native files from the browser.

## CAD worker packages { #workers }
<div id="worker-downloads" class="dl-grid">
<p>Enable JavaScript to see the download list, or open <a href="https://github.com/Modelryx/Modelryx/releases">GitHub releases</a>.</p>
</div>

All published packages are also listed on
[GitHub releases](https://github.com/Modelryx/Modelryx/releases). Verify the SHA-256 checksum of a
download before installing it:

```powershell
Get-FileHash .\modelryx-inventor-worker.zip -Algorithm SHA256
```

## After downloading { #install }
1. Generate keys for the worker on the Modelryx host with
   `scripts/configure-project.ps1 -CadWorkers autocad,inventor`.
2. Install the server worker on a Windows host with the CAD application, copy in its keys and
   start it.
3. Register the worker URL under **Administration › Operations › Register server**.
4. Install the Local CAD Agent and register the preprocessor on each user's computer.

The full walkthrough is on the [worker setup](setup.md) page.

## Requirements

The AutoCAD and Inventor workers are built for **AutoCAD 2027** and **Inventor 2027** on Windows x64
and need the .NET 10 and ASP.NET Core 10 x64 Runtimes. The preprocessors need the CAD application and
the .NET 10 x64 Runtime on each user's computer. Update the Modelryx server before the workers; see
[updating workers](setup.md#update).

## Modelryx platform { #platform }
The platform itself (API, general worker, STEP worker, web app and the FreeCAD reference worker)
is built from source with Docker Compose. See [Install Modelryx](../get-started/install.md).

<div class="grid cards" markdown>

-   :material-folder-zip-outline: **[Source code (.zip)](https://github.com/Modelryx/Modelryx/archive/refs/heads/main.zip)**

    ---

    Latest `main` branch of the Modelryx repository.

-   :material-monitor-arrow-down: **[Local CAD Agent](https://github.com/Modelryx/Modelryx/tree/main/local_cad_agent)**

    ---

    Install from the repository with `install-windows.ps1` or `install-linux.sh`.

-   :material-puzzle-outline: **[Worker SDK](https://github.com/Modelryx/Modelryx/tree/main/worker-sdk)**

    ---

    Contract, OpenAPI definition and conformance probe for building your own worker.

</div>

## Other CAD systems

Workers are published for AutoCAD and Inventor, and FreeCAD has an open reference worker. To
connect another CAD system, build a worker with the [CAD worker guide](build-a-worker.md).

## Licensing { #licensing }
CAD worker packages drive commercial CAD applications that you license separately from their
vendors. Modelryx does not include or redistribute any vendor runtime. Autodesk, AutoCAD and
Inventor are trademarks of Autodesk, Inc.; Modelryx is not affiliated with or endorsed by Autodesk.
