set -u
case "${1:-}" in
  kill)    KIND=PodChaos; MIN=5; SPEC="action: pod-kill, mode: one" ;;
  latence) KIND=NetworkChaos; MIN=7; SPEC="action: delay, mode: all, duration: 5m, delay: {latency: 500ms}" ;;
  indispo) KIND=PodChaos; MIN=7; SPEC="action: pod-failure, mode: all, duration: 4m" ;;
  *) echo "scénario : kill, latence ou indispo"; exit 1 ;;
esac
NAME="tp-$1"
kubectl -n monitoring port-forward svc/prometheus-server 9090:80 >/dev/null & PF=$!
trap 'kubectl -n chaos-mesh delete $KIND $NAME --ignore-not-found; kill $PF' EXIT
sleep 5
releve() {
  H=$(curl -sk -m 10 -o /dev/null -w '%{http_code} %{time_total}s' -H 'Host: portfolio.local' https://172.19.145.50/api/projects)
  P=$(kubectl -n portfolio get pods -l app=api --no-headers | awk '{printf "%s %s %s; ", $1, $2, $3}')
  A=$(curl -s -m 10 localhost:9090/api/v1/alerts | jq -r '[.data.alerts[] | select(.state=="firing") | .labels.alertname] | join(",")')
  echo "$(date +%T) | HTTP $H | $P| alertes: ${A:-aucune}"
}
echo "AVANT"; releve
kubectl apply -f - <<YAML
apiVersion: chaos-mesh.org/v1alpha1
kind: $KIND
metadata: {name: $NAME, namespace: chaos-mesh}
spec: {$SPEC, selector: {namespaces: [portfolio], labelSelectors: {app: api}}}
YAML
echo "PANNE INJECTEE"
for i in $(seq $((MIN * 4))); do releve; sleep 15; done
