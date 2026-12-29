# GitLab CI/CD : comparaison (269-270)

Pipeline reproduit : tests de l'API, Gitleaks, Semgrep, construction et scan Trivy.
Les 4 jobs ont réussi en 22 minutes sur un runner auto-hébergé.

![Pipeline GitLab](gitlab-pipeline.png)

| Critère | Jenkins | GitHub Actions | GitLab CI/CD |
|---|---|---|---|
| Configuration | `Jenkinsfile` (Groovy) | YAML dans `.github/workflows` | `.gitlab-ci.yml` |
| Runners | Agents à gérer (ici la VM) | Hébergés ou auto-hébergés (ARC) | Partagés ou GitLab Runner |
| Secrets | Credentials Jenkins | Secrets, environnements, OIDC | Variables protégées ou masquées, OIDC |
| Sécurité | Dépend des plugins et de l'administration | `permissions` par job | Branches et variables protégées |
| Maintenance | Serveur et plugins à maintenir | Faible avec les runners hébergés | Faible sur GitLab.com, plus forte avec son propre runner |
| Intégration Git | Plugins et webhooks | Native avec GitHub | Native avec GitLab |

## Constats
- Les runners partagés demandaient une vérification d'identité par carte bancaire.
- Le premier essai a dépassé 1 h en téléchargeant l'image Node.
- Le socket Docker de la VM a été monté dans les jobs : cela donne un accès
  équivalent à administrateur. Le runner a été supprimé après le test.
