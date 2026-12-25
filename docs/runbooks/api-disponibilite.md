# Runbook : disponibilité de l'API sous 99 %

## Impact
Plus de 1 % des requêtes échouent en 5xx depuis au moins 5 minutes.

## Diagnostic
1. Pods : `kubectl get pods -n portfolio`
2. Logs (Loki) : `{namespace="portfolio", app="api"} | json | status >= 500`
3. Ouvrir une trace depuis un log avec « Voir la trace ».
4. Base de données : `kubectl logs -n portfolio deploy/postgres --tail=50`
5. Dernier déploiement : `git log -3` dans le dépôt GitOps.

## Actions
- Après un mauvais déploiement : `git revert` du commit de déploiement, puis push.
- PostgreSQL indisponible : vérifier son pod et son volume.
- Pods saturés : vérifier `kubectl top pods -n portfolio`.

## Validation
L'alerte se résout et le taux de 5xx repasse sous 1 %.
