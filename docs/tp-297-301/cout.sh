kubectl -n opencost port-forward svc/opencost 9003:9003 >/dev/null & PF=$!; sleep 5
date
curl -s "http://localhost:9003/allocation/compute?window=15m&aggregate=namespace,container&accumulate=true" \
| jq -r '.data[0] // {} | to_entries[] | .value
  | select(.name=="portfolio/api" or .name=="portfolio/frontend")
  | "\(.name) : \(.totalCost * 43800 / .minutes * 1000 | round / 1000) USD/mois"'
kill $PF
