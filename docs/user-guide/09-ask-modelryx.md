# 9. Ask Modelryx (AI)

**Ask Modelryx** is the AI assistant built into Modelryx. Ask it questions in plain language
about the engineering data you can read: parts, assemblies, revisions, BOMs, where a part is
used, CAD features, drawings and processing results. Every answer is built from Modelryx records
and links to them, so you can check it.

Ask Modelryx is read-only. It never changes, releases, deletes or exports records on its own.
With an AI model connected, it can *prepare* a few kinds of change, and nothing happens until you
confirm (see [Prepare a change](#prepare-a-change)).

!!! info "Do I need an AI provider?"
    No. Every question in this chapter works without one: Modelryx answers it from its own data
    with built-in rules. When your administrator connects a chat model (see
    [AI providers](../get-started/configuration.md#ai)), Ask Modelryx also understands freely
    worded questions, combines several steps in one answer and can answer from your published
    procedures and standards.

## Open Ask Modelryx

There are two ways in:

- Select **Ask Modelryx** in the top bar, or press `Ctrl+K` (`Cmd+K` on a Mac), on any page.
  On a wide screen the pane docks beside the page and stays open while you move around; on a
  narrow screen it opens over the page.
- Select **Ask Modelryx** under *Tools* in the sidebar for a full-size page with the same
  conversation.

The pane knows what you are looking at. The line under its title shows the open item and
revision (here *MM-1001 · Revision A*), and questions such as *"What material is this?"* are
about that revision. With nothing open, questions are about the whole Library.

![Ask Modelryx pane docked beside the Base plate revision, with two answered questions](images/71-ask-pane.png)

## Ask a question

1. Open the item you want to ask about, for example the **Base plate** (MM-1001).
2. Press `Ctrl+K` to open Ask Modelryx.
3. Type *"Summarize this item"* in **Ask Modelryx a question** and select **Ask**.
4. Read the answer. Under it, each record the answer used is listed with **Open →**; select it
   to go to that item or revision.
5. Ask the next question in the same box. The conversation keeps going until you select
   **New**.

While an answer is being worked out, the pane says what Modelryx is doing, for example
*Searching parts* or *Checking assembly usage (2 of 12)*. With an AI model connected, the answer
appears as it is written. **Stop** cancels the question and leaves it in the box so you can
change it and ask again.

## What can I ask?

Select **Guide** in the pane to see example questions for where you are. Select one to ask it;
**Back** returns to the conversation.

![The Guide view lists example questions grouped by where you ask them](images/72-ask-guide.png)

### Anywhere

| Ask | What you get |
| --- | --- |
| *"Find aluminum parts"* or *"Find aluminum parts heavier than 2 kg"* | Matching parts, with the filters Modelryx applied |
| *"Find parts with holes"* | Parts with recorded holes, and the assemblies that use them |
| *"Find parts without material"* | Parts that have no recorded material |
| *"Which released assemblies use MM-1003?"* | Released parent assemblies and quantities for each revision of that part |
| *"What material is MM-1001 made of?"* | Opens MM-1001's current revision and answers about it |

### With a part or assembly open

| Ask | What you get |
| --- | --- |
| *"Summarize this item"* | Item number, name, revision, state and key metadata |
| *"What material is this?"* | The recorded material, or a note that none is recorded |
| *"Show revision history"* | Every revision you can read, newest first |
| *"What changed from the previous revision?"* | Metadata and file differences, and the recorded reason |
| *"Which released assemblies use this revision?"* | Parent assemblies, direct and indirect |
| *"What is affected if I change this revision?"* | Assemblies that use it, open engineering changes, pending approvals, checkouts and newer revisions |
| *"Does this part have holes?"* or *"How many fillets and chamfers are there?"* | Recorded feature counts and sizes, or "unknown" when the CAD data has none |
| *"Find parts with a similar shape"* | Parts whose recorded geometry has a similar form; add *"and similar size"* to keep sizes close |
| *"What tolerances are on the drawing?"* or *"Show the drawing notes"* | Toleranced dimensions, GD&T frames and notes recorded from Inventor or AutoCAD drawings |
| *"Why did validation fail?"* or *"How do I fix this?"* | The failed step, the recorded errors and numbered fix steps for its CAD application |
| *"Anything unusual about this part?"* | A likely duplicate, a missing material, or features that differ from similar parts |

### With an assembly open

| Ask | What you get |
| --- | --- |
| *"What components are in this assembly?"* | The BOM with quantities and component revisions |
| *"How many holes are in this assembly?"* | Holes in all components, multiplied by quantity |
| *"Highlight all bearings"* or *"Isolate all bearings"* | Highlights or isolates matching components in the 3D viewer |
| *"Highlight modified components"* | Highlights components changed since the previous revision |

With a component selected in the 3D viewer, ask *"What is this selected component?"* or
*"Where else is this selected component used?"*.

The full list, which a test keeps in step with what Modelryx answers, is in the
[Ask Modelryx reference](https://github.com/Modelryx/Modelryx/blob/main/docs/ai/user-guide.md).

### Example: what is in an assembly

With the **Motor mount** (MM-1000) open, ask *"What components are in this assembly?"*. The
answer lists the BOM of revision B with quantities, and each component links to its revision.

![Answer listing the four components of the Motor mount assembly](images/73-ask-assembly.png)

### Example: what does a change affect

Before you change the **Mounting bracket** (MM-1003) revision B, ask *"What is affected if I
change this revision?"*. The answer counts the assemblies that use the bracket, open engineering
changes, pending approvals and active checkouts, and lists each assembly it found. A *coverage*
line tells you when a list could not be checked completely, for example because your role cannot
see engineering changes.

![Change impact answer for the Mounting bracket](images/74-ask-change-impact.png)

## Follow-up questions

Short follow-ups build on the previous answer in the same conversation:

- *"Now only the released ones"* or *"only the steel ones"* after a search
- *"What about rev A?"* after a question about one item
- *"What about MM-1002?"* to ask the same question about another part
- *"Where is it used?"* after a question about one part

The answer starts with a line that says how Modelryx read the follow-up, for example
*Follow-up: refined your previous search with "released"*.

![A search for aluminum parts refined with "Now only the released ones"](images/75-ask-follow-up.png)

## With an AI model connected

When your administrator connects a chat model, you can also ask questions that combine steps or
are worded freely:

- *"Find aluminum parts heavier than 2 kg and list the released assemblies that use them"*
- *"Which of those is the lightest?"* after a search
- *"Which assemblies use aluminum housings?"*, by description instead of item number
- *"What torque do we use for the gearbox bracket fasteners?"*, answered from your published
  procedures, standards, known issues and change notices

The model reads Modelryx data only through the same read-only lookups, with your permissions.
It never sees records you cannot open.

## Read an answer

- **Linked records.** Each record under an answer opens with **Open →**. Check them before you
  make an engineering decision.
- **Citations** such as `[T1]` point to the evidence behind a statement. Modelryx checks part
  numbers, values, revision codes and states in the answer against that evidence; if a statement
  does not match, the answer carries a warning.
- **Knowledge sources** list the procedures, standards and notices an answer cites. A source
  marked *(draft)* is not yet approved.
- **Warnings** say when results are partial, cut short, unknown or could not be checked.
  *Unknown* never means zero.
- **Try asking** buttons appear when Modelryx could not answer a question; they offer wordings
  that work where you are.
- **PREVIEW** next to the title means Ask Modelryx is still in its pilot for your installation.
  Check important answers against their linked records.

## Prepare a change { #prepare-a-change }

With an AI model connected, designers can ask Ask Modelryx to prepare a change:

- An item's name, description or category: *"Set the category of this part to Brackets"*.
- A draft engineering change: *"Open a change request to thicken the web of this bracket"*.
- A review request for a revision you created: *"Submit this revision for review"*.
- When your administrator has switched on CAD editing, a CAD change on the open part:
  *"Change the pad length to 12 mm"*, *"Set the material to Steel"*.

The answer shows exactly what will change, with **Confirm** and **Cancel**. Nothing changes
until you select **Confirm**, and only you can confirm your own request. If the record changes in
the meantime, or 15 minutes pass, nothing is applied and you ask again. Every confirmed change is
recorded in the audit log.

!!! note
    This version of the web app does not show the **Confirm** card yet. Make these changes from
    the revision page (see [Change a design](05-change-a-design.md)) or the
    [Engineering changes](07-engineering-changes.md) page.

## History and feedback

- **History** lists your earlier conversations; select one to reopen it, or **Delete** it.
  Conversations are private to you and expire after a period without new questions (30 days by
  default).
- **Report or correct this answer**, under each answer, sends a correction. You choose whether
  administrators can see it. Administrators review shared feedback under
  **Administration › AI feedback** (see [Administration](08-administration.md#ai-feedback)), and
  corrected searches can teach Modelryx your company's words, such as *SS* for stainless steel.

![History lists your earlier conversations](images/76-ask-history.png)

## What it can't do

- Change anything on its own. Releases, approvals, lifecycle changes, deletes, exports and CAD
  operations stay with you.
- Guess. A missing material, missing feature data or an unrecorded change reason is reported as
  missing.
- Show records you cannot open elsewhere in Modelryx.

For how Ask Modelryx works inside, see [Architecture › AI support](../architecture.md#ai).
