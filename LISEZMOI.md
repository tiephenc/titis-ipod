# titi

Mon site perso, lien de la bio Instagram, qui remplace mon Linktree. C'est un fil vertical façon Reels, pensé pour le navigateur d'Instagram : un écran par section, qu'on fait défiler de haut en bas. D'abord ma carte de contact pro (adresse, copier, formulaire d'e-mail), puis l'iPod, puis chaque objet, utilisable sur place. Les points à droite montrent où on en est et permettent d'y sauter.

| Objet | Adresse | Mène à |
|---|---|---|
| iPod | `#ipod` | mes 7 playlists Spotify |
| Insta · TikTok | `#camescope` | deux grandes cartes : un polaroïd vers Instagram @flashedbytiti, un petit écran vidéo vers TikTok @tiephen_ |
| Films & séries | `#tele` | en affiches : le dernier vu en grand, les quatre d'avant en petit ; onglet films (Letterboxd, avec notes), onglet séries (Bingers @titii). Les affiches viennent des flux, hotlinkées sans referrer |
| Téléphone à clapet | `#telephone` | répertoire de mes comptes, et un petit mot dans mes DM Instagram (@tiephen_) |
| Blog | `#blog` | mes textes |

On peut partager un objet précis : `https://tiephenc.github.io/titis-ipod/#blog`.

## Publier un texte sur le blog

### Par e-mail (le plus simple)

Depuis ma zohomail, j'envoie un e-mail à l'adresse Gmail du blog : **l'objet est le titre, le corps est le texte** (une ligne vide entre deux paragraphes, la signature est retirée). En moins de 20 minutes, il est en ligne. Les e-mails qui ne viennent pas de mon adresse, ou dont Gmail ne peut pas prouver qu'ils viennent bien d'elle, sont ignorés.

Réglage, une seule fois :
1. Créer une adresse Gmail réservée au blog, activer la validation en deux étapes, puis créer un « mot de passe d'application » (Compte Google › Sécurité › Mots de passe des applications).
2. Sur GitHub, dans le dépôt : Settings › Secrets and variables › Actions › New repository secret, créer `BLOG_IMAP_USER` (l'adresse Gmail du blog), `BLOG_IMAP_MOT_DE_PASSE` (le mot de passe d'application, 16 lettres) et `BLOG_EXPEDITEUR` (ma zohomail).

Pour retirer un texte : supprimer son fichier dans `textes/` sur GitHub.

### Depuis GitHub

1. Sur GitHub (appli ou site), ouvrir le dossier `textes/` et créer un fichier nommé `AAAA-MM-JJ-nom.txt`, par exemple `2026-12-24-noel.txt`. La date du nom est la date affichée.
2. La **première ligne** est le titre. Le reste est le texte. Une ligne vide sépare deux paragraphes, et les retours à la ligne simples sont gardés.
3. Valider (« Commit »). Le site se met à jour tout seul en une à deux minutes.

Pour retirer un texte, supprimer le fichier. Un fichier qui ne suit pas ce format est ignoré (c'est le cas de `textes/LISEZMOI.txt`).

## Ce qui se met à jour tout seul

Toutes les 3 heures, GitHub relit mes playlists Spotify (pochettes, titres, aperçu), mon flux Letterboxd (`https://letterboxd.com/t1ephen/rss/`) et ma page publique Bingers (`https://bingers.app/@titii`), puis republie le site s'il y a du nouveau. Les textes du blog sont relus à chaque modification. Si une source ne répond pas, les anciennes données restent et GitHub m'envoie un e-mail.

## Changer les playlists

1. Modifier `playlists.txt` : une ligne par playlist, au format `lien Spotify | titre affiché | réponse à « how do YOU feel? »`. Sans réponse, la playlist n'apparaît que dans le carrousel.
2. Pousser le fichier : la mise à jour automatique s'occupe du reste (ou `npm run maj` en local).

Une playlist doit être **publique** sur Spotify pour que son aperçu affiche ses titres.

## En local

- `npm run serve`, puis ouvrir http://127.0.0.1:8777/
- `npm test` : tests intégrés à Node, aucune dépendance.
- `npm run maj` : playlists, films et textes ; `npm run textes` : textes seulement.

## Mes tops Spotify dans l'iPod (MENU → top artists / top albums this month, album of my year)

Toutes les 3 heures, `npm run tops` lit mes artistes et morceaux les plus écoutés des 4 dernières semaines (période calculée par Spotify, glissante), et l'« album of my year » sur les 6 derniers mois (la période longue de Spotify couvre plusieurs années)
(Spotify ne classe pas les albums : ils sont déduits des morceaux). Il faut Spotify Premium
(règle de Spotify depuis février 2026 pour les applis personnelles).

Mise en place, une seule fois :

1. Sur https://developer.spotify.com/dashboard, « Create app » : nom libre, Redirect URI
   `http://127.0.0.1:8888/callback`, cocher « Web API ».
2. Dans un terminal, dans ce dossier : `npm run spotify:autoriser`, coller le Client ID et le
   Client secret, puis accepter dans le navigateur. Les trois secrets (SPOTIFY_CLIENT_ID,
   SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN) sont rangés dans GitHub par `gh`, sans être
   affichés.

Tant que ce n'est pas fait, les entrées « top » n'apparaissent pas dans le menu.
