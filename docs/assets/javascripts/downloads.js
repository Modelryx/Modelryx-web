// Download catalog for CAD worker packages.
//
// To publish a package, attach the ZIP to a GitHub release and fill in `version`, `url`,
// `sha256` and `releaseNotes` below. A package with an empty `url` is shown as "coming soon".
// This file is plain JavaScript (not JSON) so the site also works when opened from disk.
window.MODELRYX_DOWNLOADS = {
  workers: [
    {
      id: "autocad",
      name: "AutoCAD worker",
      cadSystem: "autocad",
      summary: "Windows HTTP worker that reads title blocks, dimensions, layers, blocks and Xrefs from AutoCAD drawings, makes drawing PDFs and 3D previews, and applies confirmed edits to title blocks and parameters.",
      formats: [".dwg", ".dxf"],
      port: 5080,
      platform: "Windows (x64)",
      requires: "Licensed AutoCAD 2027 (AutoCAD Mechanical supported) and the .NET 10 runtimes on the worker host",
      version: "",
      releaseNotes: "",
      packages: [
        { label: "Server worker (.zip)", url: "", sha256: "" },
        { label: "Local preprocessor (.zip)", url: "", sha256: "" }
      ]
    },
    {
      id: "inventor",
      name: "Inventor worker",
      cadSystem: "inventor",
      summary: "Windows HTTP worker that reads parts, assemblies, model states, iProperties, drawings and 3D annotations from Autodesk Inventor, makes previews and drawing PDFs, and applies confirmed edits to parameters and material.",
      formats: [".ipt", ".iam", ".idw", ".ipn", ".dwg", ".dxf"],
      port: 5091,
      platform: "Windows (x64)",
      requires: "Licensed Autodesk Inventor 2027 and the .NET 10 runtimes on the worker host",
      version: "",
      releaseNotes: "",
      packages: [
        { label: "Server worker (.zip)", url: "", sha256: "" },
        { label: "Local preprocessor (.zip)", url: "", sha256: "" }
      ]
    }
  ]
};
