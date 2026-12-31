# FinOps (297-301)

## Avant / après sur dev (estimation OpenCost, USD par mois)

| Workload | CPU demandé | RAM demandée | Coût avant | Coût après | Écart |
|---|---|---|---|---|---|
| api | 100m → 30m | 128 → 144 Mi | 2,708 | 1,126 | -58 % |
| frontend | 100m → 20m | 128 → 192 Mi | 2,708 | 1,032 | -62 % |
| Total | 200m → 50m | 256 → 336 Mi | 5,416 | 2,158 | -60 % |

Tarifs par défaut d'OpenCost, mesures sur 15 minutes. Ce n'est pas une facture :
sur une seule VM, la dépense réelle ne change pas, mais de la capacité CPU est
libérée. La RAM demandée augmente, car le frontend dépassait sa demande.

## Demandé et consommé avant optimisation (24 h au plus, peu de trafic)

| Workload | CPU demandé (m) | CPU p95 (m) | RAM demandée (Mi) | RAM max (Mi) | CPU | RAM |
|---|---|---|---|---|---|---|
| arc-systems/arc-gha-rs-controller-557d5846d4-kw94z (manager) | 0 | 3 | 0 | 52 | sans request | sans request |
| arc-systems/portfolio-runners-66bdf57c-listener (listener) | 0 | 1 | 0 | 35 | sans request | sans request |
| argo-rollouts/argo-rollouts-6dd959cf78-dbk4w (argo-rollouts) | 0 | 5 | 0 | 95 | sans request | sans request |
| argocd/argocd-application-controller-0 (argocd-application-controller) | 0 | 29 | 0 | 395 | sans request | sans request |
| argocd/argocd-applicationset-controller-76c9bbbc9f-2gp72 (argocd-applicationset-controller) | 0 | 2 | 0 | 77 | sans request | sans request |
| argocd/argocd-redis-665bf4467d-5bgzs (redis) | 0 | 3 | 0 | 14 | sans request | sans request |
| argocd/argocd-repo-server-799f6c447c-cc2fx (argocd-repo-server) | 0 | 3 | 0 | 96 | sans request | sans request |
| argocd/argocd-server-7c54fc4fd9-fmzg5 (argocd-server) | 0 | 2 | 0 | 90 | sans request | sans request |
| cert-manager/cert-manager-64497b768f-6vvmn (cert-manager-controller) | 0 | 4 | 0 | 83 | sans request | sans request |
| cert-manager/cert-manager-cainjector-599cbf45f-h28nf (cert-manager-cainjector) | 0 | 5 | 0 | 146 | sans request | sans request |
| cert-manager/cert-manager-webhook-5487cf7cb-5db7r (cert-manager-webhook) | 0 | 2 | 0 | 65 | sans request | sans request |
| external-secrets/external-secrets-fb6d774b5-7mt4p (external-secrets) | 0 | 6 | 0 | 161 | sans request | sans request |
| kube-system/coredns-67db89f66d-c6npq (coredns) | 100 | 10 | 70 | 79 | surdimensionné | sous-dimensionné |
| kube-system/local-path-provisioner-56c6584955-8qc4c (local-path-provisioner) | 0 | 1 | 0 | 50 | sans request | sans request |
| kube-system/metrics-server-6dc596dfb8-gj5n5 (metrics-server) | 100 | 11 | 70 | 80 | surdimensionné | sous-dimensionné |
| kube-system/sealed-secrets-controller-68b754c44c-lgcvm (sealed-secrets-controller) | 0 | 2 | 0 | 72 | sans request | sans request |
| kube-system/svclb-traefik-f77ce76e-qn74l (lb-tcp-80) | 0 | 0 | 0 | 1 | sans request | sans request |
| kube-system/svclb-traefik-f77ce76e-qn74l (lb-tcp-443) | 0 | 0 | 0 | 0 | sans request | sans request |
| kube-system/traefik-68df944ff7-qgvpx (traefik) | 0 | 5 | 0 | 124 | sans request | sans request |
| kyverno/kyverno-admission-controller-756d9fcc75-492c4 (kyverno) | 100 | 14 | 128 | 138 | surdimensionné | sous-dimensionné |
| monitoring/grafana-ddc4db4bf-6kchn (grafana) | 50 | 267 | 128 | 203 | sous-dimensionné | sous-dimensionné |
| monitoring/prometheus-kube-state-metrics-56dc48fd89-gj6wq (kube-state-metrics) | 10 | 3 | 32 | 63 | surdimensionné | sous-dimensionné |
| monitoring/prometheus-server-7f9b58f4cd-72q7v (prometheus-server) | 100 | 44 | 256 | 728 | surdimensionné | sous-dimensionné |
| portfolio-production/api-64b75f7579-lfvqp (api) | 100 | 14 | 128 | 112 | surdimensionné | correct |
| portfolio-production/frontend-5b9456954d-gm7bx (frontend) | 100 | 0 | 128 | 53 | surdimensionné | surdimensionné |
| portfolio-production/postgres-788dbb5c69-g9xhb (postgres) | 50 | 0 | 128 | 32 | surdimensionné | surdimensionné |
| portfolio-staging/api-5f5cd8bc9b-487xb (api) | 50 | 13 | 64 | 100 | surdimensionné | sous-dimensionné |
| portfolio-staging/frontend-5db88c8c87-r7skv (frontend) | 50 | 0 | 64 | 42 | surdimensionné | correct |
| portfolio-staging/postgres-788dbb5c69-5k5xs (postgres) | 50 | 0 | 128 | 45 | surdimensionné | surdimensionné |
| portfolio/api-66d56ffc6b-9zkhb (api) | 100 | 13 | 128 | 117 | surdimensionné | correct |
| portfolio/frontend-669dfb6f44-mzmdc (frontend) | 100 | 0 | 128 | 168 | surdimensionné | sous-dimensionné |
| portfolio/postgres-5f54fbf545-ggjb7 (postgres) | 0 | 1 | 0 | 46 | sans request | sans request |
| registry/zot-8bbcb7798-t6rqh (zot) | 50 | 8 | 64 | 171 | surdimensionné | sous-dimensionné |
| velero/node-agent-knvkz (node-agent) | 0 | 3 | 128 | 93 | sans request | correct |
