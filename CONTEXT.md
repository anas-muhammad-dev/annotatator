# Screenshot Annotator

A browser-based tool for turning screenshots into annotated feature callout images.

## Language

**Annotation**:
A numbered callout made of a marker, connector, and note that explains one feature in the screenshot.
_Avoid_: Label, comment

**Annotation editor**:
The right sidebar area for editing the currently selected **Annotation**.
_Avoid_: Selected annotation panel, annotator editor

**Global controls**:
The left sidebar controls for screenshot upload, exporting, page text, canvas settings, and defaults for new **Annotations**.
_Avoid_: Annotator editor

## Relationships

- A **Screenshot Annotator** contains zero or more **Annotations**
- An **Annotation editor** edits at most one selected **Annotation**
- **Global controls** configure the screenshot, page, canvas, export, and defaults rather than an existing **Annotation**

## Example dialogue

> **Dev:** "Should the annotation editor disappear when nothing is selected?"
> **Domain expert:** "No — keep the right sidebar stable and show an empty state until an annotation is selected."

## Flagged ambiguities

- "annotator editor" was used to mean the per-annotation editing area — resolved: use **Annotation editor**.
