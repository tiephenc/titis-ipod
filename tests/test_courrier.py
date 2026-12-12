# Tests du blog par e-mail : python -m unittest discover -s tests -p "test_*.py"
import sys
import unittest
from email import message_from_string, policy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "outils"))
from courrier_blog import est_autorise, lire_mail, nom_fichier  # noqa: E402

MOI = "moi@zohomail.eu"
AUTH_OK = "mx.google.com; dkim=pass header.i=@zohomail.eu header.s=x; spf=pass; dmarc=pass (p=NONE) header.from=zohomail.eu"


def mail(sujet="night thoughts", corps="line one\nline two\n\nsecond para\n", de=MOI, auth=AUTH_OK, date="Sat, 12 Dec 2026 23:40:00 +0100", extra=""):
    brut = f"From: Titi <{de}>\nTo: blog@gmail.com\nSubject: {sujet}\nDate: {date}\n"
    if auth is not None:
        brut += f"Authentication-Results: {auth}\n"
    brut += extra + "Content-Type: text/plain; charset=utf-8\n\n" + corps
    return message_from_string(brut, policy=policy.default)


class Autorisation(unittest.TestCase):
    def test_mon_adresse_authentifiee(self):
        self.assertTrue(est_autorise(mail(), MOI))

    def test_autre_expediteur(self):
        self.assertFalse(est_autorise(mail(de="pirate@example.com"), MOI))

    def test_adresse_usurpee_sans_authentification(self):
        self.assertFalse(est_autorise(mail(auth=None), MOI))
        self.assertFalse(est_autorise(mail(auth="mx.google.com; dkim=fail; spf=softfail; dmarc=fail"), MOI))

    def test_majuscules(self):
        self.assertTrue(est_autorise(mail(de="Moi@ZohoMail.eu"), MOI))


class Lecture(unittest.TestCase):
    def test_objet_titre_et_corps(self):
        self.assertEqual(lire_mail(mail()), ("2026-12-12", "night thoughts", "line one\nline two\n\nsecond para"))

    def test_signature_retiree(self):
        _, _, corps = lire_mail(mail(corps="hello\n\n-- \nTiti\nsent from zoho\n"))
        self.assertEqual(corps, "hello")

    def test_sans_objet_la_premiere_ligne_sert_de_titre(self):
        self.assertEqual(lire_mail(mail(sujet="", corps="my title\n\nthe text\n"))[1:], ("my title", "the text"))

    def test_html_seul(self):
        brut = ("From: <moi@zohomail.eu>\nSubject: hi\nDate: Sat, 12 Dec 2026 10:00:00 +0000\n"
                "Content-Type: text/html; charset=utf-8\n\n<div>first<br>second</div><div><br></div><div>para &amp; more</div>")
        _, _, corps = lire_mail(message_from_string(brut, policy=policy.default))
        self.assertEqual(corps, "first\nsecond\n\npara & more")


class Nom(unittest.TestCase):
    def test_slug(self):
        self.assertEqual(nom_fichier("2026-12-12", "Night Thoughts: été #2!", set()), "2026-12-12-night-thoughts-ete-2.txt")

    def test_doublon(self):
        self.assertEqual(nom_fichier("2026-12-12", "a", {"2026-12-12-a.txt"}), "2026-12-12-a-2.txt")

    def test_titre_sans_lettres(self):
        self.assertEqual(nom_fichier("2026-12-12", "!!!", set()), "2026-12-12-texte.txt")


if __name__ == "__main__":
    unittest.main()
