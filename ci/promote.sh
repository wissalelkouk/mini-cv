#!/bin/sh
# Usage : promote.sh <env_source> <env_cible>
set -eu
DIR=$(mktemp -d)
trap 'rm -rf "$DIR"' EXIT
git clone -q "https://${GH_USER}:${GH_TOKEN}@github.com/wissalelkouk/devsecops-portfolio-gitops.git" "$DIR"
cd "$DIR"
SRC=overlays/$1/kustomization.yaml
DST=overlays/$2/kustomization.yaml
for app in api frontend; do
  IMG=172.19.145.50:30500/portfolio/$app
  DIGEST=$(grep -A1 "name: $IMG\$" "$SRC" | awk '/digest:/{print $2}')
  test -n "$DIGEST"
  sed -i "\|name: $IMG\$|{n;s|digest: .*|digest: $DIGEST|}" "$DST"
done
if git diff --quiet; then echo "$2 est déjà à jour"; exit 0; fi
git config user.email "jenkins@local"
git config user.name "Jenkins CI"
git commit -qam "ci($2): promouvoir les images de $1"
git push -q origin main
