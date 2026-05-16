# Screenshot Annotator

A browser-based tool for turning screenshots into annotated feature callout images.

## Language

**Annotation**:
A numbered callout made of a marker, connector, and note that explains one feature in the screenshot.
_Avoid_: Label, comment

**Zoom Callout**:
A movable magnified view of a selected screenshot area.
_Avoid_: Annotation, magnifier, zoom annotation

**Source area**:
The screenshot region selected for magnification inside a **Zoom Callout**.
_Avoid_: Crop, selection box

**Source outline**:
A subtle visible boundary around the **Source area** on the original screenshot.
_Avoid_: Selection marquee, crop border

**Magnification**:
The scale factor used to render a **Source area** inside a **Zoom Callout**.
_Avoid_: Zoom level, preview scale

**Zoom preview**:
The framed enlarged rendering of a **Source area** inside a **Zoom Callout**.
_Avoid_: Crop preview, zoom box

**Selection editor**:
The right sidebar area for editing the currently selected **Annotation** or **Zoom Callout**.
_Avoid_: Annotation editor, selected annotation panel, annotator editor

**Global controls**:
The left sidebar controls for screenshot upload, exporting, page text, canvas settings, and defaults for new **Annotations**.
_Avoid_: Annotator editor

## Relationships

- A **Screenshot Annotator** contains zero or more **Annotations** and zero or more **Zoom Callouts**
- A **Zoom Callout** has exactly one **Source area**
- A **Source area** can be moved and resized after creation
- A **Source area** must be at least 32px by 32px in screenshot coordinates
- A **Zoom Callout** keeps its **Source area** fixed while **Magnification** changes the **Zoom preview** size
- A **Zoom preview** is not resized directly
- **Magnification** defaults to 2x and can be configured from 1.25x to 4x
- **Global controls** include the default **Magnification** for new **Zoom Callouts**
- The **Selection editor** edits **Magnification** for the selected **Zoom Callout**
- A **Zoom Callout** is visual only and has no number or text label
- A **Zoom preview** is initially placed near its **Source area** and can be moved afterward
- A **Zoom preview** can be moved anywhere inside the artboard
- A **Zoom preview** uses a framed screenshot-like treatment, with resize and drag handles only while editing
- A **Zoom Callout** moves with the screenshot when canvas padding changes
- A **Source outline** identifies the **Source area** after a **Zoom Callout** is created
- A **Source outline** appears in exported PNGs by default
- A **Source outline** uses one fixed subtle style in the first version
- **Zoom Callouts** render below **Annotation** notes by default
- A **Zoom Callout** does not use an **Annotation** connector line
- Exported JSON carries **Zoom Callouts** separately from **Annotations**
- Older annotation-only JSON exports import with zero **Zoom Callouts**
- A **Selection editor** edits at most one selected **Annotation** or **Zoom Callout**
- Duplicate and delete actions apply to the selected **Annotation** or **Zoom Callout**
- **Global controls** configure the screenshot, page, canvas, export, and defaults rather than an existing **Annotation**

## Example dialogue

> **Dev:** "Should the **Selection editor** disappear when nothing is selected?"
> **Domain expert:** "No — keep the right sidebar stable and show an empty state until an **Annotation** or **Zoom Callout** is selected."

## Flagged ambiguities

- "annotator editor" and "annotation editor" were used to mean the right sidebar editing area — resolved: use **Selection editor** because it edits both **Annotations** and **Zoom Callouts**.
- "callout" can mean either an **Annotation** in existing UI copy or a **Zoom Callout** in the new feature — resolved: use **Annotation** for marker/connector/note callouts and **Zoom Callout** for magnified screenshot areas.
