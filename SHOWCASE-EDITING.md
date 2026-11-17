# Featured showcase content

The site remains static HTML/CSS/JavaScript with the existing anchor routes. The dynamic repository browser and Three.js explorer are preserved inside the expandable engineering collection.

## Add walkthroughs

1. Place MP4 exports in `dist/videos/` (e.g. `lannpya.mp4`). Use H.264 video/AAC audio for broad compatibility.
2. Set the matching `video` field in `dist/featured-projects.json` to `videos/lannpya.mp4`.
3. Optionally set `demo` to a verified public HTTPS demo URL.
4. The video control automatically enables when a video is configured. No fake playable video or invented demo link is shown before then.

The 16:9 posters are in `dist/posters/`. Video assets are loaded only when requested. `product-showcase.js` pauses other walkthroughs when one starts.

## Editorial content

The rendered copy lives in `dist/index.html`. `featured-projects.json` holds video/demo configuration and a matching editorial reference. Update both when changing editorial text.

SEED-SHIELD still needs its brief, stack, impact and source URL. LannPya and CollabDraw descriptions were checked against their public READMEs; business impact describes intended value, not measured traction. Midnight-Delivery is credited as a team project with the original NaxxOre repository. ASEAN DSE 2026 recognition uses the owner's supplied wording and is not attributed to a particular project.
