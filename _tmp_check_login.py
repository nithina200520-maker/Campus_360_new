import json
import sqlite3
import urllib.request
import urllib.error
import bcrypt

conn = sqlite3.connect("instance/smart_campus_360.db")
row = conn.execute(
    "SELECT id, email, role, is_active, password_hash FROM users WHERE lower(email)=?",
    ("raghu2026@gmail.com",),
).fetchone()
print("account", row[0], row[1], row[2], "active", row[3])
for pwd in ("Raghu@2026", "Admin@123"):
    print("hash_match", pwd, bcrypt.checkpw(pwd.encode(), row[4].encode()))

payload = json.dumps({
    "role": "admin",
    "identifier": "raghu2026@gmail.com",
    "password": "Raghu@2026",
}).encode()

urls = [
    "http://127.0.0.1:5000/api/campus-admin/login",
    "http://127.0.0.1:5001/api/auth/login",
    "http://127.0.0.1:5173/api/auth/login",
    "http://127.0.0.1:5174/api/auth/login",
]
for url in urls:
    body = payload
    if url.endswith("/api/campus-admin/login"):
        body = json.dumps({
            "identifier": "raghu2026@gmail.com",
            "password": "Raghu@2026",
        }).encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=8) as res:
            text = res.read().decode("utf-8", "replace")[:400]
            print(url, res.status, text)
    except urllib.error.HTTPError as exc:
        text = exc.read().decode("utf-8", "replace")[:400]
        print(url, exc.code, text)
    except Exception as exc:
        print(url, "ERR", type(exc).__name__, exc)
