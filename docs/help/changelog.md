# Changelog

Highlights from the unreleased development series (0.1.0). The complete list is in [changelog.md](https://github.com/Modelryx/Modelryx/blob/main/changelog.md).

## Unreleased { #unreleased }
### Upgrade notes { #upgrade }

Read these before you update an existing installation.

1. **Make a backup.** A database migration converts stored metadata to PartMetadata 2.0 and cannot be undone.
2. **Check your `.env`.** Settings that Docker ignored before, such as the largest upload and how long a checkout lasts, now take effect.
3. **Update the server and the STEP worker first**, then the FreeCAD, Inventor and AutoCAD workers.
4. **Install the .NET 10 runtimes** for the Inventor and AutoCAD workers and their preprocessors, and install the Local CAD Agent again on each computer.
5. **Re-register each worker** under **Administration › Operations**.
6. **Generate metadata & preview** again for revisions that should get the new results.

[Updating workers](../workers/setup.md#update) has the details.

### CAD workers

#### All workers

- **CAD editing is on by default** for FreeCAD and Inventor parts and AutoCAD drawings. See [Edit CAD values](../user-guide/05-change-a-design.md#edit-cad-values).
- **PartMetadata 2.0**: one metadata format for parts, assemblies and drawings from every worker.
- **CAD server availability** shows the installed CAD version, and says when an AutoCAD or Inventor worker cannot reach the STEP worker.
- **Jobs wait** for a worker that is off or busy, by default up to 15 minutes when it is off, and a failed job shows the reason that the worker gave.

#### FreeCAD

- **FreeCAD 26.3** is supported next to 1.1.3.
- **STEP files** of every part and assembly.
- **New parts from a description** in Ask Modelryx, with an AI provider.
- **Automatic drawings** of parts, with views, overall size, holes, slots, pockets and radii.
- **Configurations**: choose the row of a configuration table that the preview and metadata show.
- **Drawing pages** inside a part or assembly are shown with its 3D preview.
- **Holes** drawn in the sketch of a pad or pocket are found, also when a pattern or mirror copies them.
- Drawing PDFs show the views of the model, and edited parts keep their colors and hidden objects.

#### Inventor

- **Dimensions and tolerances on the 3D model (PMI)**, with the views that the designer published and their half sections.
- **All filled-in iProperties and parameters** are read, also custom ones. On Inventor 2027, both lists could be missing before.
- **Angles on drawings** are in degrees, and annotations keep their IDs when others are added.
- **.NET 10**, and Inventor is found through the Windows registry.
- The old polling agent is removed. Use `start-inventor-server.ps1`.

#### AutoCAD

- **3D previews** have the colors of the drawing, the edges that AutoCAD knows and rounder curves, and leave out invisible, frozen and switched-off shapes.
- **Drawing metadata**: correct sheet sizes and angles, no duplicate dimensions, and tolerances and tolerance frames are read.
- **.NET 10**, as AutoCAD 2027 uses.

Both Windows workers also try a 3D preview again while the STEP worker is busy or unreachable, read `.env` again on every start, and no longer repeat an old conversion failure when the same file is processed again.

### Added

- **3D review tools**: section and exploded views, saved views, notes on the model, coloring by data, clash check, a view cube and comparison colors. See [Review tools](../user-guide/04-revision-workspace.md#review-tools).
- **Ask Modelryx controls the 3D view**, for example "cut through the bearing" or "color by release state".
- **Drawing viewer** with zoom, page navigation and text search.
- **Standard parts library** with classes, attributes, suggestions, import of lists and reuse hints. See [Standard parts](../user-guide/02-find-items.md#standard-parts).
- **Export** of BOMs and the Library list as Excel or CSV files.
- **Warning before a release** when components of an assembly are still in work.
- **Daily backups** with encrypted copies, restore tests and alerts. See [Daily backups](../get-started/configuration.md#backups).
- **HTTPS for other computers** with `compose.https.yaml`. See [HTTPS](../get-started/configuration.md#https).
- **Streamed Ask Modelryx answers.** The assistant shows what it is doing and streams the answer as it is written; **Stop** cancels the question.
- **Follow-up questions** such as "Now only the released ones" refine the previous answer in the same conversation.
- **One Ask Modelryx assistant on every page**, with conversation history and support for historical content versions.
- **Web app sign-in sessions** with short-lived in-memory access tokens and rotating HttpOnly refresh cookies.
- **Security headers** on the API and the built web app.
- **Database connection budgets** sized to the deployment.
- **Sign-in throttling** per client address and per account.
- **Parallel general worker** with job slots, a knowledge refresh lane and multi-replica support.
- **Per-worker keys for Windows CAD workers** (Inventor, AutoCAD) generated by `configure-project.ps1 -CadWorkers`.
- **Backup and restore** with `scripts/modelryx_backup.py`, including restore drills.
- **Alembic schema migrations** through `python -m modelryx.migrate`.

### Changed

- The **Local CAD Agent** and the FreeCAD preprocessor use .NET 10.
- Released revisions and their files can no longer be changed through the API, and saving a CAD edit keeps the other files and the BOM of the revision.
- Worker credentials are per worker and per direction. The legacy shared key keeps working while set.
- Compose publishes the API and STEP worker on `127.0.0.1` by default. Installs that relied on remote access to ports 8000/8080 must set the bind addresses.
- The assistant offers clickable suggestions instead of rejecting questions it cannot route.

### Limitations

- A public release version and date have not been assigned yet.

## CAD worker packages { #workers }
Release notes for the AutoCAD and Inventor workers are linked from each package on the [downloads page](../workers/downloads.md) once they are published.
