// npm run spotify:autoriser — à lancer UNE fois, dans ton propre terminal.
// Demande l'identifiant et le secret de ton appli Spotify, t'envoie autoriser
// la lecture de tes tops, puis range les trois secrets dans GitHub avec « gh ».
// Rien n'est affiché ni écrit sur le disque.
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";

const PORT = 8888;
const RETOUR = `http://127.0.0.1:${PORT}/callback`;

const rl = createInterface({ input: process.stdin, output: process.stdout });
const id = (await rl.question("Client ID de ton appli Spotify : ")).trim();
const secret = (await rl.question("Client secret : ")).trim();
rl.close();
if (!id || !secret) { console.log("Il manque l'identifiant ou le secret."); process.exit(1); }

const etat = randomBytes(16).toString("hex");
const adresse = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
  response_type: "code", client_id: id, scope: "user-top-read", redirect_uri: RETOUR, state: etat,
});

function ranger(nom, valeur) {
  return new Promise((ok, ko) => {
    const p = spawn("gh", ["secret", "set", nom], { stdio: ["pipe", "ignore", "inherit"], shell: process.platform === "win32" });
    p.on("error", ko);
    p.on("close", (code) => (code === 0 ? ok() : ko(new Error(`gh secret set ${nom} a échoué`))));
    p.stdin.end(valeur);
  });
}

const serveur = createServer(async (req, res) => {
  const url = new URL(req.url, RETOUR);
  if (url.pathname !== "/callback") { res.writeHead(404).end(); return; }
  const fin = (texte) => { res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(texte); serveur.close(); };
  try {
    if (url.searchParams.get("state") !== etat) throw new Error("réponse inattendue (state)");
    const code = url.searchParams.get("code");
    if (!code) throw new Error(url.searchParams.get("error") || "pas de code");
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: RETOUR }),
    });
    if (!r.ok) throw new Error(`échange refusé (HTTP ${r.status})`);
    const { refresh_token } = await r.json();
    if (!refresh_token) throw new Error("Spotify n'a pas renvoyé de jeton");
    await ranger("SPOTIFY_CLIENT_ID", id);
    await ranger("SPOTIFY_CLIENT_SECRET", secret);
    await ranger("SPOTIFY_REFRESH_TOKEN", refresh_token);
    console.log("✓ Les trois secrets sont rangés dans GitHub. Tu peux fermer cette fenêtre.");
    fin("C'est bon ! Tu peux fermer cet onglet et revenir au terminal.");
  } catch (err) {
    console.log(`✗ ${err.message}`);
    fin(`Échec : ${err.message}`);
    process.exitCode = 1;
  }
});

serveur.listen(PORT, "127.0.0.1", () => {
  console.log("\nOuvre cette adresse et accepte (ton navigateur devrait s'ouvrir tout seul) :\n" + adresse + "\n");
  // Sous Windows, « cmd /c start » couperait l'adresse au premier « & » : rundll32 la garde entière.
  const ouvrir = process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", adresse]]
    : process.platform === "darwin" ? ["open", [adresse]] : ["xdg-open", [adresse]];
  spawn(ouvrir[0], ouvrir[1], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
});
