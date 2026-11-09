# Updating the portfolio

The project gallery reads all public repositories for GitHub user `ZawLwinHtoo`, including paginated results. No credentials are required. It refreshes when its six-hour cache expires, when a visitor returns to the tab, or when Refresh projects is clicked.

New public repositories appear automatically. Use the repository's GitHub description to supply its summary. Add `.github/portfolio.png` to its default branch for an actual screenshot or project cover. Keep text inside the image readable at a card width of about 500 pixels. Without a cover, the gallery uses source paths and repository metadata. Broken images fall back to that preview.

Existing editorial descriptions and downloaded images are embedded in `index.html` by `build_collection.py`. Adjust them in that builder when making deliberate changes to existing projects; do not rerun old ring/archive builders. New repositories need no portfolio deployment.

Availability: the deployed page contains a complete static snapshot and remains useful without JavaScript or a GitHub response. Browser local storage preserves the last successful sync. Network errors, rate limits, blocked storage, and missing covers do not remove saved projects. Cached results refresh after six hours; Refresh projects forces an attempt. This is a resilience strategy, not an uptime guarantee for the hosting provider.

The top sculpture remains controlled separately in `script.js`. The project gallery itself has no spinning or animated movement. Additional future portfolio sections can be added independently before the About section in `index.html`.
