"""Add accounts that signed in before the members list existed.

Run by the site owner in Google Cloud Shell:  python3 tools/import_members.py
Reads the project's own sign-in records and writes one row per account in /members
(name, email, first and last sign-in). Rows that already have an email are left alone.
Prints counts only, never names or emails.
"""
import json
import subprocess
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone

PROJECT = 'mozakrty-mizoo'
AUTH = f'https://identitytoolkit.googleapis.com/v1/projects/{PROJECT}/accounts:batchGet'
DOCS = f'projects/{PROJECT}/databases/(default)/documents'
STORE = 'https://firestore.googleapis.com/v1/'


def token():
    out = subprocess.run(['gcloud', 'auth', 'print-access-token'], capture_output=True, text=True)
    if out.returncode or not out.stdout.strip():
        sys.exit('Cloud Shell مش مسجل دخول. شغلي: gcloud auth login وبعدها جربي تاني.')
    return out.stdout.strip()


def call(url, tok, body=None):
    head = {'Authorization': f'Bearer {tok}', 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json'}
    req = urllib.request.Request(url, headers=head, data=json.dumps(body).encode() if body is not None else None)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def pages(url, tok, key, size):
    """Collect every page of a listing."""
    rows, nxt = [], ''
    while True:
        d = call(f'{url}?{size}' + (f'&{"nextPageToken" if key == "users" else "pageToken"}={nxt}' if nxt else ''), tok)
        rows += d.get(key, [])
        nxt = d.get('nextPageToken', '')
        if not nxt or not d.get(key):
            return rows


def stamp(ms):
    return datetime.fromtimestamp(int(ms) / 1000, timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%fZ')


def row(user, known):
    """The write for one account, or None when its row is already complete."""
    uid = user['localId']
    if uid in known and 'e' in known[uid]:
        return None
    first = user.get('createdAt', '0')
    name = ' '.join(user.get('displayName', '').split())[:16].strip()
    fields = {'n': {'stringValue': name}, 'k': {'stringValue': ''}, 'e': {'stringValue': user['email']},
              'l': {'timestampValue': stamp(user.get('lastLoginAt', first))}, 'at': {'timestampValue': stamp(first)}}
    return {'update': {'name': f'{DOCS}/members/{uid}', 'fields': fields}}


def main():
    tok = token()
    try:
        users = pages(AUTH, tok, 'users', 'maxResults=500')
        docs = pages(f'{STORE}{DOCS}/members', tok, 'documents', 'pageSize=300')
        known = {d['name'].rsplit('/', 1)[1]: d.get('fields', {}) for d in docs}
        writes = [w for w in (row(u, known) for u in users if u.get('email')) if w]
        for i in range(0, len(writes), 200):
            call(f'{STORE}{DOCS}:commit', tok, {'writes': writes[i:i + 200]})
    except urllib.error.HTTPError as e:
        why = json.loads(e.read() or '{}').get('error', {}).get('message', '')
        sys.exit(f'ما اتنفذش ({e.code}): {why}\nاتأكدي إن Cloud Shell مفتوح بنفس حساب جوجل بتاع المشروع.')
    print(f'تمام: {len(users)} حساب مسجل، واتضاف منهم {len(writes)} للقايمة.')


if __name__ == '__main__':
    main()
