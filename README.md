# Notice IA - Application mobile (Expo + React Native)

Application mobile de type "manuel de fonctionnement" de l'IA, avec:
- Accueil (stats de progression)
- Manuel par chapitres (bases, prompts, limites, ethique)
- Manuel enrichi (Apps, Projects, Historique/Memoire, Codex, installation PC)
- Quiz interactif (score et best score)
- Coach de prompts via backend securise OpenAI
- Ecran Parametres (URL backend editable, test connexion, reset progression)
- Cle API optionnelle dans l'app (avec bouton effacer)
- Comptes utilisateurs backend (inscription/connexion/session)
- Quotas journaliers par utilisateur (requetes + taille prompts)

## Lancer le projet

```bash
npm install
npm run server
```

Dans un deuxieme terminal:

```bash
npm run start
```

Ensuite:
- `a` pour Android (emulateur)
- `w` pour Web
- QR code avec Expo Go sur mobile

## Build APK en autonomie (EAS cloud)

```bash
npm install -g eas-cli
eas login
cd /home/nabucodeoneother/Documents/projet_react_native/notice_openAI
eas build:configure
npm run build:apk
```

A la fin du build, EAS fournit un lien de telechargement `.apk` installable sur Android.

Pour Play Store (AAB):

```bash
npm run build:aab
```

## Configuration OpenAI (coach securise)

Creer un fichier `.env` a la racine pour le serveur (tu peux partir de `.env.example`):

```bash
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
APP_SERVER_SECRET=une_valeur_longue_et_aleatoire
TOKEN_TTL_SECONDS=2592000
DAILY_REQUEST_LIMIT=40
DAILY_PROMPT_CHAR_LIMIT=25000
```

Configurer aussi l'URL backend pour l'app Expo:

```bash
EXPO_PUBLIC_BACKEND_URL=http://localhost:8787
```

Si tu testes sur telephone physique, remplace `localhost` par l'IP locale de ton PC.

## Utilisation sur telephone (Pixel / Android physique)

- Lancer `npm run server`
- Lancer `npm run android`
- Dans l'app: `Parametres` -> renseigner l'URL backend avec l'IP locale du PC (ex: `http://192.168.68.102:8787`)
- Utiliser le bouton `Tester` pour verifier la connexion

## Structure

- `App.tsx`: navigation stack + chargement/sauvegarde progression
- `src/content.ts`: donnees des chapitres et questions du quiz
- `src/screens/*`: ecrans Accueil, Manuel, Quiz, Coach, Parametres
- `src/storage/progressStorage.ts`: persistance AsyncStorage
- `src/storage/settingsStorage.ts`: persistance URL backend + cle API locale + session auth
- `src/services/openaiCoach.ts`: appel backend `/api/coach` ou API directe
- `src/services/backendAuth.ts`: register/login/verification session
- `server/index.js`: API backend (auth + quota + proxy OpenAI)
- `server/lib/auth.js`: token signe + hash mot de passe
- `server/lib/db.js`: stockage JSON local des utilisateurs et usages

## Version actuelle

- Parcours d'apprentissage guide
- Exemples de prompts
- Explications ChatGPT: Apps, Projects, Historique/Memoire, Codex
- Guide installation ChatGPT sur Windows/macOS/Linux
- Quiz score final + best score persistant
- Chapitres lus persistants
- Favoris chapitres persistants
- Recherche chapitres + filtre favoris
- Coach de prompts via backend OpenAI
- Parametres backend dans l'app + test de connectivite
- Session utilisateur backend dans l'app (creer compte, login, logout, verifier session)
- Reset progression utilisateur
- Quota utilisateur visible dans l'ecran Coach (mode backend)

## Prochaines evolutions

- Recherche dans les chapitres
- Mode hors-ligne enrichi
- Sync cloud managee (PostgreSQL / Supabase / Firebase)
- Espace admin (gestion utilisateurs, blocage, metriques)
