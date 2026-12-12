import React from 'react';
import {
  ArrowRight,
  Box,
  Building2,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  PlayCircle,
  Power,
  Settings,
} from 'lucide-react';

export default function LandingPage({ onGetStarted, onMainAdminLogin, onNavigate, currentUser }) {
  const openModule = (moduleTarget) => {
    if (!currentUser) onGetStarted(moduleTarget);
    else if (onNavigate) onNavigate(moduleTarget);
    else onGetStarted(moduleTarget);
  };

  const services = [
    {
      id: 'navigation',
      title: 'Indoor Navigation',
      description: 'Explore the campus floor plan and find rooms, labs, offices and exam halls.',
      action: 'Open Indoor Navigation',
      Icon: MapPin,
    },
    {
      id: 'lost-found',
      title: 'Lost and Found',
      description: 'Report an item, browse listings, and manage your campus claims.',
      action: 'Open Lost & Found',
      Icon: Box,
    },
    {
      id: 'exams',
      title: 'Exam Management System',
      description: 'Check exam schedules, hall seating allocations, and class timetables.',
      action: 'Open Exam Management',
      Icon: GraduationCap,
    },
  ];

  return (
    <div className="gov-landing">
      <section className="gov-dashboard" aria-labelledby="gov-hero-title">
        <div className="gov-hero">
          <div className="gov-hero-copy">
            <p className="gov-eyebrow">Smart Campus Management System</p>
            <div className="gov-hero-lockup">
              <h1 id="gov-hero-title">
                <span className="gov-hero-college-line">GOVERNMENT</span>
                <span className="gov-hero-college-line">ENGINEERING</span>
                <span className="gov-hero-college-line">COLLEGE,</span>
                <span className="gov-hero-college-place">MOSALEHOSAHALLI</span>
              </h1>
              <div className="gov-hero-mascot" aria-hidden="true">
                <img src="/images/navigation/hero_robot_toggle.png" alt="" />
              </div>
            </div>
            <p className="gov-hero-description gov-hero-tagline">
              Learn <span>&bull;</span> Innovate <span>&bull;</span> Excel
            </p>
            <div className="gov-hero-actions">
              <button className="gov-button gov-button--primary" onClick={() => openModule('navigation')}>
                <PlayCircle size={17} /> Start 360° Tour <ArrowRight size={17} />
              </button>
              <button className="gov-button gov-button--outline" onClick={onMainAdminLogin}>
                <Power size={16} /> Main Admin Login <ArrowRight size={17} />
              </button>
            </div>
            <div className="gov-hero-features" aria-label="Campus 360 features">
              <div><MapPin size={22} /><strong>INDOOR NAVIGATION</strong><small>3D/2D Floor &amp; Route Map</small></div>
              <div><Box size={22} /><strong>LOST &amp; FOUND</strong><small>Claim &amp; Reporting</small></div>
              <div><Settings size={22} /><strong>EXAM SYSTEM</strong><small>Schedules &amp; Hall Seating</small></div>
            </div>
          </div>

          <div className="gov-tour-card">
            <div className="gov-tour-heading"><Building2 size={15} /> 360° VIRTUAL CAMPUS TOUR · EXPLORE GECM</div>
            <button className="gov-tour-image" onClick={() => openModule('navigation')} aria-label="Open campus navigation">
              <img src="/images/navigation/lobby.jpeg" alt="Government Engineering College main building and courtyard" />
              <span className="gov-tour-compass" aria-hidden="true">N</span>
              <span className="gov-tour-location"><MapPin size={14} /> Campus view</span>
              <span className="gov-tour-expand" aria-hidden="true">⛶</span>
            </button>
            <div className="gov-tour-controls">
              <button className="gov-tour-start" onClick={() => openModule('navigation')}>
                <Compass size={15} /> Start 360° Tour
              </button>
              <span>Government Engineering College · Hassan</span>
            </div>
          </div>
          <div className="gov-hero-caption"><span>Where technology connects the campus</span><span>Scroll to explore <i aria-hidden="true" /></span></div>
        </div>

        <div className="gov-service-grid" aria-label="Campus services">
          {services.map(({ id, title, description, action, Icon }, index) => (
            <article key={id} className={`gov-service-card gov-service-card--${index}`}>
              <div className="gov-service-title">
                <span className="gov-service-icon"><Icon size={22} /></span>
                <span><strong>{title}</strong><small>{description}</small></span>
              </div>
              {index === 0 ? (
                <div className="gov-service-preview gov-map-preview">
                  <img src="/images/navigation/map.jpeg" alt="Campus navigation map with location markers" loading="lazy" />
                </div>
              ) : index === 1 ? (
                <div className="gov-service-preview gov-lost-preview">
                  <img src="/images/navigation/loss%20and%20found.jpeg" alt="Wallet holding lost and found cards" loading="lazy" />
                </div>
              ) : (
                <div className="gov-service-preview gov-exam-preview">
                  <img src="/images/navigation/exam_management_banner.jpg" alt="Exam Management System banner showing schedule, performance tracking, and results" loading="lazy" />
                </div>
              )}
              <button type="button" className="gov-service-action" onClick={() => openModule(id)}>
                {action} <ArrowRight size={15} />
              </button>
            </article>
          ))}
        </div>

        <footer className="gov-landing-footer">
          <span><CheckCircle2 size={14} /> Campus 360° · Government Engineering College, Mosalehosahalli, Hassan</span>
          <span>Campus information and services</span>
        </footer>
      </section>
    </div>
  );
}
