"""Blog par e-mail : lit la boîte Gmail du blog et écrit textes/AAAA-MM-JJ-nom.txt.

Seuls les e-mails envoyés depuis l'adresse de BLOG_EXPEDITEUR, et authentifiés
(DMARC, ou DKIM du même domaine), sont publiés. L'objet devient le titre et le
corps devient le texte. Chaque e-mail traité reçoit le libellé Gmail « blog-traite »,
lu ou non : ouvrir la boîte dans Gmail ne bloque donc rien.

Variables d'environnement (secrets GitHub) : BLOG_IMAP_USER, BLOG_IMAP_MOT_DE_PASSE,
BLOG_EXPEDITEUR. Bibliothèque standard de Python uniquement.
"""

import html
import imaplib
import os
import re
import sys
import unicodedata
from datetime import datetime, timedelta, timezone
from email import message_from_bytes, policy
from email.utils import parseaddr, parsedate_to_datetime
from pathlib import Path
from zoneinfo import ZoneInfo

RACINE = Path(__file__).resolve().parent.parent
DOSSIER = RACINE / "textes"
try:
    PARIS = ZoneInfo("Europe/Paris")
except Exception:  # Windows sans base des fuseaux : heure d'hiver de Paris
    PARIS = timezone(timedelta(hours=1))


def est_autorise(msg, expediteur):
    """Vrai si l'e-mail vient de l'expéditeur attendu et que Gmail l'a authentifié."""
    adresse = parseaddr(str(msg.get("From", "")))[1].lower()
    if not expediteur or adresse != expediteur.lower():
        return False
    domaine = adresse.rsplit("@", 1)[-1]
    resultats = " ".join(str(v) for v in msg.get_all("Authentication-Results", [])).lower()
    if "dmarc=pass" in resultats:
        return True
    return re.search(r"dkim=pass[^;]*header\.(?:i=@|d=)" + re.escape(domaine), resultats) is not None


def _texte_html(brut):
    brut = re.sub(r"(?is)<(script|style).*?</\1>", "", brut)
    brut = re.sub(r"(?i)<br\s*/?>", "\n", brut)
    brut = re.sub(r"(?i)</(div|p)>", "\n", brut)
    brut = re.sub(r"<[^>]+>", "", brut)
    return html.unescape(brut)


def _corps(msg):
    partie = msg.get_body(preferencelist=("plain",))
    if partie is not None:
        return partie.get_content()
    partie = msg.get_body(preferencelist=("html",))
    return _texte_html(partie.get_content()) if partie is not None else ""


def _nettoyer(texte):
    texte = texte.replace("\r\n", "\n").replace("\r", "\n").replace(" ", " ")
    texte = re.split(r"\n-- ?\n", "\n" + texte, maxsplit=1)[0]  # signature
    lignes = [l.rstrip() for l in texte.split("\n")]
    texte = "\n".join(lignes)
    texte = re.sub(r"\n{3,}", "\n\n", texte)
    return texte.strip()


def lire_mail(msg):
    """(date AAAA-MM-JJ à Paris, titre, corps) à partir d'un e-mail."""
    try:
        date = parsedate_to_datetime(str(msg["Date"])).astimezone(PARIS)
    except (TypeError, ValueError):
        date = datetime.now(PARIS)
    titre = " ".join(str(msg.get("Subject", "") or "").split())
    corps = _nettoyer(_corps(msg))
    if not titre:
        premiere, _, reste = corps.partition("\n")
        titre, corps = premiere.strip(), reste.strip()
    return date.strftime("%Y-%m-%d"), titre, corps


def nom_fichier(date, titre, existants):
    sans_accents = unicodedata.normalize("NFKD", titre).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", sans_accents.lower()).strip("-")[:60].strip("-") or "texte"
    nom, n = f"{date}-{slug}.txt", 2
    while nom in existants:
        nom, n = f"{date}-{slug}-{n}.txt", n + 1
    return nom


LIBELLE = "blog-traite"


def main():
    utilisateur = os.environ.get("BLOG_IMAP_USER")
    mot_de_passe = os.environ.get("BLOG_IMAP_MOT_DE_PASSE")
    expediteur = os.environ.get("BLOG_EXPEDITEUR")
    if not (utilisateur and mot_de_passe and expediteur):
        print("Blog par e-mail pas encore configuré (secrets absents) : rien à faire.")
        return 0

    DOSSIER.mkdir(exist_ok=True)
    existants = {p.name for p in DOSSIER.glob("*.txt")}
    publies = ignores = 0
    with imaplib.IMAP4_SSL("imap.gmail.com") as boite:
        boite.login(utilisateur, mot_de_passe)
        boite.select("INBOX")
        # Lu ou non lu : seul compte le libellé posé une fois l'e-mail traité,
        # pour qu'ouvrir la boîte dans Gmail ne bloque pas la publication.
        _, donnees = boite.search(None, "X-GM-RAW", f'"-label:{LIBELLE}"')
        for num in donnees[0].split():
            _, morceaux = boite.fetch(num, "(BODY.PEEK[])")
            msg = message_from_bytes(morceaux[0][1], policy=policy.default)
            if est_autorise(msg, expediteur):
                date, titre, corps = lire_mail(msg)
                if titre or corps:
                    nom = nom_fichier(date, titre, existants)
                    (DOSSIER / nom).write_text(f"{titre}\n\n{corps}\n", encoding="utf-8")
                    existants.add(nom)
                    publies += 1
                    print(f"✓ {nom}")
            else:
                ignores += 1
                de = parseaddr(str(msg.get("From", "")))[1].lower()
                motif = ("authentification absente" if de == expediteur.lower()
                         else "autre expéditeur")
                print(f"✗ e-mail ignoré : {motif}")
            boite.store(num, "+X-GM-LABELS", f"({LIBELLE})")
            boite.store(num, "+FLAGS", "\\Seen")

    print(f"✓ {publies} texte(s) publié(s), {ignores} e-mail(s) ignoré(s)")
    sortie = os.environ.get("GITHUB_OUTPUT")
    if sortie:
        with open(sortie, "a", encoding="utf-8") as f:
            f.write(f"nouveaux={publies}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
