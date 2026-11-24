// Tiny static server for local preview: `node dev-server.js` → http://localhost:5480
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "site");
const port = Number(process.env.PORT) || 5480;
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".jpg": "image/jpeg", ".xml": "application/xml", ".txt": "text/plain",
};

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split("?")[0]);
    let file = path.normalize(path.join(root, urlPath));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (urlPath.endsWith("/")) file = path.join(file, "index.html");
    fs.readFile(file, (err, data) => {
      if (err) {
        // mirror Vercel: serve the custom 404 page with a 404 status
        return fs.readFile(path.join(root, "404.html"), (e2, page) => {
          res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
          res.end(e2 ? "Not found" : page);
        });
      }
      res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    });
  })
  .listen(port, () => console.log(`Rooted running at http://localhost:${port}`));
