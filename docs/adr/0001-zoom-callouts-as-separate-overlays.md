# Zoom Callouts as Separate Overlays

Zoom Callouts are modeled separately from Annotations because they magnify a selected screenshot area instead of explaining a feature with a marker, connector, and note. The JSON transfer format moves to version 2 with a separate `zoomCallouts` collection, while version 1 annotation-only exports still import with zero Zoom Callouts. Zoom preview size is derived from Source area times Magnification, rather than resized directly, so the meaning of Magnification stays clear.
