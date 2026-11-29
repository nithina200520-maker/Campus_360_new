"""
Query and display all registered Main Administrators in Campus 360 database.
"""
import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'instance', 'smart_campus_360.db')
if not os.path.exists(db_path):
    print(f"Error: Database file not found at {db_path}")
    exit(1)

conn = sqlite3.connect(db_path)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

cursor.execute("""
    SELECT id, full_name, email, role, department, usn_or_emp_id, phone, is_active, created_at
    FROM users
    WHERE role IN ('main_admin', 'admin')
    ORDER BY id ASC
""")
admin_list = cursor.fetchall()

# Known passwords for local environment accounts
known_passwords = {
    'admin@gechassan.ac.in': 'Admin@123',
    'raghu2026@gmail.com': 'Raghu@2026',
    'myadmin@gechassan.ac.in': 'MyPass@2026',
}

print("\n" + "=" * 90)
print(f"  REGISTERED MAIN ADMINISTRATORS IN CAMPUS 360 ({len(admin_list)} Total Registered)")
print("=" * 90)

for a in admin_list:
    email = a['email'] or ''
    pwd = known_passwords.get(email.lower(), 'Stored as hashed security string')
    print(f"ID              : {a['id']}")
    print(f"Name            : {a['full_name']}")
    print(f"Email           : {email}")
    print(f"Password        : {pwd}")
    print(f"Role            : {a['role']} (Main Administrator)")
    print(f"Department      : {a['department'] or 'System Administration'}")
    print(f"Employee/Admin ID: {a['usn_or_emp_id'] or 'SYS-ADMIN'}")
    print(f"Phone           : {a['phone'] or 'N/A'}")
    print(f"Account Status  : {'Active' if a['is_active'] else 'Inactive'}")
    print(f"Registered At   : {a['created_at'] or 'System Default'}")
    print("-" * 90)

print(f"\nTotal Main Admin Records: {len(admin_list)}\n")
conn.close()
