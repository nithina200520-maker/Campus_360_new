from datetime import datetime, time

from flask import render_template, current_app
from sqlalchemy import func, desc

from app.blueprints.main import main_bp
from app.database import db
from app.models import (
    NavigationNode, LostFoundItem, LostFoundClaim, ExamSchedule, User,
)
from app.utils.auth_helpers import get_current_user


@main_bp.route('/')
def index():
    """Unified landing portal / dashboard for Smart Campus 360."""
    current_user = get_current_user()
    day_start = datetime.combine(datetime.today(), time.min)

    published_nodes = NavigationNode.query.filter_by(is_published=True)
    classrooms_count = published_nodes.filter_by(category='Classroom').count()
    labs_count = published_nodes.filter(
        NavigationNode.category.like('%Lab%')
    ).count()

    stats = {
        "nodes_count": published_nodes.count(),
        "open_lost_found": LostFoundItem.query.filter_by(status='open').count(),
        "exam_schedules_count": ExamSchedule.query.filter_by(status='published').count(),
        "students_count": User.query.filter_by(role='student', is_active=True).count(),
        "faculty_count": User.query.filter(User.role == 'teacher').count(),
        "classrooms_count": classrooms_count,
        "rooms_labs": classrooms_count + labs_count,
        "buildings_count": db.session.query(
            func.count(func.distinct(NavigationNode.building))
        ).filter(NavigationNode.is_published.is_(True)).scalar() or 0,
        "lf_total": LostFoundItem.query.count(),
        "lf_lost": LostFoundItem.query.filter_by(report_type='lost').count(),
        "lf_found": LostFoundItem.query.filter_by(report_type='found').count(),
        "lf_resolved": LostFoundItem.query.filter_by(status='closed').count(),
        "pending_claims": LostFoundClaim.query.filter_by(status='pending').count(),
    }

    recent_lost_found = (
        LostFoundItem.query.order_by(desc(LostFoundItem.created_at)).limit(6).all()
    )
    upcoming_exams = (
        ExamSchedule.query.filter_by(status='published')
        .order_by(ExamSchedule.exam_date.asc(), ExamSchedule.start_time.asc())
        .limit(5).all()
    )

    todays_stats = {
        "exams_total": stats["exam_schedules_count"],
        "reports_today": LostFoundItem.query.filter(
            LostFoundItem.created_at >= day_start
        ).count(),
        "returns_today": LostFoundItem.query.filter(
            LostFoundItem.collected_at >= day_start
        ).count(),
    }

    timeline = []
    for it in recent_lost_found[:4]:
        timeline.append({
            "ts": it.created_at,
            "time": it.created_at.strftime('%I:%M %p') if it.created_at else '',
            "title": f"{it.report_type.capitalize()} item reported",
            "place": f"{it.title} - {it.location_reported}",
            "color": "rose" if it.report_type == 'lost' else "green",
        })
    for ex in upcoming_exams[:4]:
        timeline.append({
            "ts": ex.created_at,
            "time": ex.exam_date.strftime('%d %b') if ex.exam_date else '',
            "title": f"{ex.subject_code} — {ex.subject_name}",
            "place": f"Room {ex.room_number}",
            "color": "amber",
        })
    timeline.sort(key=lambda e: e["ts"] or datetime.min, reverse=True)
    today_events = timeline[:5]

    quick_locations = (
        db.session.query(
            NavigationNode.id, NavigationNode.name,
            NavigationNode.building, NavigationNode.category,
        )
        .filter(NavigationNode.is_published.is_(True))
        .order_by(NavigationNode.building.asc(), NavigationNode.name.asc())
        .all()
    )
    quick_locations = [
        {"id": n.id, "name": n.name, "building": n.building, "category": n.category}
        for n in quick_locations
    ]

    return render_template(
        'main/index.html',
        user=current_user,
        stats=stats,
        recent_lost_found=recent_lost_found,
        upcoming_exams=upcoming_exams,
        todays_stats=todays_stats,
        today_events=today_events,
        quick_locations=quick_locations,
    )


@main_bp.route('/about')
def about():
    """Information regarding GEC Mosalehosahalli, system architecture, and module documentation."""
    current_user = get_current_user()
    return render_template('main/about.html', user=current_user)


@main_bp.route('/register')
@main_bp.route('/signup')
def register_shortcut():
    """Convenience alias routing directly to auth registration."""
    from flask import redirect, url_for, request
    args = dict(request.args)
    args.setdefault('tab', 'register')
    return redirect(url_for('auth.login', **args))


@main_bp.route('/login')
@main_bp.route('/signin')
def login_shortcut():
    """Convenience alias routing directly to auth login."""
    from flask import redirect, url_for, request
    return redirect(url_for('auth.login', **request.args))


@main_bp.route('/logout')
def logout_shortcut():
    """Convenience alias routing directly to auth logout."""
    from flask import redirect, url_for
    return redirect(url_for('auth.logout'))

