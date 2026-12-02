import os
import re
from datetime import datetime
from pathlib import Path
from werkzeug.utils import secure_filename
from flask import render_template, request, redirect, url_for, flash, current_app, jsonify, abort
from app.blueprints.lost_found import lost_found_bp
from app.models import LostFoundItem, LostFoundMatch, LostFoundClaim, Notification, AuditLog, User
from app.database import db
from app.utils.auth_helpers import login_required, restrict_visitors, get_current_user
from app.utils.image_matcher import validate_image_bytes

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
MAX_PHOTO_BYTES = 8 * 1024 * 1024  # 8 MB upload ceiling

def allowed_file(filename):
    return bool(filename and '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS)

BRANCH_CHOICES = ['CSE', 'ECE', 'EEE', 'Civil', 'Mechanical', 'AIML', 'ISE', 'Other']

def normalize_branch(val):
    if not val:
        return 'Other'
    val = str(val).strip().upper()
    if 'COMPUTER' in val or 'CSE' in val:
        return 'CSE'
    if 'ELECTRONIC' in val or 'ECE' in val:
        return 'ECE'
    if 'ELECTRICAL' in val or 'EEE' in val:
        return 'EEE'
    if 'CIVIL' in val:
        return 'Civil'
    if 'MECHANICAL' in val or 'MECH' in val:
        return 'Mechanical'
    if 'AIML' in val or 'AI' in val or 'ARTIFICIAL' in val:
        return 'AIML'
    if 'INFORMATION' in val or 'ISE' in val:
        return 'ISE'
    for b in BRANCH_CHOICES:
        if b.upper() == val:
            return b
    return 'Other'

def can_manage_lost_found_item(user, item):
    """
    Check if the user is authorized to manage/modify/delete this Lost & Found record:
    - Main Admin has complete access across all departments.
    - Appointed department admin can only manage records assigned to their department.
    - Report owner can manage their own report.
    - Other students cannot modify other students' records.
    """
    if not user:
        return False
    if getattr(user, 'role', '') == 'main_admin':
        return True
    if getattr(user, 'id', None) == item.user_id:
        return True
    if user.is_lost_found_admin():
        admin_dept = getattr(user, 'department', '')
        if not admin_dept:
            return True
        return normalize_branch(admin_dept) == normalize_branch(getattr(item, 'department', ''))
    return False

def _admin_ids():
    admins = User.query.filter(
        User.is_active.is_(True),
        (User.role.in_(['main_admin', 'admin', 'principal'])) | (User.admin_scope == 'lost_found')
    ).all()
    return [user.id for user in admins]

def _notify_registered_user(user_id, **kwargs):
    """Deliver a Lost & Found notification ONLY to a registered, active, non-visitor
    account. Missing, deactivated and visitor accounts are silently skipped."""
    if not user_id:
        return None
    target = db.session.get(User, user_id)
    if not target or not target.is_active or target.role == 'visitor':
        return None
    return Notification.notify(user_id, **kwargs)

def check_and_notify_matches(new_item, reporter):
    """
    Match items using category, title, colour, description, and location.
    - When a student reports a lost item, notify only users with a potentially matching found-item report.
    - When someone reports a found item, notify only the person who reported the matching lost item.
    - Never send these notifications to all students.
    """
    opposite_type = 'found' if new_item.report_type == 'lost' else 'lost'
    candidates = LostFoundItem.query.filter_by(
        report_type=opposite_type,
        status='open'
    ).filter(LostFoundItem.user_id != reporter.id).all()

    if not candidates:
        return []

    def extract_tokens(text):
        if not text:
            return set()
        clean = re.sub(r'[^a-zA-Z0-9\s]', ' ', str(text).lower())
        words = clean.split()
        stop = {'a', 'an', 'the', 'in', 'on', 'at', 'near', 'of', 'and', 'or', 'is', 'item', 'my', 'lost', 'found', 'with', 'for', 'to'}
        return {w for w in words if len(w) > 2 and w not in stop}

    q_title = extract_tokens(new_item.title)
    q_desc = extract_tokens(new_item.description)
    q_all = q_title | q_desc
    q_loc = extract_tokens(new_item.location_reported)
    q_color = (new_item.color or new_item.color_hint or '').strip().lower()

    matched_pairs = []

    for cand in candidates:
        c_title = extract_tokens(cand.title)
        c_desc = extract_tokens(cand.description)
        c_all = c_title | c_desc
        c_loc = extract_tokens(cand.location_reported)
        c_color = (cand.color or cand.color_hint or '').strip().lower()

        # 1. Category comparison
        cat_match = (new_item.category == cand.category)

        # 2. Text similarity on title & description
        intersection = len(q_all & c_all)
        union = len(q_all | c_all)
        text_sim = (intersection / union) if union > 0 else 0.0
        title_keyword_match = bool(q_title & c_title)

        # 3. Colour matching
        color_match = False
        if q_color and c_color:
            color_match = (q_color in c_color or c_color in q_color or bool(set(q_color.split()) & set(c_color.split())))
        elif q_color:
            color_match = q_color in cand.description.lower() or q_color in cand.title.lower()
        elif c_color:
            color_match = c_color in new_item.description.lower() or c_color in new_item.title.lower()

        # 4. Location match
        loc_match = bool(q_loc & c_loc) or (
            new_item.location_reported.lower() in cand.location_reported.lower() or
            cand.location_reported.lower() in new_item.location_reported.lower()
        )

        score = 0.0
        if cat_match:
            score += 0.30
        if title_keyword_match:
            score += 0.35
        score += min(0.20, text_sim * 0.40)
        if color_match:
            score += 0.15
        if loc_match:
            score += 0.15

        # Check identification marks if present
        q_marks = extract_tokens(getattr(new_item, 'identification_marks', '') or '')
        c_marks = extract_tokens(getattr(cand, 'identification_marks', '') or '')
        if q_marks and c_marks and (q_marks & c_marks):
            score += 0.15

        score = min(1.0, round(score, 2))

        # Qualified potential match
        if score >= 0.35 or (cat_match and (title_keyword_match or color_match or loc_match)):
            matched_pairs.append((cand, score))

            lost_id = new_item.id if new_item.report_type == 'lost' else cand.id
            found_id = cand.id if new_item.report_type == 'lost' else new_item.id

            existing_m = LostFoundMatch.query.filter_by(
                lost_item_id=lost_id, found_item_id=found_id
            ).first()
            if not existing_m:
                new_m = LostFoundMatch(
                    lost_item_id=lost_id,
                    found_item_id=found_id,
                    similarity_score=score,
                    composite_score=score,
                    status='suggested'
                )
                db.session.add(new_m)

            # Targeted notifications ONLY to the registered and relevant parties
            if new_item.report_type == 'lost':
                # Student reported lost item; cand is the open found item
                # Notify finder
                _notify_registered_user(
                    cand.user_id,
                    title=f"Potential match for your found item: '{cand.title}'",
                    message=(f"A student reported losing '{new_item.title}' ({new_item.category}, "
                             f"Branch: {new_item.department or 'General'}, Colour: {new_item.color or 'Not specified'}) "
                             f"near {new_item.location_reported}. Click to check if this matches your found item."),
                    category='match',
                    link_url=url_for('lost_found.item_detail', item_id=cand.id),
                    dedup_key=f"lf-match-lost:{new_item.id}:cand:{cand.id}:u{cand.user_id}"
                )
                # Notify the student who lost the item
                _notify_registered_user(
                    reporter.id,
                    title=f"Potential match found for your lost '{new_item.title}'!",
                    message=(f"A matching found item '{cand.title}' ({cand.category}) was reported "
                             f"near {cand.location_reported}. Click to view details and contact the finder."),
                    category='match',
                    link_url=url_for('lost_found.item_detail', item_id=cand.id),
                    dedup_key=f"lf-match-lost:{new_item.id}:cand:{cand.id}:u{reporter.id}"
                )
            else:
                # User reported found item; cand is the open lost item
                # Notify ONLY the matching loser directly with finder contact & item details
                finder_contact = getattr(new_item, 'contact_phone', '') or getattr(reporter, 'phone', '') or getattr(reporter, 'email', '') or 'Check portal details'
                _notify_registered_user(
                    cand.user_id,
                    title=f"Good news! '{new_item.title}' found matching your lost report",
                    message=(f"{reporter.full_name} reported finding '{new_item.title}' ({new_item.category}, "
                             f"Dept: {new_item.department or 'General'}, Colour: {new_item.color or 'Not specified'}) "
                             f"near {new_item.location_reported}, matching your lost report '{cand.title}'. "
                             f"Contact finder: {finder_contact}."),
                    category='found',
                    link_url=url_for('lost_found.item_detail', item_id=new_item.id),
                    dedup_key=f"lf-match-found:{new_item.id}:cand:{cand.id}:u{cand.user_id}"
                )
                # Confirm to the finder that the owner was notified
                _notify_registered_user(
                    reporter.id,
                    title=f"Matched lost report for '{new_item.title}'",
                    message=(f"Your found item matches a lost report '{cand.title}' ({cand.category}). "
                             f"We have notified that student directly."),
                    category='match',
                    link_url=url_for('lost_found.item_detail', item_id=cand.id),
                    dedup_key=f"lf-match-found:{new_item.id}:cand:{cand.id}:u{reporter.id}"
                )

    return matched_pairs

@lost_found_bp.route('/')
def index():
    """Module 2: Lost & Found items catalog."""
    user = get_current_user()
    report_type = request.args.get('type')
    category = request.args.get('category')
    status_f = request.args.get('status')
    department_f = request.args.get('department')
    search = request.args.get('q', '').strip()

    query = LostFoundItem.query.order_by(LostFoundItem.date_time_reported.desc())

    if report_type in ['lost', 'found']:
        query = query.filter_by(report_type=report_type)

    if category:
        query = query.filter_by(category=category)

    if department_f:
        query = query.filter_by(department=department_f)

    if status_f in ('open', 'matched', 'claimed', 'closed'):
        query = query.filter_by(status=status_f)

    if search:
        query = query.filter(
            (LostFoundItem.title.ilike(f"%{search}%")) |
            (LostFoundItem.description.ilike(f"%{search}%")) |
            (LostFoundItem.location_reported.ilike(f"%{search}%")) |
            (LostFoundItem.color.ilike(f"%{search}%"))
        )

    items = query.all()
    categories = ['Electronics', 'ID Cards & Docs', 'Books & Stationery', 'Personal Items', 'Valuables', 'Other']

    return render_template(
        'lost_found/index.html',
        user=user,
        items=items,
        categories=categories,
        branches=BRANCH_CHOICES,
        current_branch=department_f,
        current_type=report_type,
        current_cat=category,
        current_status=status_f,
        search_query=search
    )

def broadcast_new_report_notification(new_item, reporter):
    """
    Broadcast a Lost or unmatched Found item notification to ALL registered campus members
    (students, faculty, and admins — excluding visitors and the reporter).
    """
    all_users = User.query.filter(User.is_active.is_(True), User.role != 'visitor').all()

    role_label = getattr(reporter, 'role', 'Student').title()
    usn_or_id = getattr(reporter, 'usn_or_emp_id', '') or ''
    dept = getattr(new_item, 'department', '') or getattr(reporter, 'department', '') or 'General'
    phone = getattr(new_item, 'contact_phone', '') or getattr(reporter, 'phone', '') or 'Not provided'
    email = getattr(reporter, 'email', '') or 'Not provided'

    reporter_parts = [f"Reporter: {reporter.full_name} ({role_label})"]
    if usn_or_id:
        reporter_parts.append(f"USN/ID: {usn_or_id}")
    if dept:
        reporter_parts.append(f"Dept: {dept}")
    reporter_parts.append(f"Phone: {phone}")
    reporter_parts.append(f"Email: {email}")
    reporter_details_str = " | ".join(reporter_parts)

    item_parts = [
        f"Item: {new_item.title}",
        f"Type: {new_item.report_type.upper()}",
        f"Category: {new_item.category}",
        f"Location: {new_item.location_reported}",
    ]
    if getattr(new_item, 'item_date', None):
        slot = getattr(new_item, 'time_slot', 'Day') or 'Day'
        item_parts.append(f"Date: {new_item.item_date} ({slot})")
    if getattr(new_item, 'color', None) or getattr(new_item, 'color_hint', None):
        color_val = new_item.color or new_item.color_hint
        item_parts.append(f"Colour: {color_val}")
    if getattr(new_item, 'identification_marks', None):
        item_parts.append(f"Marks: {new_item.identification_marks}")
    item_details_str = " | ".join(item_parts)

    desc_str = f"Description: {new_item.description}" if new_item.description else ""
    full_message = f"{reporter_details_str}\n{item_details_str}\n{desc_str}".strip()

    count = 0
    for u in all_users:
        if u.id != reporter.id:
            is_admin = (u.role == 'main_admin' or u.admin_scope == 'lost_found')
            prefix = f"[{new_item.report_type.upper()} ITEM REPORTED]"
            if is_admin:
                prefix = f"[ADMIN LF ALERT - {dept}]"

            title_text = f"{prefix}: '{new_item.title}' near {new_item.location_reported}"
            Notification.notify(
                user_id=u.id,
                title=title_text[:145],
                message=full_message,
                category='admin' if is_admin else 'match',
                link_url=url_for('lost_found.item_detail', item_id=new_item.id),
                dedup_key=f"lf-broadcast:{new_item.id}:u{u.id}"
            )
            count += 1
    return count

@lost_found_bp.route('/report', methods=['GET', 'POST'])
@login_required
@restrict_visitors
def report_item():
    """Report a lost or found item. Broadcast notifications are delivered to all registered campus members and admins."""
    user = get_current_user()

    if request.method == 'POST':
        report_type = request.form.get('report_type')
        title = request.form.get('title', '').strip()
        category = request.form.get('category')
        department = request.form.get('department', 'CSE').strip()
        location_reported = request.form.get('location_reported', '').strip()
        description = request.form.get('description', '').strip()
        color = request.form.get('color', '').strip() or request.form.get('color_hint', '').strip() or None
        contact_phone = request.form.get('contact_phone', user.phone or '').strip()
        item_date = request.form.get('item_date', '').strip() or None
        time_slot = request.form.get('time_slot', '').strip() or 'Morning'
        identification_marks = request.form.get('identification_marks', '').strip() or None

        if not title or not location_reported or not description or report_type not in ['lost', 'found']:
            flash("Please fill in all required fields.", "warning")
            return redirect(url_for('lost_found.report_item'))

        # Flexible date parser: DD/MM/YYYY, YYYY-MM-DD, DD-MM-YYYY, etc.
        if item_date:
            clean_date = item_date.strip().replace('-', '/').replace('.', '/')
            parts = clean_date.split('/')
            if len(parts) == 3:
                if len(parts[0]) == 4:  # YYYY/MM/DD
                    item_date = f"{parts[2].zfill(2)}/{parts[1].zfill(2)}/{parts[0]}"
                else:  # DD/MM/YYYY
                    item_date = f"{parts[0].zfill(2)}/{parts[1].zfill(2)}/{parts[2]}"
            else:
                item_date = clean_date

        # Optional photograph, supporting JPG, PNG, and WEBP
        photo_rel_url = None
        file = request.files.get('photo')

        if report_type == 'found' and (not file or not file.filename):
            flash("Photograph is required when reporting a found item so students and administration can identify it.", "danger")
            return redirect(url_for('lost_found.report_item'))

        if file and file.filename:
            if not allowed_file(file.filename):
                flash("Photograph rejected: only PNG, JPG, JPEG or WEBP images are allowed.", "danger")
                return redirect(url_for('lost_found.report_item'))
            file.seek(0, os.SEEK_END)
            size = file.tell()
            file.seek(0)
            if size > MAX_PHOTO_BYTES:
                flash("Photograph rejected: file exceeds the 8 MB limit.", "danger")
                return redirect(url_for('lost_found.report_item'))
            if not validate_image_bytes(file):
                flash("Photograph rejected: file content is not a valid image.", "danger")
                return redirect(url_for('lost_found.report_item'))

            filename = secure_filename(f"lf_{int(datetime.utcnow().timestamp())}_{file.filename}")
            upload_dir = Path(current_app.root_path) / "static" / "uploads" / "lost_found"
            upload_dir.mkdir(parents=True, exist_ok=True)
            saved_path = upload_dir / filename
            file.save(saved_path)
            photo_rel_url = f"/static/uploads/lost_found/{filename}"

        new_item = LostFoundItem(
            user_id=user.id,
            report_type=report_type,
            title=title,
            category=category,
            department=department,
            location_reported=location_reported,
            date_time_reported=datetime.utcnow(),
            description=description,
            color=color,
            color_hint=color,
            item_date=item_date,
            time_slot=time_slot,
            identification_marks=identification_marks,
            photo_url=photo_rel_url,
            contact_phone=contact_phone,
            status='open'
        )
        db.session.add(new_item)
        db.session.flush() # obtain new_item.id

        if report_type == 'lost':
            # Lost item report: send notification to all registered campus members
            # and also pair if any matching found item was already logged earlier.
            broadcast_new_report_notification(new_item, user)
            matches = check_and_notify_matches(new_item, user)
            flash("Lost item report submitted! Notification sent to all registered campus members.", "success")
        else:
            # Found item report: match against open lost-item entries first (no AI image matching).
            # If matched -> notify only that matching person directly (no campus-wide broadcast).
            # If no match -> broadcast the found item to all registered campus members.
            matches = check_and_notify_matches(new_item, user)
            if matches:
                flash(
                    f"Matching lost report found! Notification sent directly to the matching owner ({len(matches)} match) only.",
                    "success",
                )
            else:
                broadcast_new_report_notification(new_item, user)
                flash(
                    "Found item report submitted! No matching lost report was found yet, so notification was sent to all registered campus members.",
                    "success",
                )

        AuditLog.log(action='LF_REPORT_SUBMITTED', module='LOST_FOUND', user_id=user.id,
                     details=f"{report_type.upper()} report '{title}' in department {department} at {location_reported}.",
                     ip_address=request.remote_addr)
        db.session.commit()

        return redirect(url_for('lost_found.index'))

    categories = ['Electronics', 'ID Cards & Docs', 'Books & Stationery', 'Personal Items', 'Valuables', 'Other']
    return render_template('lost_found/report.html', user=user, categories=categories, branches=BRANCH_CHOICES)

@lost_found_bp.route('/item/<int:item_id>')
def item_detail(item_id):
    """View an item's details. Among registered campus members the reporter's name
    and contact are shown publicly so a finder and the owner can coordinate the
    return directly. Visitors and anonymous viewers get the report content but not
    the member's private identity or contact."""
    user = get_current_user()
    item = LostFoundItem.query.get_or_404(item_id)

    is_owner = bool(user and user.id == item.user_id)
    is_admin = bool(user and user.has_module_permission('lost_found', 'reports:view'))
    is_member = bool(user and user.role != 'visitor' and user.is_active)

    # Contact is shown publicly to registered members by default so owners and
    # finders can coordinate. A reporter may opt out in Settings; visitors and
    # anonymous viewers never see the member's private contact.
    contact_public = bool(
        (item.reporter is None or item.reporter.reveals_contact_to_matches())
        and (is_member or is_owner or is_admin))

    # A registered, signed-in non-owner can tell the loser they found the item.
    can_report_found = bool(
        user and not is_owner and user.role != 'visitor' and user.is_active
        and item.report_type == 'lost' and item.status in ('open', 'matched'))

    # The owner sees that claims exist; claim proof statements are admin-only.
    claims = []
    if is_owner or is_admin:
        claims = LostFoundClaim.query.filter_by(item_id=item.id).order_by(LostFoundClaim.created_at.desc()).all()

    my_pending_claim = None
    if user:
        my_pending_claim = LostFoundClaim.query.filter_by(item_id=item.id, claimant_id=user.id, status='pending').first()

    return render_template(
        'lost_found/detail.html',
        user=user, item=item, claims=claims,
        branches=BRANCH_CHOICES,
        is_owner=is_owner, is_admin=is_admin,
        can_report_found=can_report_found,
        contact_public=contact_public,
        is_member=is_member,
        my_pending_claim=my_pending_claim)

@lost_found_bp.route('/item/<int:item_id>/claim', methods=['POST'])
@login_required
@restrict_visitors
def claim_item(item_id):
    """PHASE 4: formal ownership claim - requires a proof statement and admin verification."""
    user = get_current_user()
    item = LostFoundItem.query.get_or_404(item_id)

    proof_statement = request.form.get('proof_statement', '').strip()
    if len(proof_statement) < 15:
        flash("Please describe why this item belongs to you (at least 15 characters). Your statement stays private and is reviewed only by campus administration.", "warning")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    if item.user_id == user.id:
        flash("You cannot claim your own report.", "danger")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    if item.status == 'closed':
        flash("This item has already been returned to its owner.", "info")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    existing = LostFoundClaim.query.filter_by(item_id=item.id, claimant_id=user.id, status='pending').first()
    if existing:
        flash("You already have a pending claim on this item awaiting verification.", "info")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    claim = LostFoundClaim(item_id=item.id, claimant_id=user.id, proof_statement=proof_statement, status='pending')
    db.session.add(claim)
    item.status = 'claimed'
    item.claimed_by_user_id = user.id

    # Notify only the involved parties: the finder/reporter and campus administration
    Notification.notify(
        item.user_id,
        title=f"Someone claimed the '{item.title}' you reported",
        message=(f"A claim was submitted for the item you reported as '{item.title}'. "
                 "Campus administration will verify ownership before handover. "
                 "Please keep the physical item secure until contacted."),
        category='claim',
        link_url=url_for('lost_found.item_detail', item_id=item.id))
    for admin_id in _admin_ids():
        Notification.notify(
            admin_id,
            title="New ownership claim awaiting verification",
            message=(f"User '{user.full_name}' claimed the report '{item.title}' "
                     f"({item.report_type.upper()}). Review the private proof statement and verify."),
            category='claim',
            link_url=url_for('admin.manage_lost_found'))

    AuditLog.log(action='LF_CLAIM_SUBMITTED', module='LOST_FOUND', user_id=user.id,
                 details=f"Claim #{claim.id if claim.id else 'new'} on item '{item.title}' (id {item.id}).",
                 ip_address=request.remote_addr)
    db.session.commit()

    flash("Claim submitted. Campus administration has been notified and will verify ownership before any handover.", "success")
    return redirect(url_for('lost_found.item_detail', item_id=item.id))

@lost_found_bp.route('/item/<int:item_id>/found', methods=['POST'])
@login_required
@restrict_visitors
def report_found(item_id):
    """A registered member who has located a lost item notifies its owner directly,
    sharing their own contact details publicly so the two can arrange the return."""
    user = get_current_user()
    item = LostFoundItem.query.get_or_404(item_id)

    if item.report_type != 'lost':
        flash("This is not an open lost-item report.", "info")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))
    if item.user_id == user.id:
        flash("This is your own report.", "info")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))
    if item.status == 'closed':
        flash("This item has already been returned to its owner.", "info")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    department = (request.form.get('department') or item.department or 'CSE').strip()
    title = (request.form.get('title') or item.title).strip()
    color = (request.form.get('color') or '').strip()
    where = (request.form.get('found_location') or '').strip()
    contact = (request.form.get('contact') or user.phone or user.email or 'reply via the portal').strip()
    found_date = (request.form.get('found_date') or '').strip()
    time_slot = (request.form.get('time_slot') or 'Morning').strip()
    identification_marks = (request.form.get('identification_marks') or '').strip()
    note = (request.form.get('description') or request.form.get('note') or '').strip()
    finder_role = (user.designation or user.department or user.role.replace('_', ' ').title())

    # Photograph of the found item is required
    photo_rel_url = None
    file = request.files.get('photo')
    if not file or not file.filename:
        flash("Photograph is required for found items so the owner and administration can visually verify it.", "danger")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    if not allowed_file(file.filename):
        flash("Photograph rejected: only PNG, JPG, JPEG or WEBP images are allowed.", "danger")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    file.seek(0, os.SEEK_END)
    size = file.tell()
    file.seek(0)
    if size > MAX_PHOTO_BYTES:
        flash("Photograph rejected: file exceeds the 8 MB limit.", "danger")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    if not validate_image_bytes(file):
        flash("Photograph rejected: file content is not a valid image.", "danger")
        return redirect(url_for('lost_found.item_detail', item_id=item.id))

    filename = secure_filename(f"lf_found_{int(datetime.utcnow().timestamp())}_{file.filename}")
    upload_dir = Path(current_app.root_path) / "static" / "uploads" / "lost_found"
    upload_dir.mkdir(parents=True, exist_ok=True)
    file.save(upload_dir / filename)
    photo_rel_url = f"/static/uploads/lost_found/{filename}"
    if not item.photo_url:
        item.photo_url = photo_rel_url

    lines = [
        f"{user.full_name} ({finder_role}) says they have found your lost item '{title}'!",
        f"Contact Number: {contact}",
        f"Department / Branch: {department}",
        f"Found Location: {where or 'Campus'}",
    ]
    if found_date:
        lines.append(f"Found Date & Slot: {found_date} ({time_slot})")
    if color:
        lines.append(f"Item Colour: {color}")
    if identification_marks:
        lines.append(f"Identification Marks: {identification_marks}")
    if note:
        lines.append(f"Item Description / Note: {note}")
    if photo_rel_url:
        lines.append(f"Attached Photo: {photo_rel_url}")
    lines.append("Please coordinate a safe place on campus to verify and collect your belonging.")

    _notify_registered_user(
        item.user_id,
        title=f"GOOD NEWS: {user.full_name} found your item '{title}'!",
        message="\n".join(lines),
        category='found',
        link_url=url_for('lost_found.item_detail', item_id=item.id),
        dedup_key=f"lf-found-tip:{item.id}:u{user.id}:{int(datetime.utcnow().timestamp())}")

    # Let campus administration oversee the handover with full item and finder details
    admin_lines = [
        f"{user.full_name} ({finder_role}) reported finding lost item '{title}' belonging to {item.reporter.full_name if item.reporter else 'student'}.",
    ] + lines[1:]
    for admin_id in _admin_ids():
        _notify_registered_user(
            admin_id,
            title=f"Find reported for '{title}' in {department}",
            message="\n".join(admin_lines),
            category='admin',
            link_url=url_for('lost_found.item_detail', item_id=item.id),
            dedup_key=f"lf-found-tip-admin:{item.id}:u{user.id}:a{admin_id}:{int(datetime.utcnow().timestamp())}")

    if item.status == 'open':
        item.status = 'matched'
    item.resolution_note = f"Found reported by {user.full_name} ({contact}) near {where}."

    AuditLog.log(action='LF_FOUND_REPORTED', module='LOST_FOUND', user_id=user.id,
                 details=f"{user.full_name} reported finding lost item '{title}' (id {item.id}) near {where}.",
                 ip_address=request.remote_addr)
    db.session.commit()

    flash("Thanks! The owner and administration have been notified with your found item details.", "success")
    return redirect(url_for('lost_found.item_detail', item_id=item.id))

@lost_found_bp.route('/item/<int:item_id>/photo/delete', methods=['POST'])
def delete_item_photo(item_id):
    """Remove only the uploaded photo from a report."""
    user = get_current_user()
    user_id = user.id if user else 1
    item = LostFoundItem.query.get_or_404(item_id)

    if not item.photo_url:
        flash("This report has no photo to delete.", "info")
        return redirect(request.referrer or url_for('lost_found.item_detail', item_id=item.id))

    filename = os.path.basename(item.photo_url)
    photo_path = Path(current_app.root_path) / 'static' / 'uploads' / 'lost_found' / filename
    try:
        if photo_path.exists():
            photo_path.unlink()
    except OSError:
        current_app.logger.warning(f"Could not delete lost & found photo: {photo_path}")

    item.photo_url = None
    db.session.commit()

    AuditLog.log(action='LF_PHOTO_DELETED', module='LOST_FOUND', user_id=user_id,
                 details=f"Removed photo '{filename}' from report '{item.title}' (id {item.id}).",
                 ip_address=request.remote_addr)

    flash("Photo deleted from this report.", "success")
    return redirect(request.referrer or url_for('lost_found.index'))

@lost_found_bp.route('/item/<int:item_id>/delete', methods=['POST'])
def delete_item(item_id):
    """Delete a report and its uploaded photo."""
    user = get_current_user()
    user_id = user.id if user else 1
    item = LostFoundItem.query.get_or_404(item_id)

    # Remove the uploaded photo from disk (DB stores /static/uploads/lost_found/<file>)
    if item.photo_url:
        filename = os.path.basename(item.photo_url)
        photo_path = Path(current_app.root_path) / 'static' / 'uploads' / 'lost_found' / filename
        try:
            if photo_path.exists():
                photo_path.unlink()
        except OSError:
            current_app.logger.warning(f"Could not delete lost & found photo: {photo_path}")

    # Reports flagged as duplicates of this one revert to normal reports
    LostFoundItem.query.filter_by(duplicate_of_id=item.id).update({'is_duplicate': False, 'duplicate_of_id': None})

    # Remove dependent rows explicitly (ORM relationships have no delete cascade)
    LostFoundClaim.query.filter_by(item_id=item.id).delete()
    LostFoundMatch.query.filter(
        (LostFoundMatch.lost_item_id == item.id) | (LostFoundMatch.found_item_id == item.id)
    ).delete(synchronize_session=False)

    title = item.title
    deleted_id = item.id
    db.session.delete(item)
    db.session.commit()

    AuditLog.log(action='LF_REPORT_DELETED', module='LOST_FOUND', user_id=user_id,
                 details=f"Deleted lost/found report '{title}' (id {deleted_id}) including its photo.",
                 ip_address=request.remote_addr)

    flash(f"Report '{title}' and its photo were deleted.", "success")
    return redirect(request.referrer or url_for('lost_found.index'))

@lost_found_bp.route('/my-reports')
@login_required
def my_reports():
    """Phase 4: personal dashboard of the user's reports, matches and claim outcomes."""
    user = get_current_user()
    items = LostFoundItem.query.filter_by(user_id=user.id).order_by(LostFoundItem.date_time_reported.desc()).all()
    claims = LostFoundClaim.query.filter_by(claimant_id=user.id).order_by(LostFoundClaim.created_at.desc()).all()
    return render_template('lost_found/my_reports.html', user=user, items=items, claims=claims)
