# TITI'S IPOD

Un baladeur années 2000 dans le navigateur, pour présenter mes playlists Spotify (lien de la bio Instagram).

## Changer les playlists

1. Modifier `playlists.txt` : une ligne par playlist, au format `lien Spotify | titre affiché | humeur`.
2. Lancer `npm run maj`. Le script télécharge les pochettes et l'aperçu (nombre de titres, durée, artistes), puis régénère `donnees/playlists.js`. Il faut Node 20 ou plus récent, sans aucune installation.
3. Relancer `npm run maj` quand une pochette ou le contenu d'une playlist change sur Spotify.

Une playlist doit être **publique** sur Spotify pour que son aperçu affiche ses titres.

## Voir le site en local

`npm run serve`, puis ouvrir http://127.0.0.1:8777/

## Vérifier

`npm test` (tests intégrés à Node, aucune dépendance).

## Publier

Le site est statique : il suffit de pousser le dossier sur GitHub et d'activer GitHub Pages (branche `main`, racine). Il faut ensuite tester depuis la bio Instagram, sur iPhone et sur Android, que le deuxième appui ouvre bien l'appli Spotify.
