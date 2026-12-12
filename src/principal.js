// Point d'entrée : chaque objet se branche, puis l'étagère démarre.
import "./baladeur.js";
import { demarrerEtagere } from "./etagere.js";
import { brancherBoutonSon } from "./son.js";

brancherBoutonSon(document.querySelector(".dock-son"));
demarrerEtagere();
