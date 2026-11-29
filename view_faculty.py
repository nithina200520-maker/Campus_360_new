"""
Query and display all registered faculty members in Campus 360 database.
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
    SELECT id, full_name, email, role, department, usn_or_emp_id, phone, is_active, created_at, admin_scope, admin_role_label
    FROM users
    WHERE role IN ('teacher', 'faculty')
    ORDER BY id ASC
""")
faculty_list = cursor.fetchall()

# Known passwords for local environment accounts
known_passwords = {
    'teacher@gechassan.ac.in': 'Teacher@123',
    'vinay2026@gmail.com': 'Vinay@2026',
    'manu2026@gmail.com': 'Manu@2026',
}

print("\n" + "=" * 90)
print(f"  REGISTERED FACULTY MEMBERS IN CAMPUS 360 ({len(faculty_list)} Total Registered)")
print("=" * 90)

for f in faculty_list:
    email = f['email'] or ''
    pwd = known_passwords.get(email.lower(), 'Stored as hashed security string')
    admin_info = "Yes (Exam Management)" if (f['admin_scope'] or f['admin_role_label']) else "Standard Faculty"
    print(f"ID              : {f['id']}")
    print(f"Name            : {f['full_name']}")
    print(f"Email           : {email}")
    print(f"Password        : {pwd}")
    print(f"Role            : {f['role']} (Faculty)")
    print(f"Employee ID     : {f['usn_or_emp_id'] or 'N/A'}")
    print(f"Department      : {f['department'] or 'Computer Science & Engineering'}")
    print(f"Allotted Admin  : {admin_info}")
    print(f"Phone           : {f['phone'] or 'N/A'}")
    print(f"Account Status  : {'Active' if f['is_active'] else 'Inactive'}")
    print(f"Registered At   : {f['created_at'] or 'System Default'}")
    print("-" * 90)

print(f"\nTotal Faculty Records: {len(faculty_list)}\n")
conn.close()
