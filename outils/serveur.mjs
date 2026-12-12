// npm run serve : sert le site sur http://127.0.0.1:8766 (local uniquement).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { extname, normalize, sep } from "node:path";

const racine = normalize(fileURLToPath(new URL("..", import.meta.url)));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

createServer(async (req, res) => {
  const chemin = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const fichier = normalize(racine + (chemin.endsWith("/") ? chemin + "index.html" : chemin));
  // Refuse ce qui sort du dossier et les dossiers cachés (.git, par exemple).
  if (!fichier.startsWith(racine) || fichier.slice(racine.length).split(sep).some((p) => p.startsWith("."))) {
    res.writeHead(403).end();
    return;
  }
  try {
    const contenu = await readFile(fichier);
    res.writeHead(200, { "Content-Type": types[extname(fichier)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(contenu);
  } catch {
    res.writeHead(404).end("Introuvable");
  }
}).listen(8766, "127.0.0.1", () => console.log("http://127.0.0.1:8766/"));
