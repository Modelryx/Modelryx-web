# Architecture

Modelryx is a browser application backed by a modular FastAPI server. PostgreSQL and object storage hold the authoritative product state, background workers run durable processing jobs, and native CAD runs in separate, independently deployed workers.

## System overview { #overview }
![](data:image/svg+xml;base64,PHN2ZyB2aWV3Ym94PSIwIDAgODYwIDQzMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBmb250LWZhbWlseT0ic3lzdGVtLXVpLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjEyLjUiPgogIDxkZWZzPgogICAgPG1hcmtlciBpZD0iYXJyb3ciIHZpZXdib3g9IjAgMCAxMCAxMCIgcmVmeD0iOSIgcmVmeT0iNSIgbWFya2Vyd2lkdGg9IjciIG1hcmtlcmhlaWdodD0iNyIgb3JpZW50PSJhdXRvLXN0YXJ0LXJldmVyc2UiPjxwYXRoIGQ9Ik0wIDAgMTAgNSAwIDEweiIgZmlsbD0iIzdhODY5ZSI+PC9wYXRoPjwvbWFya2VyPgogIDwvZGVmcz4KICA8ZyBzdHJva2U9IiM3YTg2OWUiIHN0cm9rZS13aWR0aD0iMS41IiBmaWxsPSJub25lIiBtYXJrZXItZW5kPSJ1cmwoI2Fycm93KSI+CiAgICA8cGF0aCBkPSJNMTkwIDc1IEgzMDAiPjwvcGF0aD4KICAgIDxwYXRoIGQ9Ik0xOTAgMTg1IEgzMDAiPjwvcGF0aD4KICAgIDxwYXRoIGQ9Ik00MzAgMjAwIFYyMzAiPjwvcGF0aD4KICAgIDxwYXRoIGQ9Ik01MDAgMjAwIFYyMzAiPjwvcGF0aD4KICAgIDxwYXRoIGQ9Ik01NDAgNzUgSDY1MCI+PC9wYXRoPgogICAgPHBhdGggZD0iTTQzMCAzMDAgVjM0MCI+PC9wYXRoPgogICAgPHBhdGggZD0iTTU0MCAyNzAgSDY1MCI+PC9wYXRoPgogICAgPHBhdGggZD0iTTU0MCAyOTAgSDU3MCBWMzgwIEg2NDAiPjwvcGF0aD4KICA8L2c+CiAgPGc+CiAgICA8cmVjdCB4PSIyMCIgeT0iNDAiIHdpZHRoPSIxNzAiIGhlaWdodD0iNzAiIHJ4PSIxMCIgZmlsbD0iIzI4NjdmZiI+PC9yZWN0PgogICAgPHRleHQgeD0iMTA1IiB5PSI3MCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjYwMCI+UmVhY3QgZnJvbnRlbmQ8L3RleHQ+CiAgICA8dGV4dCB4PSIxMDUiIHk9IjkwIiBmaWxsPSIjZGJlNmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4zRCB2aWV3ZXIgwrcgOjUxNzM8L3RleHQ+CgogICAgPHJlY3QgeD0iMjAiIHk9IjE1MCIgd2lkdGg9IjE3MCIgaGVpZ2h0PSI3MCIgcng9IjEwIiBmaWxsPSIjNTljOWZmIj48L3JlY3Q+CiAgICA8dGV4dCB4PSIxMDUiIHk9IjE4MCIgZmlsbD0iIzBiMWI0ZCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjYwMCI+TG9jYWwgQ0FEIEFnZW50PC90ZXh0PgogICAgPHRleHQgeD0iMTA1IiB5PSIyMDAiIGZpbGw9IiMwYjFiNGQiIHRleHQtYW5jaG9yPSJtaWRkbGUiPisgcHJlcHJvY2Vzc29ycyDCtyA6NDc4MzI8L3RleHQ+CgogICAgPHJlY3QgeD0iMzAwIiB5PSIzMCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSIxNzAiIHJ4PSIxMCIgZmlsbD0iIzEyNGRlNSI+PC9yZWN0PgogICAgPHRleHQgeD0iNDIwIiB5PSI4MCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjYwMCI+TW9kZWxyeXggRmFzdEFQSSBzZXJ2ZXIgOjgwMDA8L3RleHQ+CiAgICA8dGV4dCB4PSI0MjAiIHk9IjExMCIgZmlsbD0iI2RiZTZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+YXV0aCDCtyBJdGVtcyBhbmQgUmV2aXNpb25zPC90ZXh0PgogICAgPHRleHQgeD0iNDIwIiB5PSIxMzIiIGZpbGw9IiNkYmU2ZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPnN0YWdpbmcgwrcgcHVibGljYXRpb24gwrcgQk9NPC90ZXh0PgogICAgPHRleHQgeD0iNDIwIiB5PSIxNTQiIGZpbGw9IiNkYmU2ZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPnNlYXJjaCDCtyBhcHByb3ZhbHMgwrcgQUk8L3RleHQ+CgogICAgPHJlY3QgeD0iNjUwIiB5PSI0MCIgd2lkdGg9IjE5MCIgaGVpZ2h0PSI3MCIgcng9IjEwIiBmaWxsPSJub25lIiBzdHJva2U9IiM3YTg2OWUiIHN0cm9rZS1kYXNoYXJyYXk9IjUgNCI+PC9yZWN0PgogICAgPHRleHQgeD0iNzQ1IiB5PSI3MCIgZmlsbD0iY3VycmVudENvbG9yIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iNjAwIj5BSSBwcm92aWRlcjwvdGV4dD4KICAgIDx0ZXh0IHg9Ijc0NSIgeT0iOTAiIGZpbGw9ImN1cnJlbnRDb2xvciIgdGV4dC1hbmNob3I9Im1pZGRsZSIgb3BhY2l0eT0iMC43Ij5vcHRpb25hbDwvdGV4dD4KCiAgICA8cmVjdCB4PSIzMDAiIHk9IjIzMCIgd2lkdGg9IjI0MCIgaGVpZ2h0PSI3MCIgcng9IjEwIiBmaWxsPSIjMGIxYjRkIj48L3JlY3Q+CiAgICA8dGV4dCB4PSI0MjAiIHk9IjI2MCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjYwMCI+R2VuZXJhbCB3b3JrZXIocyk8L3RleHQ+CiAgICA8dGV4dCB4PSI0MjAiIHk9IjI4MCIgZmlsbD0iI2I5YzZlOCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+ZHVyYWJsZSBqb2JzIMK3IHZhbGlkYXRpb248L3RleHQ+CgogICAgPHJlY3QgeD0iMzAwIiB5PSIzNDAiIHdpZHRoPSIyNDAiIGhlaWdodD0iNzAiIHJ4PSIxMCIgZmlsbD0iIzMzNDE1NSI+PC9yZWN0PgogICAgPHRleHQgeD0iNDIwIiB5PSIzNzAiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtd2VpZ2h0PSI2MDAiPlBvc3RncmVTUUwgKyBwZ3ZlY3RvcjwvdGV4dD4KICAgIDx0ZXh0IHg9IjQyMCIgeT0iMzkwIiBmaWxsPSIjY2JkNWUxIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4rIG9iamVjdCBzdG9yYWdlPC90ZXh0PgoKICAgIDxyZWN0IHg9IjY1MCIgeT0iMjU1IiB3aWR0aD0iMTkwIiBoZWlnaHQ9IjcwIiByeD0iMTAiIGZpbGw9IiMwZTc0OTAiPjwvcmVjdD4KICAgIDx0ZXh0IHg9Ijc0NSIgeT0iMjg1IiBmaWxsPSIjZmZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LXdlaWdodD0iNjAwIj5TVEVQIHdvcmtlcjwvdGV4dD4KICAgIDx0ZXh0IHg9Ijc0NSIgeT0iMzA1IiBmaWxsPSIjY2ZmYWZlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5idWlsdC1pbiDCtyA6ODA4MDwvdGV4dD4KCiAgICA8cmVjdCB4PSI2NDAiIHk9IjM0MCIgd2lkdGg9IjIxMCIgaGVpZ2h0PSI4MCIgcng9IjEwIiBmaWxsPSIjN2MzYWVkIj48L3JlY3Q+CiAgICA8dGV4dCB4PSI3NDUiIHk9IjM2NiIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9IjYwMCI+RXh0ZXJuYWwgQ0FEIHdvcmtlcnM8L3RleHQ+CiAgICA8dGV4dCB4PSI3NDUiIHk9IjM4NiIgZmlsbD0iI2VkZTlmZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+QXV0b0NBRCA6NTA4MCDCtyBJbnZlbnRvciA6NTA5MTwvdGV4dD4KICAgIDx0ZXh0IHg9Ijc0NSIgeT0iNDA0IiBmaWxsPSIjZWRlOWZlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5GcmVlQ0FEIDo4MDkwIMK3IG90aGVyczwvdGV4dD4KICA8L2c+Cjwvc3ZnPg==)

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
