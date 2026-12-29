# DevSecOps Portfolio : tâches 243 à 268

Progressive delivery, opérateur PostgreSQL, reprise après sinistre, IAM, service mesh et sécurisation de la CI/CD.

## Environnement
- VM Ubuntu avec **k3s v1.37.2** à un seul nœud, 4 CPU et environ 5,3 Go de RAM. Des composants ont été mis en pause selon les exercices.
- Déploiement GitOps : Jenkins publie l'image dans Zot et met à jour `overlays/dev` ; Argo CD synchronise.
- Code : `wissalelkouk/mini-cv`. Manifestes : `wissalelkouk/devsecops-portfolio-gitops`.
- Argo Rollouts 1.11.0, Traefik 3.7.15, CloudNativePG 1.31.0 (plugin Barman Cloud 0.16.0), Velero 1.18.2, Keycloak 26.8.3, Istio 1.32.2, Actions Runner Controller 0.15.1.

## Bilan

| Tâches | Sujet | État |
|---|---|---|
| 243-248 | Progressive delivery | Réalisé sur dev |
| 249-252 | CloudNativePG | Réalisé avec une instance |
| 253-256 | Velero | Réalisé |
| 257-261 | Keycloak et OIDC | 259 partielle : API protégée, pas de connexion dans le frontend |
| 262-265 | Istio | Démonstration dans un namespace séparé |
| 266-268 | CI/CD | 266 partielle : fédération cloud non démontrée |

## 47. Progressive Delivery

### 243-244. Argo Rollouts et Blue/Green
Le Rollout `api` réutilise le Deployment existant (`workloadRef`). La nouvelle version attend en preview, pendant que la version active continue de servir.

![Blue/Green en pause](docs/captures/bluegreen-pause.png)

Après promotion (sortie console) :
```text
Healthy
api-b6f4bb658-q65ww   1/1   Running
api           b6f4bb658
api-preview   b6f4bb658
200
```

### 245-246. Canary 10 → 25 → 50 → 100 %
Les poids sont appliqués par un `TraefikService`. Relevé toutes les 30 s, avec HTTP 200 à chaque mesure :

| Heure | Trafic vers la nouvelle version | État |
|---|---|---|
| 14:49 | 10 % | Pause |
| 14:52 | 25 % | Pause |
| 14:55 | 50 % | Pause |
| 14:58 | 100 % | Healthy |

**Limite :** ces poids concernent le trafic passant par Traefik (`portfolio.local/api`), pas les appels internes au service `api`.

### 247. Rollback automatique
Une `AnalysisTemplate` interroge Prometheus toutes les 30 s et calcule le taux de réponses 5xx de la nouvelle version, seuil 5 %. Avec `ERROR_RATE=0.5` sur dev, l'analyse a échoué deux fois et Argo Rollouts a remis 100 % du trafic sur la version stable.

![Rollback automatique](docs/captures/rollback.png)

La première version de la règle acceptait une analyse sans aucune mesure. Elle a été corrigée : sans trafic, le résultat est désormais non concluant.

### 248. Feature Flag avec OpenFeature
Le fournisseur flagd d'OpenFeature lit les flags dans un fichier monté depuis un ConfigMap, sans serveur flagd. Le flag `new-projects-view` était à `off` dans le pod. Après passage à `on` par Git :
```text
NAME                  READY   STATUS    RESTARTS   AGE
api-87d5b47c7-5vmdx   1/1     Running   0          31m
badges : 4
```
Le pod n'a pas changé.

| | Déploiement technique | Activation fonctionnelle |
|---|---|---|
| Ce qui change | Image ou manifeste, donc nouveaux pods | Valeur d'un flag |
| Retour arrière | Rollback | Flag à `off` |

## 48. PostgreSQL Operator

### 249-250. Installation et déploiement
CloudNativePG et le plugin Barman Cloud ont été installés, puis un cluster `pg-portfolio` dans `portfolio-db`. La base du portfolio n'a pas été migrée. Floci fournit le S3.

### 251. Deployment classique ou CloudNativePG
Comparaison des fonctionnalités, à partir de la conception des deux approches.

| Critère | Deployment + PVC | CloudNativePG |
|---|---|---|
| Réplication | À construire soi-même | Primaire et réplicas en streaming |
| Failover | Redémarrage du pod | Promotion automatique avec au moins 2 instances |
| Services | Un seul | `-rw`, `-ro`, `-r` |
| Sauvegarde et PITR | Scripts à écrire | Sauvegardes et archivage des WAL |
| Complexité | Faible | CRD et opérateur à maintenir |

Une seule instance a été déployée : **la bascule automatique n'a pas été testée**.

### 252. Sauvegarde vers S3
Sauvegarde `completed`, archivage continu actif, fichiers `base/` et `wals/` présents. La restauration de cette sauvegarde CNPG n'a pas été testée.

![Sauvegarde CloudNativePG](docs/captures/cnpg-backup.png)

## 49. Sauvegarde et Disaster Recovery (253-256)
Velero utilise un bucket S3 de Floci et sauvegarde aussi le contenu du volume PostgreSQL. Argo CD était en pause pendant l'exercice.

| Étape | Résultat |
|---|---|
| Sauvegarde de `portfolio` | 190 éléments sur 190, 0 erreur, volume de 48,6 Mo |
| Suppression du namespace | `NotFound`, application en HTTP 404 |
| Restauration | `Completed` en 2 min 22 s, 0 erreur, 14 avertissements non analysés |
| Vérification | Donnée témoin retrouvée, API en HTTP 200 |

Donnée témoin avant suppression :
![Donnée témoin](docs/captures/velero-donnee-temoin.png)

Sauvegarde (les erreurs `no such host` viennent du client `velero`, qui ne résout pas le nom interne de Floci) :
![Sauvegarde Velero](docs/captures/velero-backup.png)

Suppression :
![Suppression](docs/captures/velero-suppression.png)

Restauration :
![Restauration](docs/captures/velero-restore.png)

**Limite :** Floci est dans le même cluster. Le test couvre la perte d'un namespace, pas celle du cluster.

## 50. IAM et authentification (257-261)
Realm `portfolio`, clients OpenID Connect et rôles `user` < `developer` < `admin`.

![Realm](docs/captures/keycloak-realm.png)
![Rôles des comptes de test](docs/captures/keycloak-roles.png)

L'API vérifie signature, émetteur, audience, expiration et rôle.

| Requête | Résultat |
|---|---|
| `DELETE /api/admin/cache` sans token | 401 |
| Même requête, `alice` (user) | 403 |
| Même requête, `boss` (admin) | 200 |
| `GET /api/me`, `alice` | 200 |

![Accès refusé et autorisé](docs/captures/authz.png)

CodeQL a d'abord bloqué la Pull Request (2 alertes élevées). Après ajout d'une limitation de débit sur ces routes, les contrôles sont passés.

![CodeQL bloque](docs/captures/codeql-bloque.png)
![Contrôles réussis](docs/captures/codeql-corrige.png)

**Limites :** pas de page de connexion dans le frontend. Keycloak tourne en mode `start-dev`, et le client `portfolio-cli` avec mot de passe direct est réservé au laboratoire.

## 51. Service Mesh (262-265)

### 262. Istio et Linkerd
Seul Istio a été installé ; la comparaison avec Linkerd est documentaire.

| Critère | Istio | Linkerd |
|---|---|---|
| Proxy | Envoy (sidecar) ou mode ambient | Micro-proxy Rust |
| Prise en main | Plus lourd, plus riche | Plus léger et simple |
| mTLS | Configurable avec `PeerAuthentication` | Automatique entre pods maillés |
| Trafic | Règles très complètes | Essentiel, via Gateway API |

### 263-264. mTLS
Démonstration dans `mesh-lab` avec un client « frontend » et une API d'exemple, en mode `STRICT`. Le client maillé est identifié par une identité `spiffe://` ; un pod hors maillage est rejeté.

![mTLS](docs/captures/mtls.png)

### 265. Répartition entre deux versions
76 réponses `v1` et 24 `v2` sur 100 requêtes (règle 80/20). Avec `x-beta: true`, 10 sur 10 en `v2`.

![Répartition du trafic](docs/captures/traffic-split.png)

| | VirtualService Istio | Canary Argo Rollouts |
|---|---|---|
| Poids | Fixés à la main | Évoluent par paliers |
| Analyse et rollback | Aucun dans cette règle | Automatiques avec Prometheus |
| Usage | Coexistence de versions, A/B par en-tête | Mise en production d'une version |

## 52. Sécurisation de la CI/CD

### 266. OIDC et jetons éphémères
Aucune clé cloud statique n'a été trouvée dans les workflows GitHub Actions. `sign-images.yml` demande `id-token: write` (jeton OIDC). `GITHUB_TOKEN` est généré pour chaque job. Il reste des secrets statiques : `SEMGREP_APP_TOKEN`, et dans Jenkins les identifiants Git, Zot, Cosign et NVD. La fédération avec un fournisseur cloud n'a pas été démontrée.

Un jeton éphémère expire vite et peut être limité à un contexte précis. S'il fuite, il est exploitable moins longtemps qu'un secret statique, valable jusqu'à sa révocation.

### 267-268. Runners dans Kubernetes et moindre privilège
- GitHub App avec les permissions Administration (écriture) et Metadata (lecture), installée sur `mini-cv`.
- Namespace `arc-runners` en Pod Security `restricted`, quota et NetworkPolicy (son blocage n'a pas été testé).
- ServiceAccount limité à la lecture du Rollout `api`.
- Runners éphémères : 0 au repos, 1 au maximum, supprimés après le job.
- Workflow de test avec `permissions: {}`.

![GitHub App](docs/captures/github-app.png)

Le job lit le Rollout mais pas les secrets :
![Job sur le runner](docs/captures/runner-job.png)

Le pod disparaît après le job :
![Runner éphémère](docs/captures/runner-ephemere.png)

## État à la fin des travaux
![État final](docs/captures/etat-final.png)

`portfolio-dev` est `Synced` et `Healthy`. Staging et production sont `Healthy` mais `OutOfSync` au moment de la capture : écart à corriger après la remise en route.

## Difficultés rencontrées
- Mémoire limitée : redémarrages en boucle, puis mise en pause de composants selon les exercices.
- CRD d'Argo Rollouts trop volumineuses : installation avec `--server-side`.
- Téléchargements d'images lents ou coupés : nouvelles tentatives, et redémarrage de k3s pour débloquer le runner.

## Améliorations possibles
- Ajouter la connexion OIDC (PKCE) au frontend.
- Tester la restauration CloudNativePG et la bascule avec plusieurs instances.
- Stocker les sauvegardes hors du cluster.
- Épingler les images encore en `latest` (Floci, runner).
- Traiter les alertes de sécurité ouvertes du dépôt.
