# Post-mortem : erreurs 500 sur l'API de dev, 01/01/2027

Exercice volontaire, sans recherche de responsable.

## Incident
Une livraison GitOps (`d78122c`) a activé `ERROR_RATE=0.5` sur l'API de dev et
retiré du Rollout les paliers Canary et l'analyse automatique.

## Impact
Environ 5 minutes et demie (12:23:52 à 12:29:16). Selon les relevés, de 11 à 23
requêtes de test sur 30 ont échoué au plus fort. Environnement de dev seulement.

## Cause
- Directe : variable `ERROR_RATE=0.5` livrée par Git.
- Contributive : le même commit a supprimé le garde-fou qui aurait annulé le
  déploiement, et rien n'empêche de pousser ce changement sur `main`.

## Détection
- Les erreurs sont apparues dans le relevé de trafic à 12:23:52.
- L'alerte `ApiSloDisponibiliteNonRespecte` n'est arrivée qu'à 12:30:32, soit
  6 min 40 s après, **après le rollback**. Elle exige 5 minutes d'erreurs.
- Diagnostic selon le runbook : pods prêts, logs Loki en 500, trace Tempo en
  erreur, PostgreSQL sain, `git log` désignant le commit fautif.

## Chronologie
| Heure | Événement |
|---|---|
| 12:22:43 | Commit `d78122c` puis push |
| 12:23:52 | Premières erreurs |
| 12:24:41 | Erreur 500 retrouvée dans Loki, puis sa trace dans Tempo |
| 12:27:51 | Rollback : `git revert` poussé (`32fe982`) |
| 12:29:16 | Premier relevé sans erreur |
| 12:30:32 | Alerte SLO déclenchée |
| 12:34:31 | Alerte résolue |

## Résolution
`git revert` du commit, synchronisé par Argo CD. Service rétabli environ
1 min 25 s après le push. Rollout `Healthy` ensuite.

## Actions préventives
| Action | Priorité |
|---|---|
| Protéger `main` du dépôt GitOps et exiger une relecture | Haute |
| Refuser par politique un Rollout sans analyse | Haute |
| Ajouter une alerte rapide pour un fort taux d'erreurs | Moyenne |
| Installer Alertmanager pour notifier | Moyenne |
| Mesurer aussi les erreurs au niveau de Traefik | Moyenne |
| Passer à 2 réplicas et revoir le délai des sondes | Moyenne |

## Preuves
![Déclenchement](declenchement.png)
![Pods](pods.png)
![Logs 500](loki-500.png)
![Trace en erreur](tempo-500.png)
![PostgreSQL](postgres.png)
![Historique Git](git-log.png)
![Retour à la normale](retour-normale.png)
