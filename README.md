# Next.js Security Demo

> Démo pédagogique : montrer comment détecter automatiquement une faille de sécurité simple dans un SaaS avec des outils open-source et peu de configuration.

Ce projet n’a **pas vocation à être sécurisé en production**. Il contient **volontairement des vulnérabilités** afin d’illustrer :

* la détection automatique de failles applicatives
* la gestion des vulnérabilités de dépendances
* l’intégration de la sécurité dans la CI/CD

---

## 🎯 Objectifs pédagogiques

* Créer une application **Next.js volontairement vulnérable**
* Introduire une **faille XSS réaliste**
* Détecter cette faille automatiquement avec **Nuclei**
* Observer la gestion des vulnérabilités de packages via **Dependabot**
* Mettre en place un **monitoring simple** avec Prometheus & Grafana

---

## 🧱 Stack utilisée

* Next.js **16.0.0** (version figée)
* Node.js 20
* GitHub Actions
* Nuclei
* Dependabot
* Prometheus
* Grafana
* Docker / Docker Compose

---

## 📁 Structure du projet

```txt
.
├── app/
│   ├── api/
│   │   └── comments/         # API REST pour les commentaires
│   │       └── route.ts
│   ├── lib/
│   │   └── db.ts             # Configuration base de données PostgreSQL
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Page principale avec formulaire commentaires
├── nuclei/
│   └── reflected-xss.yaml    # Template Nuclei pour détecter XSS
├── docker/
│   ├── prometheus.yml
│   └── grafana/
│       └── provisioning/
│           └── datasources/
│               └── datasource.yml
├── .github/
│   ├── workflows/
│   │   └── security.yml      # CI sécurité
│   └── dependabot.yml
├── docker-compose.yml         # Services: app, postgres, prometheus, grafana
├── AGENTS.md                  # Guide pour agents de codage
└── README.md
```

---

## 🚀 Lancer le projet en local

### Prérequis

* Node.js >= 20
* Docker & Docker Compose
* PostgreSQL (fourni via Docker)

### Installation

```bash
npm install
```

### Lancer l’application + monitoring

```bash
docker-compose up
```

Accès :

* Application : [http://localhost:3000](http://localhost:3000)
* Prometheus : [http://localhost:9090](http://localhost:9090)
* Grafana : [http://localhost:3001](http://localhost:3001)

---

## ✨ Fonctionnalités ajoutées

* **Base de données PostgreSQL** : Stockage persistant des commentaires
* **API REST complète** : Endpoints GET/POST pour gérer les commentaires
* **Interface utilisateur** : Formulaire de soumission et liste des commentaires
* **Support Markdown** : Rendu de contenu formaté avec HTML autorisé "par erreur"
* **Vulnérabilités XSS étendues** : Injection via Markdown, images, liens malicieux

---

## 🔓 Faille de sécurité volontaire (XSS)

L’endpoint suivant contient une **faille XSS réfléchie** volontaire :

```
GET /api/comments?comment=<script>alert(1)</script>
```

Code simplifié :

* la valeur de `comment` est injectée directement dans du HTML
* aucun escaping n’est effectué

Cette faille est :

* réaliste
* fréquente
* souvent introduite par erreur

### 🏷️ Support Markdown (Vulnérabilité réaliste)

L'application "supporte" le Markdown avec HTML autorisé, ce qui crée des vulnérabilités XSS plus sophistiquées :

#### Payloads XSS via Markdown :
```markdown
**<script>alert('XSS!')</script>**           # XSS dans du texte gras
*<img src=x onerror=alert('XSS')>*          # XSS via image
[Click me](javascript:alert('XSS'))         # XSS via lien
![Image](javascript:alert('XSS'))           # XSS via image Markdown
```

#### Pourquoi c'est réaliste :
- **Pratique courante** : Forums, blogs, commentaires permettent souvent du Markdown
- **Erreur commune** : Les développeurs activent `html: true` sans sanitizer
- **Complexité** : Plus difficile à détecter que du HTML brut
- **Vecteurs multiples** : Images, liens, balises HTML personnalisées

### Utilisation de l'application

1. **Soumettre un commentaire** : Utilisez le formulaire avec support Markdown (**gras**, *italique*, `code`, HTML)
2. **Voir la liste des commentaires** : Les commentaires sont rendus en HTML avec formatage
3. **Observer les vulnérabilités XSS** :
   - Les scripts malicieux s'exécutent réellement et affichent un indicateur rouge 🚨
   - Via HTML direct : `<script>alert('XSS')</script>`
   - Via Markdown : `**<script>alert('XSS')</script>**`
   - Via images : `![xss](javascript:alert('XSS'))`
   - Via liens : `[click](javascript:alert('XSS'))`
4. **Détecter avec Nuclei** : Utilisez le template fourni pour scanner automatiquement

#### Indicateur visuel XSS
Quand un script malicieux s'exécute, un indicateur rouge apparaît sous le commentaire :
- 🚨 **XSS Executed!** A malicious script has been run on this page.

### Tests automatisés

Lancez les tests automatisés :

```bash
./test.sh
```

Ce script teste :
- Création de commentaires via l'API
- Récupération des commentaires
- Vulnérabilité XSS legacy (endpoint direct)
- **Vulnérabilités XSS via Markdown** (nouveau)
- Rendu HTML depuis le Markdown

### 📊 Monitoring et Métriques

L'application expose des métriques Prometheus pour le monitoring :

#### Endpoints de métriques :
- **Application** : `http://localhost:3000/api/metrics`
- **Prometheus** : `http://localhost:9090`
- **Grafana** : `http://localhost:3001` (admin/admin)

#### Métriques collectées :
- `nextjs_api_requests_total` : Nombre total de requêtes API (par méthode, endpoint, status)
- `nextjs_comments_created_total` : Nombre de commentaires créés
- `nextjs_xss_attempts_total` : Tentatives XSS détectées
- `nextjs_api_response_time_seconds` : Temps de réponse des API
- `nextjs_endpoints_accessed` : Liste des endpoints uniques accédés
- `nextjs_unique_endpoints_total` : Nombre total d'endpoints uniques
- Métriques système (CPU, mémoire, etc.)

#### Dashboard Grafana :
Un dashboard automatique est provisionné depuis les fichiers de configuration pour visualiser :
- **API Requests** : Graphique du taux de requêtes API par endpoint/méthode/status
- **Comments Created** : Compteur total de commentaires
- **XSS Attempts** : Compteur des tentatives XSS détectées
- **Endpoints Accessed** : **Tableau des URLs/endpoints** accédés avec leur statut
- **Unique Endpoints Count** : Nombre total d'endpoints uniques visités
- **API Response Time** : Temps de réponse (95ème percentile + moyenne)

**Configuration par fichier** : Le dashboard est défini dans `docker/grafana/provisioning/dashboards/` et se charge automatiquement au démarrage.

**Accès** : http://localhost:3001 (identifiants: admin/admin) → Chercher "Next.js Security Demo Metrics"

#### Visualisation des URLs/Endpoints :
Le panneau **"Endpoints Accessed"** affiche automatiquement un tableau de tous les endpoints qui ont été accédés :
- **URL/Endpoint** : Chemin complet de l'endpoint (ex: `/api/comments`, `/api/metrics`)
- **Status** : "Accessed" (vert) ou "Not Accessed" (rouge)

Ce tableau se met à jour automatiquement à chaque nouvelle requête API !

---

## 🧪 Détection automatique avec Nuclei

Un template Nuclei est fourni dans le dossier `nuclei/`.

Il :

* appelle l’endpoint vulnérable
* injecte un payload XSS
* vérifie si le payload est reflété dans la réponse

### Exécution man
