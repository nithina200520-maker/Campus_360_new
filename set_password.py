"""
Campus 360 - Password Update Utility
Usage from terminal:
    python set_password.py <email_or_user_id> <new_password>

Examples:
    python set_password.py manu2026@gmail.com Manu@2026
    python set_password.py 10 Manu@2026
"""

import sys
import sqlite3
import bcrypt

def set_user_password(identifier, new_password):
    if not identifier or not new_password:
        print("Usage: python set_password.py <email_or_user_id> <new_password>")
        sys.exit(1)

    # Generate a valid bcrypt salt & hash
    hashed = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    conn = sqlite3.connect('instance/smart_campus_360.db')
    cursor = conn.cursor()

    # Find user by ID or Email
    if str(identifier).isdigit():
        cursor.execute("SELECT id, full_name, email, role, usn_or_emp_id FROM users WHERE id = ?", (int(identifier),))
    else:
        cursor.execute("SELECT id, full_name, email, role, usn_or_emp_id FROM users WHERE LOWER(email) = LOWER(?)", (identifier.strip(),))

    user = cursor.fetchone()
    if not user:
        print(f"Error: User '{identifier}' not found in database.")
        conn.close()
        sys.exit(1)

    user_id, full_name, email, role, usn_or_emp_id = user

    # Update password_hash in database
    cursor.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hashed, user_id))
    conn.commit()
    conn.close()

    print("=" * 60)
    print("  PASSWORD SUCCESSFULLY UPDATED")
    print("=" * 60)
    print(f"  User ID     : {user_id}")
    print(f"  Name        : {full_name}")
    print(f"  Email       : {email}")
    print(f"  Role        : {role}")
    print(f"  Employee ID : {usn_or_emp_id}")
    print(f"  New Password: {new_password}")
    print("=" * 60)
    print("  You can now login with this email and password!")
    print("=" * 60)

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print("Usage: python set_password.py <email_or_user_id> <new_password>")
        print("Example: python set_password.py manu2026@gmail.com Manu@2026")
        sys.exit(1)

    identifier = sys.argv[1]
    new_password = sys.argv[2]
    set_user_password(identifier, new_password)
