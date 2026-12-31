# 5. Change a design

There are three ways to change a design:

- **Edit the working revision** when the revision is not released yet. Your change becomes a new
  *version* of the same revision.
- **Create a new revision** (B, C, …) when the current revision is released or you want to keep
  it as it is.
- **Edit CAD values** from Modelryx when only a dimension, the material or a title block value
  changes. You do not need to open the CAD system.

## Edit a working revision

1. Open the revision and select **More** › **Edit revision**.
2. Modelryx checks the revision out to you, so nobody else can change it at the same time. The
   **Edit Item Revision** panel opens.
3. Under **Staged content**, each file shows whether it is **Retained**, a **New version**, or
   **Linked from Item**.
4. Add your changes:
   - **Add CAD file** replaces or adds a file from your computer.
   - **Import CAD package** opens an updated root document through the Local CAD Agent, so the
     references are analyzed again.
   - For an assembly, **Assembly structure** lets you check out sub-components that you change too.
5. Select **Review changes**. Modelryx lists what will change, including new, removed and changed
   references, and blocks the commit while something needs a decision.
6. Commit. A new version is created, and the previews and properties are regenerated.
7. Select **Cancel** instead to release the checkout without changes.

![Edit Item Revision panel with staged content](images/51-edit-revision.png)

Only working revisions can be checked out. A part checked out by another user shows who has it.

## Create a new revision

1. Open the item page (select the item number in the breadcrumb).
2. Select **Create revision**.
3. Choose the **Source revision** and confirm the **New revision code** (Modelryx suggests the next
   letter or number).
4. Select **Copy revision** to start from the same files, and confirm. Or select **Upload new
   files** to check in new CAD files as the new revision, using the same steps as
   [Create a new item](03-new-item.md).

![Create revision with source revision A and new code B](images/39-create-revision.png)

The new revision starts as **Working**. Edit it as described above, then
[request approval](06-review-and-release.md).

## Edit CAD values from Modelryx { #edit-cad-values }

Designers can change single values of a working revision without opening the CAD system. The CAD server
makes the change in a copy, and you decide whether to keep the result.

| CAD system | What you can change |
| --- | --- |
| FreeCAD parts | Sketch dimensions, pad length, pocket depth, hole diameter, fillet radius and material |
| Inventor parts | Model and user parameters that are set by a plain number, and material |
| AutoCAD drawings (`.dwg`) | Title block values, on all sheets at once, and parameters that are set by a plain number |

Values set by a formula or a table are not offered. Assemblies are not edited.

1. Open the working revision and select **More** › **Edit CAD dimensions**.
2. Choose the value, enter the new one and select **Check the change**. Modelryx shows, for example,
   *Change Pad Length from 8 mm to 12 mm*. Nothing has run yet.
3. Confirm with the **Apply** button. The CAD server changes the copy, rebuilds it and makes a new
   preview.
4. Select **Review and save** to look at the result. The panel shows how volume and surface area
   changed.
5. Select **Save as new version or revision…** and confirm, or **Discard** it.

If the part cannot be rebuilt, the panel names the features that failed, and the revision stays as it
was. The revision is checked out to you until you save or discard. After an edit of an AutoCAD drawing,
generate its PDF again with **More** › **Generate metadata & preview**.

You can also ask [Ask Modelryx](09-ask-modelryx.md#prepare-a-change): *"Change the pad length to 12 mm"*.

### Make a drawing of a FreeCAD part { #make-drawing }

**More** › **Make drawing** adds an A3 sheet to a FreeCAD part, with three views, a 3D view, the overall
size, and the size and position of holes, slots, rectangular pockets and radii. Review it and save it
like an edit.

The sheet is a draft to check and complete, not a drawing to manufacture from: it has no tolerances or
chamfers. The part must have one solid and no drawing page yet. Later edits in Modelryx update the sheet.

## Workspace: your checkouts and tasks

**Workspace** collects your own work in progress:

- **Checked out**: revisions you have checked out, with when the checkout expires. Select
  **Edit** to continue, or open the revision to finish or cancel.
- **Tasks**, **In progress**, **Failed**, **Archived**, **All tasks**: your uploads and
  processing tasks, with progress and the next action (**Open revision**, **Continue**).

![Workspace with one checked-out part](images/60-workspace.png)

## Processing: uploads and conversions

**Processing** shows every upload, commit, conversion, metadata and preview job you can see.
Filter by **Status** (**Ongoing** by default), select a stage on the left to see its files on the
right, and use **Resume upload** for an interrupted upload.

![Processing page with an edit stage](images/61-processing.png)

When a CAD server is off or restarting, its jobs wait for it, by default up to 15 minutes. When it is
busy, they wait until it is free.

If a job fails, open it to read the message, which includes the reason that the CAD server gave. **More** › **Generate metadata & preview** on the
revision runs processing again once the cause is fixed.
