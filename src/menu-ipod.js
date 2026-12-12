// Menu principal et listes de l'iPod (humeurs, menu, tops) : une ligne sélectionnée,
// la molette déplace la sélection, le bouton central valide.
import { borner } from "./carrousel.js";

export function entreesMenu(tops) {
  return [
    { texte: "playlists", vers: "carrousel" },
    { texte: "how do you feel?", vers: "humeurs" },
    ...(tops.artistes?.length ? [{ texte: "top artists", vers: "artistes" }] : []),
    ...(tops.albums?.length ? [{ texte: "top albums", vers: "albums" }] : []),
  ];
}

export function lienAppli(lien) {
  const m = /^https:\/\/open\.spotify\.com\/(artist|album|track)\/([A-Za-z0-9]+)/.exec(lien);
  return m ? `spotify:${m[1]}:${m[2]}` : "";
}

/** Liste à sélection unique ; rendu(élément, li) remplit chaque ligne. */
export function creerListe(ul, prefixe) {
  let lignes = [];
  let choix = 0;
  let valide = () => {};
  const liste = {
    get choix() { return choix; },
    get taille() { return lignes.length; },
    texte(i = choix) { return lignes[i]?.dataset.texte ?? ""; },
    remplir(elements, rendu, quandValide) {
      valide = quandValide;
      lignes = elements.map((el, i) => {
        const li = document.createElement("li");
        li.id = `${prefixe}-${i}`;
        li.role = "option";
        rendu(el, li);
        li.addEventListener("click", () => { liste.choisir(i, true); valide(i); });
        return li;
      });
      ul.replaceChildren(...lignes);
      choix = 0;
      liste.choisir(0, true);
    },
    choisir(i, forcer = false) {
      if (!lignes.length) return false;
      const j = borner(i, lignes.length);
      if (j === choix && !forcer) return false;
      choix = j;
      lignes.forEach((li, k) => li.setAttribute("aria-selected", String(k === j)));
      ul.setAttribute("aria-activedescendant", lignes[j].id);
      // Défilement de la liste seule (scrollIntoView ferait aussi défiler la page).
      const li = lignes[j];
      if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
      else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
      return true;
    },
    valider() { if (lignes.length) valide(choix); },
  };
  return liste;
}
