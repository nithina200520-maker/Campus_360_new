import React, { useState } from 'react';
import { MapPin, Box, UtensilsCrossed, ArrowRight, Sparkles, Shield, Compass, GraduationCap } from 'lucide-react';

function TiltCard({ children, onClick, className = '' }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1, 1, 1)`,
        transition: 'transform 0.15s ease-out',
        transformStyle: 'preserve-3d'
      }}
      className={className}
    >
      {children}
    </div>
  );
}

export default function LandingPage({ onGetStarted, onMainAdminLogin, onNavigate, currentUser }) {
  const handleCardClick = (moduleTarget) => {
    // STRICT ACCESS GUARD: Without register or login, no one can access any module.
    // If not logged in, directly redirect to the 2nd slide (Auth Portal).
    if (!currentUser) {
      onGetStarted(moduleTarget);
      return;
    }

    // Authenticated user can proceed directly to the selected module
    if (onNavigate) {
      onNavigate(moduleTarget);
    } else {
      onGetStarted(moduleTarget);
    }
  };

  return (
    <div className="campus-landing relative min-h-[calc(100vh-80px)] flex flex-col justify-between overflow-hidden">
      {/* Background with real GEC Hassan campus photograph and neon gradient overlays */}
      <div
        className="campus-landing-background absolute inset-0 bg-cover bg-center -z-10 transition-transform duration-1000"
        style={{
          backgroundImage: `url('/images/office.jpg')`,
        }}
      >
        {/* Show the complete landscape photo; blurred cover fill avoids empty side bars on wide screens. */}
        <div className="campus-image-fill absolute inset-0" aria-hidden="true"></div>
        <img className="campus-background-photo" src="/images/office.jpg" alt="" aria-hidden="true" />
        {/* Dark radial glass overlays for high contrast and futuristic feel */}
        <div className="campus-photo-tint absolute inset-0 bg-[#060b18]/75 backdrop-blur-[2px]"></div>
        <div className="campus-photo-shade-bottom absolute inset-0 bg-gradient-to-t from-[#060b18] via-[#060b18]/60 to-transparent"></div>
        <div className="campus-photo-shade-sides absolute inset-0 bg-gradient-to-r from-[#060b18]/80 via-transparent to-[#060b18]/80"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>
      </div>

      {/* Decorative neon frame and dot matrices around the landing canvas */}
      <div className="campus-edge-art campus-edge-art--top-left" aria-hidden="true"></div>
      <div className="campus-edge-art campus-edge-art--bottom-right" aria-hidden="true"></div>
      <div className="campus-dot-matrix campus-dot-matrix--top-right" aria-hidden="true"></div>
      <div className="campus-dot-matrix campus-dot-matrix--bottom-left" aria-hidden="true"></div>
      <svg className="campus-bottom-wave" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 172 C150 82 280 148 430 188 C610 235 770 228 930 192 C1110 152 1260 120 1440 32 L1440 260 L0 260 Z" fill="rgba(5,8,36,.88)" />
        <path d="M0 172 C150 82 280 148 430 188 C610 235 770 228 930 192 C1110 152 1260 120 1440 32" fill="none" stroke="#8b00ff" strokeWidth="4" />
        <path d="M0 205 C160 126 300 178 460 216 C650 258 820 245 990 206 C1160 167 1300 142 1440 72" fill="none" stroke="#075bff" strokeWidth="5" />
        <path d="M0 232 C180 166 320 207 500 237 C690 268 890 260 1060 225 C1230 190 1340 165 1440 122" fill="none" stroke="#00d9ff" strokeWidth="3" />
      </svg>

      {/* Hero content */}
      <div className="campus-hero-content max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-6 text-center flex-1 flex flex-col items-center justify-center">
        {/* College title badge */}
        <div className="campus-college-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0d1f3d]/80 border border-cyan-400/40 text-cyan-300 text-xs sm:text-sm font-semibold tracking-wide shadow-[0_0_20px_rgba(6,182,212,0.3)] mb-6">
          <Sparkles className="w-4 h-4 text-cyan-300" />
          <span>Government Engineering College, Mosalehosahalli, Hassan</span>
        </div>

        {/* Main Branding: Campus 360 with glowing neon effect */}
        <div className="campus-brand-lockup relative inline-block mb-3">
          <h1 className="campus-hero-title text-5xl sm:text-7xl lg:text-8xl font-black italic tracking-tight bg-gradient-to-r from-white via-cyan-100 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(0,242,254,0.6)]">
            Campus 360°
          </h1>
          <div className="absolute -top-3 -right-6 w-12 h-12 rounded-full border-2 border-dashed border-cyan-400/60 animate-spin" style={{ animationDuration: '15s' }}></div>
        </div>

        {/* Subtitle & Tagline */}
        <h2 className="campus-hero-subtitle text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-wide mb-3 drop-shadow-md">
          Smart Campus Management System
        </h2>
        <p className="campus-hero-copy max-w-2xl text-slate-300 text-sm sm:text-base font-normal mb-10 leading-relaxed">
          AI-Powered Campus Navigation, Lost &amp; Found and Smart Canteen Booking
        </p>

        {/* 3 Core Feature Cards (Exam Management lives inside Campus Navigation) */}
        <div className="campus-feature-grid grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl w-full mb-10">
          {/* Card 1: Navigation */}
          <TiltCard
            onClick={() => handleCardClick('navigation')}
            className="campus-feature-card campus-feature-card--navigation group cursor-pointer p-6 rounded-2xl bg-[#0a1832]/80 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                <MapPin className="w-7 h-7 text-cyan-300" />
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                Campus Navigation
              </h3>
              <p className="text-xs text-slate-300/80 tracking-wide font-medium">
                Find Rooms • Directions • Exam Halls
              </p>
            </div>
          </TiltCard>

          {/* Card 2: Lost & Found */}
          <TiltCard
            onClick={() => handleCardClick('lost-found')}
            className="campus-feature-card campus-feature-card--lost-found group cursor-pointer p-6 rounded-2xl bg-[#0a1832]/80 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                <Box className="w-7 h-7 text-cyan-300" />
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                Lost &amp; Found
              </h3>
              <p className="text-xs text-slate-300/80 tracking-wide font-medium">
                Report • Search • Claim
              </p>
            </div>
          </TiltCard>

          {/* Card 3: Smart Canteen */}
          <TiltCard
            onClick={() => handleCardClick('canteen')}
            className="campus-feature-card campus-feature-card--canteen group cursor-pointer p-6 rounded-2xl bg-[#0a1832]/80 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:shadow-[0_0_35px_rgba(0,242,254,0.45)] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
          >
            <div>
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-tr from-cyan-600/30 to-blue-500/30 border border-cyan-400/60 flex items-center justify-center text-cyan-300 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(0,242,254,0.6)] transition-all">
                <UtensilsCrossed className="w-7 h-7 text-cyan-300" />
              </div>
              <h3 className="text-base font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">
                Smart Canteen
              </h3>
              <p className="text-xs text-slate-300/80 tracking-wide font-medium">
                Pre-Book • Priority • Queue
              </p>
            </div>
          </TiltCard>
        </div>

        {/* Call to action button (matching reference image) */}
        <div className="flex flex-col items-center gap-3 pb-8 sm:flex-row">
          <button
            className="campus-primary-cta inline-flex items-center gap-3 px-8 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 text-white font-extrabold text-base tracking-wide shadow-[0_0_25px_rgba(0,242,254,0.65)] hover:shadow-[0_0_40px_rgba(0,242,254,0.95)] hover:scale-105 active:scale-95 transition-all duration-200"
            onClick={onGetStarted}
          >
            <span>Get Started</span>
            <ArrowRight className="w-5 h-5 text-white" />
          </button>
          <button
            className="campus-admin-cta inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-[#09152b]/85 px-6 py-3 text-sm font-bold text-cyan-200 transition-all hover:border-cyan-200 hover:bg-cyan-500/15"
            onClick={onMainAdminLogin}
          >
            <Shield className="h-4 w-4" />
            Main Admin Login
          </button>
        </div>
      </div>
    </div>
  );
}

