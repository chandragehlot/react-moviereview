# Handshowers Listing (React + CDN)

This is a minimal React app that runs directly in the browser using CDN imports — no bundler or dev server required.

## Run

- Open `index.html` in your browser.
- Or serve the directory (recommended for CORS) with any static server, e.g.:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Notes
- Responsive layout: 1 column on mobile, 2 on small screens, 3 on desktop. Sidebar collapses to a button on mobile.
- Sorting and filtering are client-side and instantaneous.
- All data is mock data in `data.js`.
