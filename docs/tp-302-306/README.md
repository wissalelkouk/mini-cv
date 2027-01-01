# Chaos Engineering (302-306)

Chaos Mesh sur k3s, cible : l'API de dev (1 réplica).

| Incident | Observation | Détection | Récupération automatique |
|---|---|---|---|
| Suppression du pod (11:46:58) | HTTP 503 à 11:47:17 | `ApiPodRecree` à 11:48:04, logs Loki | HTTP 200 à 11:47:33 |
| Latence 500 ms (11:54:34) | Réponse 1,02 s puis HTTP 503 | `ApiReseauLent` à 11:56:07, `ApiIndisponible` à 11:57:09 | Stable à 12:00:30 |
| Indisponibilité (12:06:29) | HTTP 502 puis 503 | `ApiIndisponible` à 12:09:05 | HTTP 200 à 12:11:12 |

## Constats
- La latence est devenue une coupure. Cause probable : la sonde de disponibilité
  expire après 1 s et retire le seul pod du service.
- L'alerte SLO n'est pas apparue : elle compte les erreurs vues par l'API, pas
  les 503 renvoyés par Traefik.
- Tempo fonctionne (trace d'une requête normale), mais n'a pas aidé à identifier
  ces trois incidents.
- Pas d'Alertmanager : les alertes sont visibles, aucune notification n'est envoyée.

## Preuves
![Nouveau pod dans Loki](loki-pod-kill.png)
![Latence](grafana-latence.png)
![Alerte indisponibilité](alerte-indispo.png)
![Relevé de l'indisponibilité](chaos-indispo.png)
![Pods prêts](grafana-indispo.png)
![Trace Tempo](tempo-trace.png)
