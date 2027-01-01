kubectl -n monitoring port-forward svc/prometheus-server 9090:80 >/dev/null & PF=$!
call() { curl -sk -m 5 -o /dev/null -w '%{http_code}\n' -H 'Host: portfolio.local' https://172.19.145.50/api/projects; }
trap 'kill $PF' EXIT; sleep 5
while true; do
  E=0; for i in $(seq 30); do [ "$(call)" = 200 ] || E=$((E+1)); sleep 0.3; done
  A=$(curl -s -m 10 localhost:9090/api/v1/alerts | jq -r '[.data.alerts[] | select(.state=="firing") | .labels.alertname] | join(",")')
  echo "$(date +%T) | erreurs $E/30 | alertes: ${A:-aucune}"
done
