// Point d'entrée : chaque objet se branche, puis l'étagère démarre.
import "./baladeur.js";
import { demarrerCamescope } from "./camescope.js";
import { demarrerTele } from "./tele.js";
import { demarrerTelephone } from "./telephone.js";
import { demarrerBlog } from "./blog.js";
import { demarrerContact } from "./contact.js";
import { demarrerEtagere } from "./etagere.js";
import { brancherBoutonSon } from "./son.js";

brancherBoutonSon(document.querySelector(".ensemble-son"));
demarrerCamescope();
demarrerTele();
demarrerTelephone();
demarrerBlog();
demarrerEtagere();
demarrerContact();
