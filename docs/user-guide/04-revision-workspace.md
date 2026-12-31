# 4. Work with a revision

Open a revision from the Library (double-click a row, or **Open revision** in the inspector). The
revision workspace is where you look at everything Modelryx knows about one revision.

## The header

![Revision overview for Motor mount, revision A](images/30-revision-overview.png)

- **Breadcrumb**: Library / item number / revision. Select the item number to open the
  [item page](#the-item-page).
- **Revision** and **Version** pickers switch to another revision, or to an earlier content
  version of this revision.
- **Status chips**:
  - lifecycle: **Working**, **Released** and so on;
  - processing: **Ready**, **Ready with warnings**, **Processing** or **Failed**;
  - checkout: **Available**, or who has it checked out;
  - review: **No review requested**, a pending request, or the approval result.
- **Compare**, **More** and a primary action button. The primary action depends on the state:
  **Request approval** for a working revision, **Release revision** once approved.

The **More** menu holds the other actions you are allowed to take:

![More menu with Edit revision, Generate metadata & preview and Release revision](images/37-revision-more-menu.png)

- **Edit revision** checks the revision out and opens the editor (see
  [Change a design](05-change-a-design.md)).
- **Generate metadata & preview** reruns processing, for example after a CAD server update. For a
  FreeCAD or Inventor file with configurations or model states, choose under **Model state** which one
  the preview and metadata show.
- **Edit CAD dimensions** and **Make drawing** change the CAD file from Modelryx (see
  [Edit CAD values](05-change-a-design.md#edit-cad-values)). They appear when the CAD server supports
  them for this file.
- **Release revision** is a controlled lifecycle step (see [Review and release](06-review-and-release.md)).

## Overview

The **Overview** tab shows the current 3D representation, the key **Details** (item number, type,
CAD system, native format, created date, description), **Key properties** and **Recent activity**.
The buttons under the preview jump to **BOM**, **Where used**, **Files** and **Versions**.

## Model: the 3D viewer

Select **Model** (or **Open preview**).

![Model tab with structure tree, 3D view and component details](images/31-revision-model.png)

1. **Zoom** with the mouse wheel, and use **Fit all** to frame the model.
2. The **Structure** tree on the left lists every component. Filter it with **Find component**,
   double-click an entry to fit it, and use the eye icons to hide or show components.
3. Select geometry or a tree entry to see its details on the right. `Ctrl`-click (or `Cmd`-click)
   adds to the selection.
4. The toolbar has **View** presets, the shading mode, **Isolate**, **Show all** and **Measure**.
5. The bottom panel shows **BOM**, **Occurrences**, **Validation** (ambiguous or missing links),
   **Where used** and **History** for the open revision.
6. **Drag** turns the model freely in any direction, and the view cube sets it upright again.
7. Drag the panel dividers to resize them; double-click a divider to restore it. The full-screen
   button keeps the revision and version visible.

### Review tools

The toolbar above the model has more tools for a review:

| Tool | What it does |
| --- | --- |
| **Section** | Cuts the model across X, Y or Z. The cut faces can be selected and measured |
| **Explode** | Moves the components of an assembly apart |
| **Color** | Colors the parts by material, class, standard status or release state, with a legend |
| **Notes** | Pins a numbered note to a place on a part. Others can answer and close it, and the review inbox shows the open ones |
| **Views** | Saves the camera, section, hidden parts and measurements under a name, private or shared, with a link |
| **Clashes** | Finds parts of an assembly that take up the same space. It is a quick check of the 3D preview and does not find press fits |
| **PMI** | Shows the dimensions and tolerances that are placed on the 3D model |

### Dimensions and tolerances on the model { #pmi }

**PMI** appears when the CAD file has dimensions, tolerances, datums or notes on the 3D model. They come
from Inventor models and from STEP AP242 files. The panel lists them; select one to turn the model to it
and mark the faces that it applies to.

Views that the designer saved for these annotations are listed under **Views** › **From the CAD file**.
In Inventor, a design view needs **Publish** switched on. Assemblies need Inventor 2026 or later.

Models from before the CAD server was updated need **Generate metadata & preview** once to show them.

### Drawings

Drawing PDFs open in a viewer with zoom, page navigation and text search. Drawing pages inside a FreeCAD
part or assembly are shown beside its 3D preview.

## Properties

**Properties** shows the metadata extracted from the CAD file: identity, geometry (overall size,
volume, surface area, solids, faces, edges), features and assembly information. If extraction was
partial, **Extraction warnings** explains why.

![Properties tab with identity and geometry](images/32-revision-properties.png)

## Files

**Files** lists the CAD files (**Artifacts**) and other documents (**Attachments**) of this
revision, with their role, state and size.

- Select **Download** on a row for a single file.
- FreeCAD parts and assemblies have a **STEP file** here, for suppliers and other CAD programs. It
  contains what the preview shows, so check the preview before you send it.
- Choose a **CAD package version** and select **Download all CAD files** for a ZIP that opens
  directly in the CAD system, with child revisions pinned as they were when you requested it.

![Files tab with the four FreeCAD documents](images/33-revision-files.png)

## Structure

**Structure** shows the bill of materials of an assembly.

- **BOM** › **Hierarchy** expands one assembly level at a time. **Direct components** lists only
  the first level. Search with **Occurrence, item or revision**.
- **Relationships** shows **Where used** (parent assemblies), **References** and **Referenced by**.
- **BOM intelligence** analyzes the BOM of this revision.
- **Export** saves an Excel or CSV file with the parts list and its total quantities, the structure with
  all levels, or the direct components.
- **Open model** jumps to the same components in the 3D viewer.

![Structure tab with the Motor mount bill of materials](images/34-revision-structure.png)

## Activity

**Activity** has three views:

- **Processing**: every upload, conversion and metadata job for this revision, with per-file
  results. Select a job to see its files and messages.
- **Versions**: the immutable content snapshots. Each check-in creates a new version; the
  revision's lifecycle applies to the current one.
- **History**: who did what and when.

![Activity › Processing for Motor mount](images/35-revision-activity.png)

![Activity › Versions](images/36-revision-versions.png)

## Compare

Select **Compare** to review only the engineering information that changed between two
revisions. Choose the **From revision** and **To revision**, then select **Compare**. The
**Versions** view compares content versions of the same revision. The 3D comparison colors the parts
that were added, removed, changed or moved, and lists the differences.

## The item page

Select the item number in the breadcrumb to open the item page. It holds what does not change
between revisions: item number, name, type, status and description, plus **Revisions**,
**Item attachments** and **History** tabs.

![Item page for Motor mount](images/38-item-overview.png)

- **Edit item** changes the name, category and description.
- **Create revision** starts a new revision (see [Change a design](05-change-a-design.md#create-a-new-revision)).
- **Open revision** picks a revision to open.
