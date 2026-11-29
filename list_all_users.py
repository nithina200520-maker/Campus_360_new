import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'instance', 'smart_campus_360.db')
conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

cursor.execute("""
    SELECT id, full_name, email, role, department, usn_or_emp_id, phone, password_hash, is_active
    FROM users
    ORDER BY id ASC
""")
users = cursor.fetchall()

print("=" * 95)
print(f"  ALL REGISTERED PERSONS IN CAMPUS 360 ({len(users)} Total)")
print("=" * 95)

# Known plain passwords for test/default accounts in this local environment
known_passwords = {
    'admin@gechassan.ac.in': 'Admin@123',
    'myadmin@gechassan.ac.in': 'MyPass@2026',
    'teacher@gechassan.ac.in': 'Teacher@123',
    'vinay2026@gmail.com': 'Vinay@2026',
    'manu2026@gmail.com': 'Manu@2026',
    'raghu2026@gmail.com': 'Raghu@2026',
    'nithin2026@gmail.com': 'Nithin@2026',
    'student@gechassan.ac.in': 'Student@123',
    'staff@gechassan.ac.in': 'Staff@123'
}

for u in users:
    email = u['email'] or ''
    known_pass = known_passwords.get(email.lower(), 'Stored as hashed security string')
    print(f"ID         : {u['id']}")
    print(f"Name       : {u['full_name']}")
    print(f"Email      : {email}")
    print(f"Role       : {u['role']}")
    print(f"USN / ID   : {u['usn_or_emp_id']}")
    print(f"Department : {u['department']}")
    print(f"Password   : {known_pass}")
    print(f"Hash Type  : {u['password_hash'][:22]}...")
    print("-" * 95)

conn.close()
