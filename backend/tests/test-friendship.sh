#!/usr/bin/env bash
API="${API:-http://localhost:3000}"
LOGIN_PATH="${LOGIN_PATH:-/auth/login}"
PASSWORD="password123"

PRO_ID="9e246b35-bfa0-413a-a46d-95bf68e2eeac"
ORG2_ID="b6e79dbb-5e5b-40e9-b905-70e1d8d9aed3"
ORG3_ID="d31f6f90-ec24-4089-93b9-7537cdc99513"

login()
{
  curl -s -X POST "$API$LOGIN_PATH" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$1\",\"password\":\"$PASSWORD\"}" \
  | grep -oE '"(token|accessToken)"[[:space:]]*:[[:space:]]*"[^"]+"' \
  | head -1 \
  | cut -d'"' -f4
}

call()
{
  local method="$1" path="$2" token="$3" body="${4:-}"
  local out

  out="$(curl -s -w "\n%{http_code}" -X "$method" "$API$path" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $token" \
    ${body:+-d "$body"})"
  CODE="$(echo "$out" | tail -n1)"
  BODY="$(echo "$out" | sed '$d')"
}

expect()
{
  if [ "$CODE" = "$1" ]; then
    echo "PASS  $2"
  else
    echo "FAIL  $2 (expected $1, got $CODE) $BODY"
  fi
}

firstId()
{
  echo "$BODY" | grep -oE '"id":"[^"]+"' | head -1 | cut -d'"' -f4
}

ORG2="$(login org2@mail.com)"
ORG3="$(login org3@mail.com)"
PRO="$(login pro@mail.com)"

if [ -z "$ORG2" ] || [ -z "$ORG3" ] || [ -z "$PRO" ]; then
  echo "login failed (check API, LOGIN_PATH, password, token field)"
  exit 1
fi

echo "--- sending ---"
call POST /friends "$ORG2" "{\"receiverId\":\"$PRO_ID\"}"
expect 201 "org2 -> pro"
FID2="$(firstId)"

call POST /friends "$ORG3" "{\"receiverId\":\"$PRO_ID\"}"
expect 201 "org3 -> pro"
FID3="$(firstId)"

call POST /friends "$ORG2" "{\"receiverId\":\"$PRO_ID\"}"
expect 409 "org2 -> pro again"

call POST /friends "$PRO" "{\"receiverId\":\"$ORG2_ID\"}"
expect 409 "pro -> org2 (reverse direction)"

echo "--- lists and relationship ---"
call GET /friends/pending "$PRO"
expect 200 "pro pending list"


echo "--- accept ---"
call PUT "/friends/$FID2/accept" "$ORG2"
expect 403 "org2 accepts own request (needs the ownership check)"

call PUT "/friends/$FID2/accept" "$PRO"
expect 200 "pro accepts org2"

call GET /friends/list "$PRO"
expect 200 "pro friends list"

echo "--- decline ---"
call DELETE "/friends/$FID3/decline" "$ORG3"
expect 403 "org3 declines own request"

call DELETE "/friends/$FID3/decline" "$PRO"
expect 200 "pro declines org3"

call DELETE "/friends/$FID3/decline" "$PRO"
expect 404 "pro declines org3 again"

echo "--- remove friend ---"
call DELETE "/friends/$ORG3_ID" "$PRO"
expect 404 "remove org3 (request was declined)"

call DELETE "/friends/$ORG2_ID" "$PRO"
expect 200 "remove org2"

call DELETE "/friends/$ORG2_ID" "$PRO"
expect 404 "remove org2 again"

echo "--- send again after removal ---"
call POST /friends "$ORG2" "{\"receiverId\":\"$PRO_ID\"}"
expect 201 "org2 -> pro after removal"