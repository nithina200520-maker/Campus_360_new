"""
Helper script to view and update Main Admin credentials (email & password)
for Smart Campus 360.

Usage:
    python reset_admin_password.py
    python reset_admin_password.py <current_email> <new_password>
    python reset_admin_password.py <current_email> <new_password> <new_email>
"""
import sys
from app import create_app, db
from app.models import User

def main():
    app = create_app()
    with app.app_context():
        # Handle command-line arguments
        if len(sys.argv) >= 3:
            current_email = sys.argv[1].strip().lower()
            new_pwd = sys.argv[2].strip()
            new_email = sys.argv[3].strip().lower() if len(sys.argv) >= 4 else None

            user = User.query.filter_by(email=current_email).first()
            if not user:
                print(f"[!] Error: No user found with email '{current_email}'.")
                sys.exit(1)

            user.set_password(new_pwd)
            if new_email:
                # Check if new email is already taken by someone else
                existing = User.query.filter_by(email=new_email).first()
                if existing and existing.id != user.id:
                    print(f"[!] Error: Email '{new_email}' is already in use by another user (ID: {existing.id}).")
                    sys.exit(1)
                user.email = new_email

            user.is_active = True
            db.session.commit()

            print("\n" + "=" * 60)
            print("[OK] Main Admin credentials updated successfully!")
            print(f"     Name:     {user.full_name}")
            print(f"     Email:    {user.email}")
            print(f"     Password: {new_pwd}")
            print(f"     Role:     {user.role}")
            print("=" * 60 + "\n")
            return

        # Display current admins and interactive guide
        print("=" * 65)
        print("       SMART CAMPUS 360 - REGISTERED MAIN ADMIN ACCOUNTS")
        print("=" * 65)
        admins = User.query.filter(User.role.like('%admin%')).all()
        for idx, adm in enumerate(admins, 1):
            print(f"{idx}. Name:   {adm.full_name}")
            print(f"   Email:  {adm.email}")
            print(f"   Role:   {adm.role}")
            print(f"   Status: {'Active' if adm.is_active else 'Inactive'}")
            print("-" * 65)

        print("\nHOW TO CHANGE ADMIN EMAIL & PASSWORD:")
        print("  1. Change password only:")
        print("     python reset_admin_password.py <email> <new_password>")
        print("     Example: python reset_admin_password.py admin@gechassan.ac.in MyPass@123\n")
        print("  2. Change BOTH email and password:")
        print("     python reset_admin_password.py <current_email> <new_password> <new_email>")
        print("     Example: python reset_admin_password.py admin@gechassan.ac.in MyPass@123 principal@gechassan.ac.in\n")

if __name__ == '__main__':
    main()
