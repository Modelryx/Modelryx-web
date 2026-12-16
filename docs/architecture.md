# Architecture

Modelryx is a browser application backed by a modular FastAPI server. PostgreSQL and object storage hold the authoritative product state, background workers run durable processing jobs, and native CAD runs in separate, independently deployed workers.

## System overview { #overview }
![Modelryx system overview: the web app and Local CAD Agent on the user's computer, the API, general workers and PostgreSQL in Docker Compose, and the STEP worker, external CAD workers and optional AI provider](assets/images/architecture.svg)

The web app talks to the API. For **Open CAD File**, it also asks the Local CAD Agent on the same
computer to resolve references and package the files, then uploads them to the API. The API
records jobs in PostgreSQL; the general workers pick them up and call the STEP worker and the
external CAD workers. The Windows CAD workers can convert previews through the STEP worker. The AI
provider is optional.

The server is a modular monolith: API modules share one application, domain model and database transaction boundary. CAD execution is distributed because native engines each have their own runtime, licensing, operating system and failure-isolation needs.

## Components { #components }
| Component                           | Directory             | Responsibility                                                                                                                                                                                               |
|-------------------------------------|-----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Frontend                            | `front/`              | React/TypeScript single-page app: Items and revisions, staging and uploads, administration, search, PDF preview and the Three.js 3D viewer. It never talks to the database, storage or CAD workers directly. |
| API server                          | `server/`             | FastAPI application: authentication, authorization, engineering records, workflows, orchestration and the REST API.                                                                                          |
| General worker                      | `server/`             | Claims durable processing jobs from PostgreSQL, calls STEP and external CAD workers, validates and publishes results. Multiple slots and replicas are supported.                                             |
| STEP worker                         | `workers/step/`       | Authenticated geometry and metadata service for neutral STEP files.                                                                                                                                          |
| FreeCAD worker                      | `workers/freecad/`    | Reference external worker for `.FCStd`, plus its local preprocessor.                                                                                                                                         |
| Worker SDK                          | `worker-sdk/`         | Native worker HTTP contract (OpenAPI), manifest validation and a conformance probe.                                                                                                                          |
| Local CAD Agent                     | `local_cad_agent/`    | .NET loopback service on each user's computer: native file dialog and dispatch to installed preprocessors for **Open CAD File**.                                                                             |
| AutoCAD, Inventor and other workers | Separate repositories | Proprietary Windows services that wrap each vendor's runtime. See [downloads](workers/downloads.md).                                                                                                               |

## Product data model { #data-model }
```sh
Item
  └─ Revision
       └─ Revision content snapshot
            └─ Revision–Artifact relations
                 └─ Artifact
                      └─ verified file content

Item or Revision
  └─ attachment / Additional File
       └─ immutable versions

Revision
  ├─ metadata extractions
  ├─ BOM views and relationships
  ├─ processing jobs
  └─ approvals and comparison
```

An **Item** is the stable business identity. A **Revision** represents an engineering configuration. **Content snapshots** preserve immutable, committed file membership, and **Artifacts** are typed, verified files such as native sources, previews, GLB geometry and drawing PDFs.

## How CAD processing works { #processing-flow }
1.  **Select and package.** In the browser, **Open CAD File** asks the Local CAD Agent to show a native file dialog. The matching local preprocessor resolves references and packages the root document with its dependencies.
2.  **Stage and commit.** The browser uploads the package to Modelryx, which verifies hashes and sizes, checks for duplicates and commits an immutable content snapshot.
3.  **Dispatch.** A general worker claims the processing job and selects a worker by enabled registration, source extension and CAD system. Ambiguous matches are errors.
4.  **Extract.** The external worker reconstructs the package, runs the native CAD runtime in a disposable process and produces a native snapshot, PartMetadata, a model preview and optional GLB, PDF or bundle outputs.
5.  **Validate and publish.** Modelryx downloads job-scoped outputs, checks identities, hashes, sizes, media types and schemas, then publishes Artifacts, metadata and BOM evidence for review.

!!! note "The governing boundary"

    CAD services extract native evidence and generate representations. Modelryx validates and publishes engineering records. A worker can never allocate Item numbers, choose a Revision, approve content or write Modelryx tables or storage.

## Persistence { #persistence }
**PostgreSQL** is the system of record for users, configuration, Items, Revisions, Artifacts, snapshots, jobs, metadata, BOMs, approvals, audit events, search documents and AI knowledge. Alembic migrations create and upgrade the schema (`python -m modelryx.migrate`); downgrades are not supported. **pgvector** backs semantic search when embeddings are configured.

**Object storage** holds file content behind a storage abstraction, either the local `object-data` volume or an S3-compatible bucket. Content becomes readable only after verification of SHA-256, size and snapshot membership. Worker-local job workspaces are bounded operational state, not product data.

## Security boundaries { #security }
- Users authenticate with JWT bearer tokens; the web app keeps a short-lived access token in memory and renews it through an HttpOnly refresh cookie.
- Workers authenticate with per-worker, per-direction keys in `X-Modelryx-Worker-Key`. Worker keys and user tokens are never interchangeable.
- External workers need no database credentials and no access to the object volume; they receive job-scoped sources over HTTP.
- The Local CAD Agent only accepts configured browser origins on loopback, and local preprocessors need no worker key.

Read more in the [platform architecture](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/platform-architecture.md) and [CAD processing framework](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/cad-processing-framework.md) documents.
