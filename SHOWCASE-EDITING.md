# Project explorer

The active site is based on the restored Three.js layout. The work section has one explorer: search, language/category filters, the 3D carousel, pagination, and one selected-project detail panel.

`dist/collection.js` loads and refreshes public GitHub repository metadata, retaining the saved snapshot/cache fallback. `dist/work-map.js` owns filtering, selection, pagination and detail rendering. `dist/project-scene.js` renders the progressive Three.js view; HTML project buttons remain available when 3D cannot initialize. The retired 2D ring is no longer rendered.
