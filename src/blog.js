// Blog d'époque : les textes de textes/, du plus récent au plus ancien.

const MOIS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export function compteur(n) {
  return `${String(n).padStart(3, "0")} ${n === 1 ? "post" : "posts"}`;
}

export function dateBlog(iso) {
  const [a, m, j] = String(iso).split("-").map(Number);
  return MOIS[m - 1] ? `${MOIS[m - 1]} ${j}, ${a}` : "";
}

export async function demarrerBlog() {
  const racine = document.getElementById("blog");
  if (!racine) return;
  const liste = racine.querySelector(".blog-articles");
  const total = racine.querySelector(".blog-compteur");

  let textes = [];
  try { textes = (await import("../donnees/textes.js")).default; } catch {}
  total.textContent = compteur(textes.length);
  liste.replaceChildren();

  if (!textes.length) {
    const vide = document.createElement("p");
    vide.className = "blog-vide";
    vide.textContent = "nothing here yet…";
    liste.append(vide);
    return;
  }

  for (const t of textes) {
    const article = document.createElement("article");
    article.className = "blog-article";
    const titre = document.createElement("h3");
    titre.textContent = t.titre;
    const date = document.createElement("p");
    date.className = "blog-date";
    date.textContent = dateBlog(t.date);
    article.append(titre, date);
    for (const para of t.paragraphes) {
      const p = document.createElement("p");
      p.textContent = para;
      article.append(p);
    }
    liste.append(article);
  }
}
