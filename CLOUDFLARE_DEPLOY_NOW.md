# Déployer DFINAXVEST sur Cloudflare Workers

## Wrangler est-il inclus ?

Oui : `wrangler` est déclaré dans `devDependencies` de `package.json` (CLI local au projet). Il est installé automatiquement lorsque vous exécutez `npm install` ou `npm ci`. Le binaire `node_modules` n'est volontairement pas empaqueté dans le ZIP : il dépend du système d'exploitation et doit être installé sur votre ordinateur ou dans l'environnement de build Cloudflare.

## Méthode A — depuis votre ordinateur (recommandée pour le premier déploiement)

Prérequis : Node.js 20 ou supérieur, npm, compte Cloudflare, dépôt PostgreSQL de production et identifiant Hyperdrive configuré.

1. Décompressez le ZIP. Ouvrez un terminal dans le dossier `dfinaxvest_v7` (celui qui contient `package.json` et `wrangler.jsonc`).
2. Installez les dépendances :

```bash
npm install
```

3. Connectez Wrangler à votre compte Cloudflare :

```bash
npm run cf:login
npm run cf:whoami
```

4. Dans `wrangler.jsonc`, remplacez `REPLACE_WITH_CLOUDFLARE_HYPERDRIVE_ID` par l'identifiant réel du binding Hyperdrive que vous avez créé dans le même compte Cloudflare. Ne publiez jamais vos mots de passe ou secrets dans ce fichier.
5. Ajoutez les secrets de production :

```bash
npx wrangler secret put AUTH_SECRET
npx wrangler secret put OTP_SECRET
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put OTP_FROM_EMAIL
```

Quand Wrangler demande une valeur, collez la valeur secrète correspondante. Utilisez des secrets uniques et forts.
6. Construisez et déployez :

```bash
npm run cf:deploy
```

## Méthode B — déploiement automatique depuis le tableau de bord Cloudflare

Cloudflare ne propose pas de champ où coller tout le code source d'une application Next.js. Le moyen normal est de mettre le dossier du projet dans un dépôt GitHub, puis de connecter ce dépôt à Workers Builds.

1. Décompressez le ZIP.
2. Créez un dépôt GitHub privé, par exemple `dfinaxvest-web`, et envoyez-y le CONTENU du dossier `dfinaxvest_v7` (pas le dossier ZIP lui-même). Le fichier `package.json` doit être à la racine du dépôt.
3. Dans Cloudflare Dashboard, ouvrez **Workers & Pages → Create application → Connect to Git** et sélectionnez ce dépôt.
4. Paramètres du build :
   - Root directory : `/` (racine du dépôt)
   - Build command : `npm run cf:build`
   - Deploy command : `npm run cf:publish`
   - Preview command : `npm run cf:build` (facultatif; le preview local reste `npm run cf:preview`)
5. Configurez le binding Hyperdrive et les secrets de production dans les paramètres du Worker. Remplacez également l'identifiant Hyperdrive de `wrangler.jsonc` avant le premier déploiement.
6. Vérifiez d'abord l'URL `workers.dev`, puis associez `dfinaxvest.com` et `www.dfinaxvest.com` au Worker dans **Settings → Domains & Routes** ou via les routes `custom_domain` déjà déclarées.

## Important : blocages à résoudre avant un vrai site public

- Le `wrangler.jsonc` contient encore un identifiant Hyperdrive fictif. Le déploiement échouera tant qu'il n'aura pas été remplacé par un identifiant créé dans votre compte Cloudflare.
- Le projet utilise Prisma avec son client PostgreSQL standard. La configuration actuelle ne prouve pas encore que le client Prisma est correctement relié à Hyperdrive dans le runtime Workers. Il faut implémenter et tester un adaptateur Prisma compatible Workers/Hyperdrive avant d'activer les routes qui interrogent la base. La simple présence du binding Hyperdrive ne fait pas cette connexion automatiquement.
- Il faut exécuter et valider les migrations sur une base de données de production sauvegardée avant l'ouverture du site. Ne lancez pas les comptes de démonstration en production.
- Les transferts actuels sont des écritures comptables internes de démonstration uniquement. Ils ne déplacent pas de fonds et ne sont pas reliés à PPF Banka ou à un réseau de paiement. Gardez les services financiers réels désactivés tant que les autorisations et l'intégration contractuelle ne sont pas vérifiées.

## Documentation officielle

- OpenNext Cloudflare : https://opennext.js.org/cloudflare/get-started
- Cloudflare Workers Builds : https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
