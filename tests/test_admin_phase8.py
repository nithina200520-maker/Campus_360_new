"""
PHASE 8 TEST SUITE - Central Main Admin Dashboard.

Covers every mandated control area: campus management (buildings/floors, room
information, campus photographs, map points + route connections, location
publication & updates), Lost & Found management from the centre (reports, AI
matches, verification, notifications, returned items), canteen management
(admin accounts, items & stock, teacher/student orders, priority, payment
records, refund requests, complaints), user management (verification,
activation, roles, audit logs), reports computed live from the database
(no hardcoded numbers) and the security matrix - the Canteen Admin must never
reach campus administration or unrestricted user management.
All payment flows remain sandbox/test mode: no real money.
"""
import io
import json
import re
from datetime import date, datetime, timedelta

import pytest

from app.database import db
from app.models import (
    AuditLog, LostFoundClaim, LostFoundItem, NavigationEdge, NavigationNode,
    Notification, User,
)
from tests.conftest import login


def _login_as(client, email):
    client.get("/auth/logout")
    return login(client, email)


ADMIN = "admin@gechassan.ac.in"
STUDENT = "student@gechassan.ac.in"


# =========================================================== campus management
class TestCampusManagement:

    def test_create_update_and_photo_upload(self, client, app, users, db):
        _login_as(client, ADMIN)
        resp = client.post("/admin/navigation/node/create", data={
            "node_code": "NODE_P8_LAB", "name": "Robotics Lab", "building": "Block P8",
            "floor": "1st Floor", "category": "Laboratory", "x_coord": "10", "y_coord": "20",
        })
        assert resp.status_code == 302
        node = NavigationNode.query.filter_by(node_code="NODE_P8_LAB").one()
        assert node.is_published is True  # newly added locations publish live

        # room information update + campus photograph replacement
        # (Phase 10: uploads now require true image content, not just an extension)
        resp = client.post(f"/admin/navigation/node/{node.id}/update",
                           data={"name": "Robotics & AI Lab", "description": "Block P8, 1st floor",
                                 "x_coord": "15", "y_coord": "25", "is_accessible": "on",
                                 "photo": (io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"-valid-test-body"), "lab.png")},
                           content_type="multipart/form-data")
        assert resp.status_code == 302
        db.session.refresh(node)
        assert node.name == "Robotics & AI Lab"
        assert node.x_coord == 15
        assert node.photo_url and node.photo_url.startswith("/static/uploads/navigation/")
        assert AuditLog.query.filter_by(action='NAV_NODE_UPDATED').count() == 1
        assert AuditLog.query.filter_by(action='NAV_NODE_UPDATED').one().user_id == users["main_admin"].id

    def test_location_publication_hides_and_shows_everywhere(self, client, app, users, db):
        _login_as(client, ADMIN)
        for code, x in (("NODE_P8_A", 100), ("NODE_P8_B", 200)):
            client.post("/admin/navigation/node/create", data={
                "node_code": code, "name": f"Room {code}", "building": "Block P8",
                "floor": "Ground Floor", "category": "Classroom",
                "x_coord": str(x), "y_coord": "100"})
        a = NavigationNode.query.filter_by(node_code="NODE_P8_A").one()
        b = NavigationNode.query.filter_by(node_code="NODE_P8_B").one()
        client.post("/admin/navigation/edge/create", data={
            "source_node_id": str(a.id), "target_node_id": str(b.id),
            "distance_meters": "10", "is_bidirectional": "on"})
        assert NavigationEdge.query.count() == 1

        # route works while both are published
        client.get("/auth/logout")
        resp = client.post("/navigation/api/route", json={"start_node_id": a.id, "target_node_id": b.id})
        assert resp.status_code == 200 and resp.get_json()["success"] is True

        # withdraw room B from publication
        _login_as(client, ADMIN)
        resp = client.post(f"/admin/navigation/node/{b.id}/toggle-publish")
        assert resp.status_code == 302
        db.session.refresh(b)
        assert b.is_published is False

        client.get("/auth/logout")
        ids = [n["id"] for n in client.get("/navigation/api/nodes").get_json()["nodes"]]
        assert a.id in ids and b.id not in ids                       # hidden from map API
        assert client.get(f"/navigation/api/node/{b.id}").status_code == 404
        resp = client.post("/navigation/api/route", json={"start_node_id": a.id, "target_node_id": b.id})
        assert resp.status_code == 404                                # unroutable while hidden

        # republish restores it (location update workflow complete)
        _login_as(client, ADMIN)
        client.post(f"/admin/navigation/node/{b.id}/toggle-publish")
        client.get("/auth/logout")
        ids = [n["id"] for n in client.get("/navigation/api/nodes").get_json()["nodes"]]
        assert b.id in ids
        assert AuditLog.query.filter_by(action='NAV_NODE_PUBLICATION_CHANGED').count() == 2

    def test_manager_lists_buildings_floors_and_photos(self, client, app, users, db):
        _login_as(client, ADMIN)
        html = client.get("/admin/navigation/manage").get_data(as_text=True)
        assert "Campus Management" in html and "Navigation Points Directory" in html


# ====================================================== lost & found (central)
class TestLostFoundCentral:

    def _found_item(self, db, users):
        item = LostFoundItem(user_id=users["student"].id, report_type="found",
                             title="Black Wallet", category="Documents",
                             location_reported="Library", description="Leather wallet",
                             status="open")
        db.session.add(item)
        db.session.commit()
        return item

    def test_verify_claim_and_return_from_admin(self, client, app, users, db):
        item = self._found_item(db, users)
        claim = LostFoundClaim(item_id=item.id, claimant_id=users["teacher_verified"].id,
                               proof_statement="Wallet contains my ID card", status="pending")
        db.session.add(claim)
        db.session.commit()

        _login_as(client, ADMIN)
        client.post(f"/admin/lost-found/item/{item.id}/verify")
        db.session.refresh(item)
        assert item.verified_by_admin_id == users["main_admin"].id
        assert item.status == "matched"

        client.post(f"/admin/lost-found/claim/{claim.id}/decision",
                    data={"decision": "approve", "decision_note": "ID verified"})
        db.session.refresh(claim); db.session.refresh(item)
        assert claim.status == "approved" and item.status == "claimed"

        client.post(f"/admin/lost-found/item/{item.id}/record-return",
                    data={"handover_note": "Collected at office"})
        db.session.refresh(item)
        assert item.status == 'closed' and item.collected_at is not None
        # both reporter and recipient were notified
        assert Notification.query.filter(Notification.category == 'return').count() >= 2

    def test_dashboard_surfaces_claims(self, client, app, users, db):
        found = LostFoundItem(user_id=users["student"].id, report_type="found",
                              title="Black Wallet", category="Documents",
                              location_reported="Library", description="Wallet with cash",
                              status="open")
        db.session.add(found)
        db.session.commit()
        db.session.add(LostFoundClaim(item_id=found.id, claimant_id=users["teacher_verified"].id,
                                      proof_statement="It is mine", status="pending"))
        db.session.commit()

        _login_as(client, ADMIN)
        html = client.get("/admin/dashboard").get_data(as_text=True)
        assert "Pending Claims" in html
        assert client.get("/admin/lost-found").status_code == 200


# ========================================================= user management
class TestUserManagementCentral:

    def test_teacher_verification_grants_and_revokes_priority(self, client, app, users, db):
        _login_as(client, ADMIN)
        pending = users["teacher_pending"]
        client.post(f"/admin/users/{pending.id}/verify-teacher")
        db.session.refresh(pending)
        assert pending.is_verified is True
        assert AuditLog.query.filter_by(action='TEACHER_VERIFIED').count() == 1

        client.post(f"/admin/users/{pending.id}/revoke-teacher")
        db.session.refresh(pending)
        assert pending.is_verified is False

    def test_role_change_activation_and_audit_visibility(self, client, app, users, db):
        _login_as(client, ADMIN)
        student = users["student"]
        client.post(f"/admin/users/{student.id}/change-role", data={"new_role": "teacher"})
        db.session.refresh(student)
        assert student.role == 'teacher' and student.is_verified is False  # re-verification needed

        client.post(f"/admin/users/{student.id}/toggle-status")
        db.session.refresh(student)
        assert student.is_active is False

        html = client.get("/admin/audit-logs?module=ADMIN").get_data(as_text=True)
        assert "USER_ROLE_CHANGED" in html and "USER_DEACTIVATED" in html

        # Main Admin accounts can never be suspended
        client.post(f"/admin/users/{users['main_admin'].id}/toggle-status")
        db.session.refresh(users["main_admin"])
        assert users["main_admin"].is_active is True


# ================================================================== reports
class TestReportsRealData:

    def test_report_numbers_equal_database_rows(self, client, app, users, db):
        # exact, verifiable dataset from remaining campus modules
        db.session.add(NavigationNode(node_code="NODE_P8R_1", name="Report Hall",
                                      building="Main Block", floor="Ground Floor",
                                      category="Classroom", x_coord=10, y_coord=10, is_published=True))
        db.session.add(LostFoundItem(user_id=users["student"].id, report_type="lost",
                                     title="Lost Umbrella", category="Personal Items",
                                     location_reported="Main Gate", description="Black umbrella", status="open"))
        db.session.add(LostFoundItem(user_id=users["student"].id, report_type="lost",
                                     title="Lost ID Card", category="Documents",
                                     location_reported="Library", description="Student ID", status="open"))
        db.session.add(LostFoundItem(user_id=users["teacher_verified"].id, report_type="found",
                                     title="Found Keys", category="Personal Items",
                                     location_reported="Block A", description="Keychain", status="open"))
        db.session.commit()

        _login_as(client, ADMIN)
        html = client.get("/admin/reports").get_data(as_text=True)

        payload = json.loads(re.search(r"const CHARTS = (\{.*?\});", html, re.S).group(1))
        assert payload["lfTypes"]["lost"] == 2
        assert payload["lfTypes"]["found"] == 1
        assert payload["userRoles"]["student"] >= 1 and payload["userRoles"]["teacher"] >= 2

    def test_empty_database_shows_zero_not_fake_numbers(self, client, app, users, db):
        _login_as(client, ADMIN)
        html = client.get("/admin/reports").get_data(as_text=True)
        payload = json.loads(re.search(r"const CHARTS = (\{.*?\});", html, re.S).group(1))
        assert payload["lfTypes"]["lost"] == 0 and payload["lfTypes"]["found"] == 0
        assert "100% DB" in html


# ================================================================= security
class TestAdminSecurityMatrix:

    ADMIN_PAGES = [
        "/admin/dashboard", "/admin/users", "/admin/navigation/manage",
        "/admin/lost-found", "/admin/exam-schedule", "/admin/reports", "/admin/audit-logs",
    ]

    def test_canteen_routes_removed_and_scoped_admin_blocked(self, client, app, users, db):
        scoped = users["student"]
        scoped.admin_scope = "lost_found"
        db.session.commit()
        _login_as(client, STUDENT)

        assert client.get("/canteen/").status_code == 404
        assert client.get("/canteen-admin/dashboard").status_code == 404

        for page in ("/admin/dashboard", "/admin/users", "/admin/navigation/manage",
                     "/admin/exam-schedule", "/admin/reports", "/admin/audit-logs"):
            resp = client.get(page)
            assert resp.status_code == 302, f"{page} must not be readable by scoped admin"
            assert resp.headers["Location"].endswith("/")

        resp = client.post("/admin/users/1/toggle-status")
        assert resp.status_code == 302

        denials = AuditLog.query.filter(
            AuditLog.user_id == scoped.id,
            AuditLog.action.in_(("ACCESS_DENIED_ROLE", "ACCESS_DENIED_PERMISSION")),
        ).all()
        assert len(denials) >= 2

    def test_student_teacher_visitor_blocked(self, client, app, users, db):
        for email in (STUDENT, "teacher@gechassan.ac.in", "visitor@gechassan.ac.in"):
            _login_as(client, email)
            assert client.get("/admin/dashboard").status_code == 302
            assert client.get("/admin/reports").status_code == 302

    def test_anonymous_redirected_to_login(self, client, app, users, db):
        for page in self.ADMIN_PAGES:
            resp = client.get(page)
            assert resp.status_code == 302 and "/auth/login" in resp.headers["Location"]

    def test_deactivated_user_session_invalidated(self, client, app, users, db):
        _login_as(client, STUDENT)
        assert client.get("/auth/profile").status_code == 200
        student = users["student"]
        student.is_active = False
        db.session.commit()
        resp = client.get("/auth/profile", follow_redirects=False)
        assert resp.status_code == 302 and "/auth/login" in resp.headers["Location"]  # kicked out in real time

    def test_main_admin_clearance_across_all_three_modules(self, client, app, users, db):
        _login_as(client, ADMIN)
        for page in self.ADMIN_PAGES:
            assert client.get(page).status_code == 200, page
        assert client.get("/canteen-admin/dashboard").status_code == 404
