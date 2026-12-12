// Point d'entrée : le contact pro, la pile de cartes, puis chaque objet.
import "./baladeur.js";
import { demarrerContact } from "./contact.js";
import { demarrerPile } from "./pile.js";
import { demarrerCamescope } from "./camescope.js";
import { demarrerTele } from "./tele.js";
import { demarrerTelephone } from "./telephone.js";
import { demarrerBlog } from "./blog.js";
import { brancherBoutonSon } from "./son.js";

brancherBoutonSon(document.querySelector(".univers-son"));
demarrerContact();
demarrerCamescope();
demarrerTele();
demarrerTelephone();
demarrerBlog();
demarrerPile();
