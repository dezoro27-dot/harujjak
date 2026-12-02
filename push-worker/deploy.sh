#!/bin/sh
# 푸시 서버를 Cloudflare에 올리고, 비밀값(VAPID 개인키)을 넣고, 앱이 쓸 서버 주소를 ../dist/push-config.js 에 적는다.
set -e
cd "$(dirname "$0")"
LOG="${TMPDIR:-/tmp}/harujjak-push-deploy.log"
npx wrangler deploy | tee "$LOG"
sed -n 's/^VAPID_PRIVATE_JWK=//p' .dev.vars | npx wrangler secret put VAPID_PRIVATE_JWK
URL=$(grep -oE 'https://harujjak-push\.[a-z0-9-]+\.workers\.dev' "$LOG" | head -1)
[ -n "$URL" ] || { echo "서버 주소를 찾지 못했어요. 위 출력을 확인해 주세요"; exit 1; }
printf "// 푸시 서버 주소와 공개키(공개해도 되는 값). push-worker/deploy.sh 가 만든다.\nconst PUSH_API='%s',VAPID_PUBLIC='%s';\n" "$URL" "$(cat vapid-public.txt | tr -d '\n')" > ../dist/push-config.js
echo "푸시 서버: $URL"
