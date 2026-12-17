# Campus Santé Connecté — version à héberger (compteur anonyme réel)

Contenu : `index.html` (tout le site en un fichier) + `apps-script/Code.gs` (serveur de comptage).

## 1. Créer le serveur de comptage (10 min, gratuit)
1. Créez un Google Sheet vide (nom libre) → **Extensions → Apps Script**.
2. Collez le contenu de `apps-script/Code.gs`, enregistrez.
3. **Paramètres du projet → Propriétés du script** : ajoutez `ADMIN_KEY` = votre code secret (long, que vous seul connaissez).
   Facultatif : `ALERT_EMAIL` = e-mail de l'infirmerie pour être prévenu à chaque alerte.
4. **Déployer → Nouveau déploiement → Application web** : Exécuter en tant que **Moi**, accès **Tout le monde**. Copiez l'URL `…/exec`.

## 2. Brancher le site
Dans `index.html`, cherchez `API_URL:""` et collez l'URL entre les guillemets.

## 3. Mettre en ligne
Déposez `index.html` sur Netlify Drop, GitHub Pages, Cloudflare Pages ou votre hébergeur.
Vous obtenez l'adresse publique du site.

## 4. Code QR
Ouvrez `https://VOTRE-SITE/#admin`, entrez votre `ADMIN_KEY`, descendez à « Code QR d'accès anonyme », collez l'adresse du site, **Générer**, **Télécharger**, puis imprimez et affichez.

## Ce que vous contrôlez
- Connectés maintenant, visites du jour, visiteurs uniques sur 7 jours, pages les plus vues, urgences et questions à traiter : page `#admin`, protégée par `ADMIN_KEY` (vérifiée côté serveur).
- Vous pouvez changer ou révoquer la clé à tout moment ; vous possédez le Sheet et toutes les données.

## Anonymat
Aucun nom, e-mail ni compte. Un visiteur = un code aléatoire temporaire (effacé à la fermeture de l'onglet). Aucune IP n'est enregistrée. Seul le champ « téléphone » de l'alerte est personnel, et facultatif.
Ne pas oublier : le propriétaire du Sheet voit les questions et alertes ; informez les étudiants de qui y a accès.
