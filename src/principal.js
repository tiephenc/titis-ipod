// Point d'entrée : le contact pro, chaque objet, puis le fil vertical.
import "./baladeur.js";
import { demarrerContact } from "./contact.js";
import { demarrerFil } from "./fil.js";
import { demarrerAffiches } from "./affiches.js";
import { demarrerTelephone } from "./telephone.js";
import { demarrerBlog } from "./blog.js";

demarrerContact();
demarrerAffiches();
demarrerTelephone();
demarrerBlog();
demarrerFil();
