# CAD worker design guide

A CAD worker is an independent HTTP service that wraps one CAD system's native runtime. It extracts native facts and generates derived representations; Modelryx validates them and publishes the engineering records. This guide summarizes the worker contract so you can build a worker for any CAD system in any language.

!!! note "Reference material in the repository"

    The [worker SDK protocol](https://github.com/Modelryx/Modelryx/blob/main/worker-sdk/README.md) and its [OpenAPI contract](https://github.com/Modelryx/Modelryx/blob/main/worker-sdk/contract/openapi.yaml) are authoritative for exact envelopes. The [FreeCAD worker](https://github.com/Modelryx/Modelryx/tree/main/workers/freecad) is the open reference implementation. The full design guide is [new-cad-worker-guide.md](https://github.com/Modelryx/Modelryx/blob/main/docs/workers/new-cad-worker-guide.md).

## Ownership and boundaries { #boundaries }
The native CAD source stays authoritative. Build a worker in four layers:

| Layer                    | Responsibility                                                                                                                                                                |
|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Native adapter**       | Calls the vendor runtime or SDK in a disposable child process. Reads native copies, extracts facts, exports geometry and drawings. Never saves the user's original documents. |
| **Core**                 | SDK-free snapshot models, deterministic normalization, bounded staging and validation, and tests against recorded fixtures.                                                   |
| **Worker service**       | Authenticated HTTP jobs, safe package reconstruction, process supervision, cancellation, durable state, retention and output manifests.                                       |
| **Modelryx integration** | Registration, capability matching, secure transfer, schema validation, immutable publication and operator-resolved engineering identity. Modelryx owns this layer.            |

Do not import vendor SDKs into the Modelryx server. Workers need no Modelryx database credentials and no access to its object storage. Stop owned native processes on timeout or cancellation, keep queues, workspaces and logs bounded, and remember that runtime licensing and redistribution are the worker host's responsibility.

## HTTP endpoints { #endpoints }
| Method and path                           | Behavior                                                                                                                 |
|-------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|
| `GET /health`                             | Liveness. Public.                                                                                                        |
| `GET /ready`                              | Ready to accept work, including native runtime and storage checks. Public. Answer 503 with `Retry-After` while starting. |
| `GET /api/v1/capabilities`                | Contract version, CAD system, document kinds, extensions, output roles, name and version.                                |
| `POST /api/v1/jobs`                       | Multipart `request` (JSON) and `source` (bytes). Returns 202 with a job record and a job-scoped `Location`.              |
| `GET /api/v1/jobs/{jobId}`                | Job record, or 404 for unknown or reclaimed jobs.                                                                        |
| `POST /api/v1/jobs/{jobId}/cancel`        | Idempotent cancellation; returns 202. Terminal jobs stay terminal.                                                       |
| `GET /api/v1/jobs/{jobId}/outputs/{role}` | Output bytes once a publishable result exists.                                                                           |
| `POST /analyze` (optional)                | Server-side dependency analysis, only when `dependencyAnalysis: true` is advertised.                                     |

All endpoints except `/health` and `/ready` require `X-Modelryx-Worker-Key`. Return 401 for bad credentials, 400 for invalid submissions, 409 for conflicting reuse of a job ID, and 429 with `Retry-After` at capacity.

## Capabilities { #capabilities }
```json
{
  "contractVersion": "1.0",
  "cadSystem": "inventor",
  "workerName": "Inventor worker",
  "workerVersion": "1.0.0",
  "documentKinds": ["part", "assembly"],
  "sourceExtensions": [".ipt", ".iam"],
  "outputRoles": ["native-snapshot", "part-metadata", "model-preview", "glb"],
  "dependencyAnalysis": false,
  "maxConcurrentJobs": 2
}
```

- Generic registration requires the roles `native-snapshot`, `part-metadata` and `model-preview`. Modelryx prefers `glb` when advertised.
- `cadSystem` should use a catalog ID such as `autocad` or `inventor`. Aliases like "Autodesk Inventor Professional" or "AutoCAD Mechanical" map to the same system.
- `maxConcurrentJobs` (1 to 64) caps how many jobs Modelryx sends to the worker at once, across all general-worker replicas.
- An optional `processingProfile` declares preferred outputs per document kind and versioned bundle contracts, for example `component-geometry-step-v1`, `component-geometry-stl-v1`, `related-drawing-v1`, `presentation-images-v1`, `saved-views-v1` and `manufacturing-outputs-v1`.
- Re-register the worker in Modelryx after changing capabilities; Modelryx caches them.

## Job submission { #submission }
```json
{
  "contractVersion": "1.0",
  "jobId": "95fc8a83-24cc-409a-b121-b4b951bfbf2c",
  "attempt": 1,
  "cadSystem": "inventor",
  "documentKind": "assembly",
  "source": {
    "snapshotId": "ed42e268-91bb-48bd-8eb6-74182443c31e",
    "sha256": "<64 hex characters>",
    "size": 24576,
    "rootPath": "Pump.iam"
  },
  "configuration": null,
  "requiredOutputs": ["native-snapshot", "part-metadata", "model-preview"],
  "preferredOutputs": ["glb"],
  "expiresAt": "2030-01-01T00:00:00Z"
}
```

- The `source` part is `application/octet-stream` for a single native file and `application/zip` for a dependency package. Native formats can themselves be ZIP-based, so never guess from magic bytes.
- Reject expired requests, unsupported kinds or required roles, and size or SHA-256 mismatches.
- For packages: exactly one declared root, safe case-preserving POSIX paths, bounded member counts and expanded bytes. Reject traversal, absolute or drive paths, links and duplicate or ambiguous members before invoking CAD.
- An exact replay returns the existing job, even after a restart. A new attempt uses a new job ID.

## Job lifecycle { #lifecycle }
Job records contain `id`, `state`, `stage` and `progress` (0 to 100). States:

`Queued` → `Reconstructing` → `Extracting` → `Validating` → `ReadyToPublish` \| `Partial` \| `Failed` \| `Cancelled` \| `Expired`

A `Failed` job carries `error` with `code`, `message`, `retryable` and `stage`. How Modelryx reacts:

| Situation                     | Modelryx behavior                                                                                                                      |
|-------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|
| `/ready` returns 503          | Requeues without using an attempt and retries after `Retry-After` (5 to 120 s, default 15). Fails as `WORKER_UNAVAILABLE` after 900 s. |
| Worker at `maxConcurrentJobs` | Jobs wait in the queue without using attempts and without a time limit.                                                                |
| `error.retryable: true`       | Retried up to three attempts, each with a new job ID.                                                                                  |
| `NATIVE_TIMEOUT`              | Reported as `TIMEOUT`. `*_UNAVAILABLE`, `*_UNRESPONSIVE` and `WORKER_STOPPED` map to `WORKER_UNAVAILABLE`.                             |

Retry quick transient faults inside the worker, and leave long ones such as native timeouts to Modelryx, so one bad file does not use its whole budget several times.

## Outputs { #outputs }
| Role              | Media type          | Contents                                                                                                                                     |
|-------------------|---------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| `native-snapshot` | `application/json`  | Native extraction evidence. Preserve facts; never invent missing values.                                                                     |
| `part-metadata`   | `application/json`  | [PartMetadata v1](https://github.com/Modelryx/Modelryx/blob/main/docs/architecture/partmetadata-v1.md), validated against the server schema. |
| `model-preview`   | `application/json`  | Viewer navigation tree with stable occurrence IDs.                                                                                           |
| `glb`             | `model/gltf-binary` | Derived GLB v2 browser geometry.                                                                                                             |
| `drawing-pdf`     | `application/pdf`   | Drawing sheets, where supported.                                                                                                             |

A model preview looks like this:

```json
{
  "schemaVersion": 1,
  "rootOccurrenceId": "root",
  "items": [
    {"occurrenceId": "root", "parentOccurrenceId": null, "name": "Example", "nodeType": "part"}
  ]
}
```

A `ReadyToPublish` or `Partial` result lists each produced role with `mediaType`, positive `size`, `sha256`, a `downloadUrl` of exactly `/api/v1/jobs/{jobId}/outputs/{role}` and `provenance`. A partial result adds `warnings` but still contains every required role. Never return roles that were not requested.

## Native snapshot and metadata { #metadata }
Capture what the native runtime knows, and record uncertainty instead of guessing:

- Document type, runtime version, native units, configuration or model state and document properties.
- Part number, revision, description, material, parameters and feature evidence.
- Mass, density, volume, area, center and bounds with source units.
- Drawing sheets, dimensions, title blocks, annotations and views.
- Occurrence and definition IDs, parent hierarchy, package-relative paths, per-parent quantities and transforms.
- Suppression, visibility, reference, phantom and substitute semantics.

Normalization must be deterministic and convert dimensions to millimetres. Repeated placements share a definition identity but keep separate occurrence identities. Never use temporary paths, list positions or display names as durable identifiers. To provide placements, declare `native.transform_convention: parent-row-major-mm` with finite parent-relative 4×4 transforms.

## Local preprocessor { #preprocessor }
**Open CAD File** in the browser needs a client-side preprocessor, installed separately from the server worker. The Local CAD Agent runs it with exactly two arguments:

```sh
preprocessor <absolute-source-path> <output-directory>
```

It resolves references, packages the root and its dependencies into the output directory (default `cad-package.zip`), and prints one JSON line on stdout:

```json
{
  "contract_version": "1.0",
  "analyzer_version": "example-dependencies-1",
  "document_type": "PART",
  "root_file": "Part.cad",
  "root_logical_path": "Part.cad",
  "files": [{"logical_path": "Part.cad", "is_root": true, "document_type": "PART"}],
  "references": [],
  "missing_references": [],
  "isolated_reopen_validated": true
}
```

- Exit with code 0 on success; write diagnostics to stderr.
- Rebase only package copies, then reopen them without letting original locations satisfy references. Set `isolated_reopen_validated` only after that succeeds.
- Report missing references with `reference`, `referenced_by` and `kind`. They block acceptance until repaired.
- The preprocessor needs no worker key, and its worker ID must match the server registration.

## Security requirements { #security }
- Authenticate every non-health request with `X-Modelryx-Worker-Key`; accept a comma-separated list of keys so keys can be rotated.
- Run on private networks and use TLS across hosts. Keys authenticate but do not encrypt.
- Never log keys or expose local paths in client-visible diagnostics.
- Process native copies in bounded workspaces and disposable processes.

## Implementation order and verification { #verification }
1.  Specify supported sources and document kinds, packaging rules, identity conventions and honest limits.
2.  Implement recorded native snapshots, normalization and schema validation without CAD.
3.  Implement native extraction and export, with fixture-based checks on a qualified runtime.
4.  Add bounded durable HTTP jobs, replay and conflict checks, cancellation and manifests.
5.  Add the local preprocessor, and the optional `/analyze` endpoint only if supported.
6.  Register against Modelryx and verify real immutable publication and managed BOM review.

Run the SDK conformance probe against your worker:

```sh
python -m pip install "./worker-sdk[conformance]"
python worker-sdk/conformance/check_worker.py --url http://127.0.0.1:5091 \
  --source Pump.ipt --root Pump.ipt --cad-system inventor --document-kind part \
  --output model-preview=application/json --output glb=model/gltf-binary \
  --output part-metadata=application/json --output native-snapshot=application/json
```

Set the worker key in `MODELRYX_INTERNAL_WORKER_KEY` before running it. Passing the probe proves HTTP conformance only; also qualify real parts, repeated, rotated and nested occurrences, missing references, drawings, crashes, timeouts, cancellation and restart recovery.
