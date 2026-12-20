#!/usr/bin/env bash
# Oldingi zaxiradan beri nima o'zgarganini yozadi.
# Ishlatish: tools/zaxira-ozgarish.sh OWNER/REPO SANA CHIQISH.md QISQA.md
# Oldingi zaxira — eng oxirgi «zaxira-…» GitHub Release'ining commiti.
set -euo pipefail
REPO=$1; SANA=$2; OUT=$3; QISQA=$4
HOZIR=$(git rev-parse HEAD)

OLDINGI_TAG=$(gh api "repos/$REPO/releases?per_page=100" \
  -q '[.[] | select(.tag_name | startswith("zaxira-"))] | sort_by(.created_at) | last | .tag_name // ""')
OLDINGI=""
if [ -n "$OLDINGI_TAG" ]; then
  OLDINGI=$(gh api "repos/$REPO/commits/$OLDINGI_TAG" -q .sha 2>/dev/null || true)
fi

{
  echo "# $REPO — zaxira $SANA: o'zgarishlar"
  echo
  echo "- Hozirgi holat: \`${HOZIR:0:7}\` ($(git log -1 --format=%cd --date=format:'%d.%m.%Y %H:%M' HEAD))"
  if [ -z "$OLDINGI" ] || ! git cat-file -e "$OLDINGI^{commit}" 2>/dev/null; then
    echo "- Oldingi zaxira topilmadi — bu birinchi zaxira, o'zgarishlar ro'yxati yo'q."
    OLDINGI=""
  else
    echo "- Oldingi zaxira: $OLDINGI_TAG (\`${OLDINGI:0:7}\`, $(git log -1 --format=%cd --date=format:'%d.%m.%Y %H:%M' "$OLDINGI"))"
  fi
  echo
  if [ -n "$OLDINGI" ]; then
    git diff --name-status -M "$OLDINGI" HEAD > /tmp/fayllar.txt
    COM=$(git rev-list --count "$OLDINGI..HEAD")
    A=$(grep -c '^A' /tmp/fayllar.txt || true); M=$(grep -c '^M' /tmp/fayllar.txt || true)
    D=$(grep -c '^D' /tmp/fayllar.txt || true); R=$(grep -c '^R' /tmp/fayllar.txt || true)
    echo "## Qisqacha"
    echo
    echo "| Ishlar (commit) | Yangi fayl | O'zgargan | O'chirilgan | Nomi o'zgargan |"
    echo "|---|---|---|---|---|"
    echo "| $COM | $A | $M | $D | $R |"
    echo
    echo "## Qilingan ishlar"
    echo
    git log --no-merges --format='- %cd — %s' --date=format:'%d.%m.%Y %H:%M' "$OLDINGI..HEAD"
    echo
    for t in "A:Yangi fayllar" "M:O'zgargan fayllar" "D:O'chirilgan fayllar" "R:Nomi o'zgargan fayllar"; do
      k=${t%%:*}; n=${t#*:}
      if grep -q "^$k" /tmp/fayllar.txt; then
        echo "## $n"; echo
        grep "^$k" /tmp/fayllar.txt | awk -F'\t' '{ if (NF==3) print "- " $2 " → " $3; else print "- " $2 }'
        echo
      fi
    done
  fi
} > "$OUT"

# Release izohi uchun qisqa variant (GitHub chegarasi ~125 000 belgi)
{
  sed -n '1,/^## Qilingan ishlar/p' "$OUT" | sed '$d'
  if grep -q '^## Qilingan ishlar' "$OUT"; then
    echo "## Qilingan ishlar (oxirgi 40 tasi)"; echo
    sed -n '/^## Qilingan ishlar/,/^## /p' "$OUT" | grep '^- ' | head -40
    echo
  fi
  echo "To'liq ro'yxat (barcha fayllar bilan) — ilovadagi \`ozgarishlar-$SANA.md\` faylida."
} > "$QISQA"
echo "O'zgarishlar yozildi: $OUT"
