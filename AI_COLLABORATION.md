# AI Collaboration Note

One AI suggestion was to initially use a simple point scatter for the Three.js viewer rather than importing an index-based triangle mesh. I verified that all supplied geometry JSON files contain both `vertices` and `triangles` arrays and that the first chair has 453 vertices and 688 triangles. I retained the actual triangle-index rendering and used `BufferGeometry.setIndex(...)`, so the viewer displays the real mesh surface rather than an approximation.

I also verified the retained implementation with the running Flask app and Chromium: switching the model selector from `chair_0884` to `chair_0886` changed the selected-model label and measurements. This suggestion was retained because it produced the real geometry directly from the supplied JSON rather than a substitute object.
