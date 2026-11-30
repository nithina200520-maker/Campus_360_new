import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Compass,
  Expand,
  Footprints,
  Layers,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  X,
  Edit3,
  Sliders,
  Upload,
  ShieldCheck,
  Eye,
  ArrowUpRight,
  Info,
  Maximize2,
  ChevronRight,
  ArrowRight,
  Play,
  Pause
} from 'lucide-react';

import {
  INITIAL_BLUEPRINT_NODES,
  CORRIDOR_WAYPOINTS,
  CORRIDOR_EDGES,
  findCorridorPath,
  simplifyPoints
} from './navigationGraph.js';

export default function CampusNavigation({ onBack }) {
  const [nodes, setNodes] = useState(INITIAL_BLUEPRINT_NODES);
  const [activeFloor, setActiveFloor] = useState('Ground Floor');
  const [sourceId, setSourceId] = useState('GF_ENTRANCE_CE');
  const [destinationId, setDestinationId] = useState('GF_ROOM_103');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [activePhoto, setActivePhoto] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Turn-by-Turn Navigation Simulator
  const [isNavigating, setIsNavigating] = useState(false);
  const [navigatingStep, setNavigatingStep] = useState(0);

  // Admin Mode (Main Admin ONLY)
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [isMainAdmin, setIsMainAdmin] = useState(false);
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [adminStatusMessage, setAdminStatusMessage] = useState('');

  // Check user role on mount
  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('user') || localStorage.getItem('campus_user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        const role = (u.role || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        const name = (u.name || '').toLowerCase();
        const isMain = role === 'admin' || role === 'superadmin' || email.includes('admin') || name.includes('admin');
        setIsAdminUser(isMain);
        setIsMainAdmin(isMain);
      }
    } catch (e) {
      console.warn('Could not read user profile:', e);
    }
  }, []);

  // Fetch nodes from API if available
  useEffect(() => {
    fetch('/api/navigation/nodes')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setNodes(prev =>
            prev.map(local => {
              const remote = data.find(r => r.node_code === local.node_code);
              return remote ? { ...local, ...remote, x: remote.x_coord || local.x, y: remote.y_coord || local.y } : local;
            })
          );
        }
      })
      .catch(() => {
        // Fallback to local INITIAL_BLUEPRINT_NODES
      });
  }, []);

  const currentFloorNodes = useMemo(() => {
    return nodes.filter(n => n.floor === activeFloor);
  }, [nodes, activeFloor]);

  const sourceNode = useMemo(() => {
    return nodes.find(n => n.node_code === sourceId) || currentFloorNodes[0];
  }, [nodes, sourceId, currentFloorNodes]);

  const destNode = useMemo(() => {
    return nodes.find(n => n.node_code === destinationId) || currentFloorNodes[1];
  }, [nodes, destinationId, currentFloorNodes]);

  // Handle multi-floor routing
  const isMultiFloorRoute = sourceNode && destNode && sourceNode.floor !== destNode.floor;

  const nearestStaircase = useMemo(() => {
    if (!isMultiFloorRoute || !sourceNode) return null;
    const floorStairs = nodes.filter(n => n.floor === sourceNode.floor && n.isStaircase);
    if (floorStairs.length === 0) return null;
    return floorStairs.reduce((closest, stair) => {
      const d = Math.hypot(stair.x - sourceNode.x, stair.y - sourceNode.y);
      return d < closest.dist ? { stair, dist: d } : closest;
    }, { stair: floorStairs[0], dist: Infinity }).stair;
  }, [isMultiFloorRoute, sourceNode, nodes]);

  // Filtered locations for search
  const filteredLocations = useMemo(() => {
    return currentFloorNodes.filter(n => {
      const matchSearch = n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (n.corridor && n.corridor.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = categoryFilter === 'All' || n.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [currentFloorNodes, searchQuery, categoryFilter]);

  // =========================================================================
  // CORRIDOR WALKING ROUTE (POINTS ON DASHED CORRIDORS ONLY)
  // =========================================================================
  const { routePoints, routePolylineString } = useMemo(() => {
    if (!sourceNode || !destNode) return { routePoints: [], routePolylineString: '' };

    const effectiveTarget = isMultiFloorRoute && nearestStaircase && sourceNode.floor === activeFloor
      ? nearestStaircase
      : destNode;

    if (sourceNode.floor !== activeFloor && effectiveTarget.floor !== activeFloor) {
      return { routePoints: [], routePolylineString: '' };
    }

    const startWpKey = sourceNode.nearestWp || 'W_BOT_ENTRANCE_INNER';
    const targetWpKey = effectiveTarget.nearestWp || 'W_WEST_103_CAED';

    const corridorWps = findCorridorPath(startWpKey, targetWpKey);

    // Build raw point array: start room center -> door -> corridor path -> target door -> target room center
    const rawPoints = [];
    rawPoints.push({ x: sourceNode.x, y: sourceNode.y });
    if (sourceNode.door) rawPoints.push({ x: sourceNode.door.x, y: sourceNode.door.y });
    corridorWps.forEach(wp => rawPoints.push({ x: wp.x, y: wp.y }));
    if (effectiveTarget.door) rawPoints.push({ x: effectiveTarget.door.x, y: effectiveTarget.door.y });
    rawPoints.push({ x: effectiveTarget.x, y: effectiveTarget.y });

    const simplified = simplifyPoints(rawPoints);
    const polylineStr = simplified.map(p => `${p.x},${p.y}`).join(' ');

    return { routePoints: simplified, routePolylineString: polylineStr };
  }, [sourceNode, destNode, isMultiFloorRoute, nearestStaircase, activeFloor]);

  // Turn-by-Turn Navigation Guide
  const stepByStepGuide = useMemo(() => {
    if (!sourceNode || !destNode) return [];

    const steps = [];
    steps.push({
      title: `Start at ${sourceNode.name}`,
      instruction: `Begin your walk from ${sourceNode.name} (${sourceNode.category}) on ${sourceNode.floor}.`,
      icon: '📍'
    });

    if (sourceNode.door) {
      steps.push({
        title: `Exit into ${sourceNode.corridor || 'Corridor'}`,
        instruction: `Step out of the room onto the corridor path.`,
        icon: '🚪'
      });
    }

    if (isMultiFloorRoute && nearestStaircase) {
      steps.push({
        title: `Follow Corridor to ${nearestStaircase.name}`,
        instruction: `Walk along the marked corridor to the central stairs.`,
        icon: '🚶'
      });
      steps.push({
        title: `Take Stairs to ${destNode.floor}`,
        instruction: `Ascend to ${destNode.floor} via the double flight staircase.`,
        icon: '🪜'
      });
      steps.push({
        title: `Proceed to ${destNode.name}`,
        instruction: `Follow the upper corridor straight to your destination.`,
        icon: '🚶'
      });
    } else {
      steps.push({
        title: `Follow Corridor towards ${destNode.name}`,
        instruction: `Follow the blue line along the corridor network towards the ${destNode.corridor || 'wing'}.`,
        icon: '🚶'
      });
      steps.push({
        title: `Turn towards ${destNode.name}`,
        instruction: `Locate the entrance doorway to ${destNode.name} along the corridor.`,
        icon: '➡️'
      });
    }

    steps.push({
      title: `Arrive at ${destNode.name}`,
      instruction: `You have reached ${destNode.name} (${destNode.floor}).`,
      icon: '🏁'
    });

    return steps;
  }, [sourceNode, destNode, isMultiFloorRoute, nearestStaircase]);

  // Click position handler
  const handlePositionClick = (location) => {
    if (adminEditMode && isMainAdmin) {
      setEditingNode(location);
      return;
    }
    setSelectedLocation(location);
    setDestinationId(location.node_code);
    if (location.floor !== activeFloor) {
      setActiveFloor(location.floor);
    }
  };

  const handleSwapDirections = () => {
    const temp = sourceId;
    setSourceId(destinationId);
    setDestinationId(temp);
  };

  const getMarkerIcon = (node) => {
    if (node.isStaircase) return '🪜';
    if (node.node_code === 'GF_ENTRANCE_CE' || node.category.includes('Gate')) return '🚪';
    if (node.category.includes('Library')) return '📚';
    if (node.category.includes('Lab')) return '🔬';
    if (node.category.includes('Classroom')) return '📖';
    if (node.category.includes('Restroom')) return '🚻';
    if (node.category.includes('Sports') || node.category.includes('Courtyard')) return '🏆';
    if (node.category.includes('Office') || node.category.includes('Chamber')) return '👔';
    return '📍';
  };

  return (
    <div
      className="min-h-full px-3 py-5 text-slate-100 sm:px-6"
      style={{
        background: 'radial-gradient(ellipse at top right, rgba(37, 99, 235, 0.15), transparent 45%), linear-gradient(145deg, #0b112c, #111a42 55%, #080d21)'
      }}
    >
      <div className="mx-auto max-w-[1600px]">
        {/* Header Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/20 pb-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-1.5 rounded-xl border border-blue-400/30 bg-[#141d47] px-3 py-2 text-xs font-bold text-blue-300 shadow hover:bg-blue-600/20 transition cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            )}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/40 px-3 py-0.5 text-[11px] font-bold text-blue-300">
                <Compass className="h-3.5 w-3.5" />
                Campus 360 Indoor Map
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl mt-1">
                GEC Hassan Indoor Navigation &amp; Blueprint
              </h1>
            </div>
          </div>

          {/* Admin Mode Switch (Main Admin Only) */}
          <div className="flex items-center gap-2">
            {isMainAdmin && (
              <button
                type="button"
                onClick={() => setAdminEditMode(prev => !prev)}
                className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  adminEditMode
                    ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                    : 'border border-amber-400/50 bg-[#1c2452] text-amber-200 hover:bg-amber-500/20'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                {adminEditMode ? 'Admin Edit ON' : 'Edit Blueprint Data'}
              </button>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* GOOGLE MAPS STYLE SEARCH & ROUTE BAR (Matches Image 1)                   */}
        {/* ========================================================================= */}
        <div className="mb-4 rounded-2xl border border-blue-500/30 bg-[#12193b]/95 p-3.5 shadow-xl backdrop-blur-md">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Origin & Destination with Swap */}
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Origin (Blue GPS Point) */}
              <div className="relative flex-1">
                <div className="flex items-center rounded-xl border border-blue-400/50 bg-[#1a234f] px-3 py-2 text-xs shadow-inner">
                  <span className="flex h-3.5 w-3.5 shrink-0 rounded-full bg-blue-500 ring-4 ring-blue-500/25 mr-2.5"></span>
                  <div className="flex-1">
                    <span className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider">Your Location / Start</span>
                    <select
                      value={sourceId}
                      onChange={(e) => setSourceId(e.target.value)}
                      className="w-full bg-transparent font-bold text-white outline-none cursor-pointer"
                    >
                      <optgroup label="Ground Floor">
                        {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                      <optgroup label="1st Floor">
                        {nodes.filter(n => n.floor === '1st Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>
              </div>

              {/* Swap Button */}
              <button
                type="button"
                onClick={handleSwapDirections}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-400/40 bg-[#1c2452] text-blue-300 hover:bg-blue-600 hover:text-white transition shadow self-center cursor-pointer"
                title="Swap Start and Destination"
              >
                <span className="text-base font-black">⇅</span>
              </button>

              {/* Destination (Red Google Maps Pin) */}
              <div className="relative flex-1">
                <div className="flex items-center rounded-xl border border-red-400/50 bg-[#1a234f] px-3 py-2 text-xs shadow-inner">
                  <span className="text-red-400 mr-2.5 text-base">📍</span>
                  <div className="flex-1">
                    <span className="block text-[10px] font-bold text-red-300 uppercase tracking-wider">Destination</span>
                    <select
                      value={destinationId}
                      onChange={(e) => {
                        setDestinationId(e.target.value);
                        const target = nodes.find(n => n.node_code === e.target.value);
                        if (target) {
                          setSelectedLocation(target);
                          if (target.floor !== activeFloor) setActiveFloor(target.floor);
                        }
                      }}
                      className="w-full bg-transparent font-bold text-white outline-none cursor-pointer"
                    >
                      <optgroup label="Ground Floor">
                        {nodes.filter(n => n.floor === 'Ground Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                      <optgroup label="1st Floor">
                        {nodes.filter(n => n.floor === '1st Floor').map(n => (
                          <option key={n.node_code} value={n.node_code} className="bg-slate-900 text-white">{n.name} ({n.category})</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Floor Selector Buttons */}
            <div className="flex items-center gap-2 self-center">
              <button
                type="button"
                onClick={() => setActiveFloor('Ground Floor')}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === 'Ground Floor'
                    ? 'border-2 border-blue-400 bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                    : 'border border-blue-400/20 bg-[#182046] text-slate-300 hover:bg-[#202959]'
                }`}
              >
                🏢 Ground Floor
              </button>
              <button
                type="button"
                onClick={() => setActiveFloor('1st Floor')}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer ${
                  activeFloor === '1st Floor'
                    ? 'border-2 border-blue-400 bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                    : 'border border-blue-400/20 bg-[#182046] text-slate-300 hover:bg-[#202959]'
                }`}
              >
                🏢 1st Floor
              </button>
            </div>
          </div>
        </div>

        {/* Multi-floor transition notification */}
        {isMultiFloorRoute && (
          <div className="mb-3 rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs text-amber-200 shadow flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>Multi-Floor Route:</strong> Start at <strong>{sourceNode?.name}</strong> ({sourceNode?.floor}) &rarr; Take stairs at <strong>{nearestStaircase?.name}</strong> &rarr; Arrive at <strong>{destNode?.name}</strong> ({destNode?.floor}).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveFloor(activeFloor === 'Ground Floor' ? '1st Floor' : 'Ground Floor')}
              className="rounded-lg bg-amber-400 px-3 py-1 font-black text-slate-950 hover:bg-amber-300 transition"
            >
              Switch to {activeFloor === 'Ground Floor' ? '1st Floor' : 'Ground Floor'} View &rarr;
            </button>
          </div>
        )}

        {/* Main Grid: Left Steps Guide, Center Blueprint Map, Right Live Photo Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)_320px]">
          {/* Column 1: Step-by-Step Navigation Guide (Replaces Distance Calculator) */}
          <aside className="space-y-3">
            <section className="rounded-2xl border border-blue-500/30 bg-[#131b3e]/95 p-3.5 shadow-lg">
              <div className="mb-2 flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="flex items-center gap-2 text-xs font-black uppercase text-blue-300 tracking-wider">
                  <Navigation className="h-4 w-4 text-blue-400" />
                  Step-by-Step Guide
                </span>
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-extrabold text-blue-300 border border-blue-400/30">
                  Google Map Style
                </span>
              </div>

              {/* Turn-by-turn navigation list */}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {stepByStepGuide.map((step, idx) => {
                  const isCurrent = isNavigating && navigatingStep === idx;
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl p-2.5 border transition cursor-pointer ${
                        isCurrent
                          ? 'border-yellow-400 bg-yellow-500/15 ring-2 ring-yellow-400/40'
                          : 'border-slate-700/60 bg-[#1a234f] hover:bg-[#212c63]'
                      }`}
                      onClick={() => setNavigatingStep(idx)}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-black text-white shadow">
                        {step.icon}
                      </span>
                      <div className="text-xs">
                        <p className="font-bold text-white leading-tight">{step.title}</p>
                        <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{step.instruction}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Navigation Simulator */}
              <div className="mt-3 flex items-center gap-2 pt-2 border-t border-slate-700/60">
                <button
                  type="button"
                  onClick={() => {
                    setIsNavigating(prev => !prev);
                    if (!isNavigating) setNavigatingStep(0);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-black text-white hover:bg-blue-500 transition shadow"
                >
                  {isNavigating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isNavigating ? 'Pause Walk' : 'Start Navigation'}
                </button>
                {isNavigating && (
                  <button
                    type="button"
                    onClick={() => setNavigatingStep(s => Math.min(s + 1, stepByStepGuide.length - 1))}
                    className="flex items-center justify-center rounded-xl border border-blue-400/40 bg-[#1c2452] px-3 py-2 text-xs font-bold text-blue-300 hover:bg-blue-500 hover:text-white transition"
                    title="Next Step"
                  >
                    Next &rarr;
                  </button>
                )}
              </div>
            </section>

            {/* Quick Search & Directory */}
            <section className="rounded-2xl border border-blue-500/30 bg-[#131b3e]/95 p-3.5 shadow-lg">
              <h2 className="mb-2 flex items-center justify-between text-xs font-extrabold text-white uppercase tracking-wider">
                <span className="flex items-center gap-1.5">
                  <Search className="h-3.5 w-3.5 text-blue-400" />
                  {activeFloor} Directory
                </span>
                <span className="rounded bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                  {filteredLocations.length} spots
                </span>
              </h2>

              <div className="mb-2 flex items-center rounded-lg border border-slate-700 bg-[#1a234f] px-2.5 py-1.5">
                <Search className="mr-2 h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 101, Lab, Entrance, HOD..."
                  className="w-full bg-transparent text-xs text-white placeholder-slate-400 outline-none"
                />
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {filteredLocations.map(loc => {
                  const isDest = loc.node_code === destinationId;
                  const isSelected = loc.node_code === selectedLocation?.node_code;

                  return (
                    <button
                      key={loc.node_code}
                      type="button"
                      onClick={() => handlePositionClick(loc)}
                      className={`w-full rounded-xl border p-2 text-left transition cursor-pointer ${
                        isDest || isSelected
                          ? 'border-yellow-400 bg-yellow-500/20 shadow-md'
                          : 'border-slate-800 bg-[#182046]/70 hover:bg-[#202959]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className={`text-xs font-bold leading-tight ${isSelected || isDest ? 'text-yellow-300' : 'text-white'}`}>
                          {loc.name}
                        </span>
                        <span className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-extrabold bg-slate-800 text-slate-300">
                          {loc.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>

          {/* Column 2: Exact CAD Blueprint SVG Interactive Map (Image 2 & 5) */}
          <div className="space-y-3">
            <div className={`relative rounded-2xl border border-blue-500/30 bg-[#0c1228] p-2 shadow-2xl ${
              isFullscreen ? 'fixed inset-3 z-50 bg-[#090d1f]' : ''
            }`}>
              {/* Map Viewport Controls */}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-white">
                    Blueprint: <span className="text-blue-400">{activeFloor}</span>
                  </span>
                  {selectedLocation && (
                    <span className="rounded-full bg-yellow-400/20 border border-yellow-400/50 px-2.5 py-0.5 text-[11px] font-bold text-yellow-300 animate-pulse">
                      📍 Clicked: {selectedLocation.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.min(z + 0.15, 2.2))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Zoom In"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(z => Math.max(z - 0.15, 0.7))}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Zoom Out"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title="Reset Map View"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(f => !f)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#1c2242] text-slate-200 hover:bg-slate-700"
                    title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
                  >
                    {isFullscreen ? <X className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Map SVG Container */}
              <div
                className={`relative overflow-hidden rounded-xl border border-blue-900/50 bg-[#0b112c] ${
                  isFullscreen ? 'h-[calc(100%-48px)]' : 'h-[620px] sm:h-[680px]'
                }`}
                onMouseDown={(e) => {
                  setIsPanning(true);
                  setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
                }}
                onMouseMove={(e) => {
                  if (isPanning) {
                    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
                  }
                }}
                onMouseUp={() => setIsPanning(false)}
                onMouseLeave={() => setIsPanning(false)}
                onWheel={(e) => {
                  if (e.deltaY < 0) setZoom(z => Math.min(z + 0.08, 2.2));
                  else setZoom(z => Math.max(z - 0.08, 0.7));
                }}
              >
                <svg
                  viewBox="0 0 740 960"
                  className="h-full w-full select-none cursor-grab active:cursor-grabbing"
                >
                  <defs>
                    {/* Glowing blue filter for Google Maps route */}
                    <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Yellow filter for destination glow */}
                    <filter id="yellowGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    {/* Architectural grid pattern */}
                    <pattern id="cadGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#141d40" strokeWidth="0.8" />
                    </pattern>
                  </defs>

                  <g transform={`translate(${pan.x + (740 * (1 - zoom)) / 2}, ${pan.y + (960 * (1 - zoom)) / 2}) scale(${zoom})`}>
                    {/* Canvas Background */}
                    <rect width="740" height="960" fill="#0b112c" />
                    <rect width="740" height="960" fill="url(#cadGrid)" />

                    {/* Outer Building Boundary (Double Royal Blue Outline matching Image 2 & 5) */}
                    <rect
                      x="20"
                      y="25"
                      width="690"
                      height="895"
                      fill="#0e1638"
                      stroke="#1d4ed8"
                      strokeWidth="3.5"
                    />
                    <rect
                      x="25"
                      y="30"
                      width="680"
                      height="885"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="1.2"
                    />

                    {/* ==================================================== */}
                    {/* CORRIDORS & PATHS (Dashed ----- ----- matching User Req) */}
                    {/* ==================================================== */}
                    <g className="corridors-lines" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="10 8" opacity="0.85">
                      {/* Top Corridor */}
                      <line x1="30" y1="158" x2="215" y2="158" />
                      <line x1="255" y1="158" x2="340" y2="158" />
                      <line x1="400" y1="158" x2="465" y2="158" />
                      <line x1="505" y1="158" x2="710" y2="158" />

                      {/* Vertical Hallway Spine West (between CAED/103/Labs and Ground/Kabaddi) */}
                      <line x1="115" y1="158" x2="115" y2="825" />

                      {/* Vertical Hallway Spine East (between Office/Seminar/Staff and Ground/Kabaddi) */}
                      <line x1="590" y1="158" x2="590" y2="825" />

                      {/* Center Vertical Hallway between Grounds */}
                      <line x1="370" y1="158" x2="370" y2="330" />

                      {/* Central Staircase Wrap-Around Box Corridors */}
                      <line x1="115" y1="330" x2="590" y2="330" />
                      <line x1="205" y1="330" x2="205" y2="430" />
                      <line x1="535" y1="330" x2="535" y2="430" />
                      <line x1="115" y1="430" x2="590" y2="430" />

                      {/* Middle Cross Corridor (Corridor 3 in Image 5) */}
                      <line x1="115" y1="560" x2="590" y2="560" />

                      {/* Corridor above Kabaddi Ground */}
                      <line x1="115" y1="580" x2="590" y2="580" />

                      {/* Bottom Entrance Corridor */}
                      <line x1="30" y1="825" x2="710" y2="825" />

                      {/* Outer Entrance Corridor */}
                      <line x1="30" y1="880" x2="710" y2="880" />
                    </g>

                    {/* Corridor Blueprint Labels */}
                    <g fill="#60a5fa" fontSize="11" fontWeight="800" letterSpacing="3" textAnchor="middle" opacity="0.75">
                      <text x="370" y="163">-- Corridor --</text>
                      <text x="370" y="885">-- Entrance --</text>
                    </g>

                    {/* ==================================================== */}
                    {/* ROOMS & ARCHITECTURAL BLOCKS (Exact CAD from Image 5) */}
                    {/* ==================================================== */}
                    <g className="rooms-layer">
                      {currentFloorNodes.map(room => {
                        const isDest = room.node_code === destinationId;
                        const isSrc = room.node_code === sourceId;
                        const isSelected = room.node_code === selectedLocation?.node_code;
                        const isHighlighted = isDest || isSelected;
                        const w = room.width || 80;
                        const h = room.height || 50;
                        const rx = room.x - w / 2;
                        const ry = room.y - h / 2;
                        const isGroundCourt = room.category === 'Courtyard' || room.category === 'Sports Ground';
                        const isStairs = room.isStaircase;

                        // Central Staircase gets special 4-flight CAD drawing matching Image 2
                        if (room.node_code.includes('CENTRAL_STAIRS')) {
                          return (
                            <g
                              key={room.node_code}
                              tabIndex="0"
                              role="button"
                              aria-label={`${room.name}. Click to view photo`}
                              onClick={() => handlePositionClick(room)}
                              className="cursor-pointer group"
                            >
                              {/* Central Staircase Outer Box */}
                              <rect
                                x={rx}
                                y={ry}
                                width={w}
                                height={h}
                                fill={isHighlighted ? '#713f12' : '#0c1432'}
                                stroke={isHighlighted ? '#facc15' : '#2563eb'}
                                strokeWidth={isHighlighted ? 3 : 2}
                                filter={isHighlighted ? 'url(#yellowGlow)' : undefined}
                              />

                              {/* 1. Top-Left Stair Flight (UP ↑) */}
                              <g>
                                <rect x={rx} y={ry} width="65" height="42" fill="#141c42" stroke="#2563eb" strokeWidth="1.8" />
                                {[6, 12, 18, 24, 30, 36].map(offset => (
                                  <line key={offset} x1={rx} y1={ry + offset} x2={rx + 65} y2={ry + offset} stroke="#60a5fa" strokeWidth="1" />
                                ))}
                                {/* UP Arrow ↑ */}
                                <path
                                  d={`M ${rx + 32.5} ${ry + 36} L ${rx + 32.5} ${ry + 8} M ${rx + 27} ${ry + 14} L ${rx + 32.5} ${ry + 8} L ${rx + 38} ${ry + 14}`}
                                  fill="none"
                                  stroke="#60a5fa"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                {/* Red Double Circle Indicator */}
                                <circle cx={rx + 12} cy={ry + 14} r="7.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.8" />
                                <circle cx={rx + 12} cy={ry + 14} r="3.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                              </g>

                              {/* 2. Top-Right Stair Flight (UP ↑) */}
                              <g>
                                <rect x={rx + w - 65} y={ry} width="65" height="42" fill="#141c42" stroke="#2563eb" strokeWidth="1.8" />
                                {[6, 12, 18, 24, 30, 36].map(offset => (
                                  <line key={offset} x1={rx + w - 65} y1={ry + offset} x2={rx + w} y2={ry + offset} stroke="#60a5fa" strokeWidth="1" />
                                ))}
                                {/* UP Arrow ↑ */}
                                <path
                                  d={`M ${rx + w - 32.5} ${ry + 36} L ${rx + w - 32.5} ${ry + 8} M ${rx + w - 38} ${ry + 14} L ${rx + w - 32.5} ${ry + 8} L ${rx + w - 27} ${ry + 14}`}
                                  fill="none"
                                  stroke="#60a5fa"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                {/* Red Double Circle Indicator */}
                                <circle cx={rx + w - 12} cy={ry + 14} r="7.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.8" />
                                <circle cx={rx + w - 12} cy={ry + 14} r="3.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                              </g>

                              {/* 3. Bottom-Left Stair Flight (DOWN ↓) */}
                              <g>
                                <rect x={rx} y={ry + h - 42} width="65" height="42" fill="#141c42" stroke="#2563eb" strokeWidth="1.8" />
                                {[6, 12, 18, 24, 30, 36].map(offset => (
                                  <line key={offset} x1={rx} y1={ry + h - 42 + offset} x2={rx + 65} y2={ry + h - 42 + offset} stroke="#60a5fa" strokeWidth="1" />
                                ))}
                                {/* DOWN Arrow ↓ */}
                                <path
                                  d={`M ${rx + 32.5} ${ry + h - 36} L ${rx + 32.5} ${ry + h - 8} M ${rx + 27} ${ry + h - 14} L ${rx + 32.5} ${ry + h - 8} L ${rx + 38} ${ry + h - 14}`}
                                  fill="none"
                                  stroke="#60a5fa"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                {/* Red Double Circle Indicator */}
                                <circle cx={rx + 12} cy={ry + h - 14} r="7.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.8" />
                                <circle cx={rx + 12} cy={ry + h - 14} r="3.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                              </g>

                              {/* 4. Bottom-Right Stair Flight (DOWN ↓) */}
                              <g>
                                <rect x={rx + w - 65} y={ry + h - 42} width="65" height="42" fill="#141c42" stroke="#2563eb" strokeWidth="1.8" />
                                {[6, 12, 18, 24, 30, 36].map(offset => (
                                  <line key={offset} x1={rx + w - 65} y1={ry + h - 42 + offset} x2={rx + w} y2={ry + h - 42 + offset} stroke="#60a5fa" strokeWidth="1" />
                                ))}
                                {/* DOWN Arrow ↓ */}
                                <path
                                  d={`M ${rx + w - 32.5} ${ry + h - 36} L ${rx + w - 32.5} ${ry + h - 8} M ${rx + w - 38} ${ry + h - 14} L ${rx + w - 32.5} ${ry + h - 8} L ${rx + w - 27} ${ry + h - 14}`}
                                  fill="none"
                                  stroke="#60a5fa"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                {/* Red Double Circle Indicator */}
                                <circle cx={rx + w - 12} cy={ry + h - 14} r="7.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="1.8" />
                                <circle cx={rx + w - 12} cy={ry + h - 14} r="3.8" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                              </g>

                              {/* Center-Top Vertical Hatching */}
                              <rect x={rx + 105} y={ry} width="50" height="24" fill="#11183c" stroke="#2563eb" strokeWidth="1.5" />
                              {[7, 14, 21, 28, 35, 42].map(xOff => (
                                <line key={xOff} x1={rx + 105 + xOff} y1={ry} x2={rx + 105 + xOff} y2={ry + 24} stroke="#60a5fa" strokeWidth="1" />
                              ))}

                              {/* Center-Bottom Vertical Hatching */}
                              <rect x={rx + 105} y={ry + h - 24} width="50" height="24" fill="#11183c" stroke="#2563eb" strokeWidth="1.5" />
                              {[7, 14, 21, 28, 35, 42].map(xOff => (
                                <line key={xOff} x1={rx + 105 + xOff} y1={ry + h - 24} x2={rx + 105 + xOff} y2={ry + h} stroke="#60a5fa" strokeWidth="1" />
                              ))}

                              {/* Central Horizontal Landing / Bridge */}
                              <rect x={rx} y={ry + 38} width={w} height="18" fill="#172252" stroke="#3b82f6" strokeWidth="1.5" />
                              <text x={room.x} y={room.y + 4} fill="#93c5fd" fontSize="9" fontWeight="800" textAnchor="middle">
                                CENTRAL STAIRCASE (4 FLIGHTS)
                              </text>
                            </g>
                          );
                        }

                        // Normal Room / Other Stairs Rendering
                        return (
                          <g
                            key={room.node_code}
                            tabIndex="0"
                            role="button"
                            aria-label={`${room.name}. Click to view photo`}
                            onClick={() => handlePositionClick(room)}
                            className="cursor-pointer group"
                          >
                            {/* Room Rectangle */}
                            <rect
                              x={rx}
                              y={ry}
                              width={w}
                              height={h}
                              fill={
                                isHighlighted
                                  ? '#713f12'
                                  : isSrc
                                  ? '#064e3b'
                                  : isGroundCourt
                                  ? '#0f1d38'
                                  : isStairs
                                  ? '#141c42'
                                  : '#11183c'
                              }
                              stroke={
                                isHighlighted
                                  ? '#facc15'
                                  : isSrc
                                  ? '#34d399'
                                  : isGroundCourt
                                  ? '#2563eb'
                                  : '#2563eb'
                              }
                              strokeWidth={isHighlighted ? 3 : isSrc ? 2.5 : 2}
                              filter={isHighlighted ? 'url(#yellowGlow)' : undefined}
                              opacity="0.95"
                            />

                            {/* Destination Glowing Halo */}
                            {isHighlighted && (
                              <rect
                                x={rx - 3}
                                y={ry - 3}
                                width={w + 6}
                                height={h + 6}
                                fill="none"
                                stroke="#facc15"
                                strokeWidth="2"
                                strokeDasharray="5 3"
                                className="animate-spin-slow"
                              />
                            )}

                            {/* Hatching for Normal Staircases */}
                            {isStairs && !room.node_code.includes('CENTRAL') && (
                              <g stroke="#60a5fa" strokeWidth="1" opacity="0.8">
                                {room.node_code.includes('ENTRANCE') ? (
                                  // Entrance Steps: Horizontal hatching + DOWN arrow
                                  <g>
                                    {[8, 16, 24, 32].map(off => (
                                      <line key={off} x1={rx + 4} y1={ry + off} x2={rx + w - 4} y2={ry + off} />
                                    ))}
                                    <path
                                      d={`M ${room.x} ${ry + 6} L ${room.x} ${ry + h - 8} M ${room.x - 5} ${ry + h - 14} L ${room.x} ${ry + h - 8} L ${room.x + 5} ${ry + h - 14}`}
                                      fill="none"
                                      stroke="#60a5fa"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </g>
                                ) : (
                                  // Corridor Steps: Vertical lines (||||||)
                                  <g>
                                    {[6, 12, 18, 24, 30].filter(off => off < w).map(off => (
                                      <line key={off} x1={rx + off} y1={ry + 2} x2={rx + off} y2={ry + h - 2} />
                                    ))}
                                  </g>
                                )}
                              </g>
                            )}

                            {/* Room Title Text matching Image 5 */}
                            <text
                              x={room.x}
                              y={isStairs ? room.y - 12 : (h > 60 ? room.y - 4 : room.y + 3)}
                              textAnchor="middle"
                              fill={isHighlighted ? '#fef08a' : '#ffffff'}
                              fontSize={w < 80 ? '9.5' : (w > 120 ? '12.5' : '10.5')}
                              fontWeight="800"
                              pointerEvents="none"
                            >
                              {room.name}
                            </text>

                            {/* Category or Second Label */}
                            {h > 60 && !isStairs && (
                              <text
                                x={room.x}
                                y={room.y + 12}
                                textAnchor="middle"
                                fill={isHighlighted ? '#fde047' : '#93c5fd'}
                                fontSize="8.5"
                                fontWeight="700"
                                pointerEvents="none"
                              >
                                {room.category}
                              </text>
                            )}

                            {/* Door swing arc for CAD realism */}
                            {room.door && (
                              <circle
                                cx={room.door.x}
                                cy={room.door.y}
                                r="2.5"
                                fill="#60a5fa"
                              />
                            )}

                            {/* ==================================================== */}
                            {/* MARKER ICONS: Red Double Circles on Steps, Icons on Rooms */}
                            {/* ==================================================== */}
                            <g transform={`translate(${rx + 12}, ${ry + 12})`}>
                              {isStairs ? (
                                <g>
                                  {/* Red double circle shape for steps (strits) */}
                                  <circle r="8.5" fill="rgba(239, 68, 68, 0.25)" stroke="#ef4444" strokeWidth="2" />
                                  <circle r="4.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.2" />
                                </g>
                              ) : (
                                <g>
                                  <circle
                                    r="7.5"
                                    fill={isHighlighted ? '#facc15' : isSrc ? '#34d399' : '#1e3a8a'}
                                    stroke={isHighlighted ? '#ca8a04' : '#60a5fa'}
                                    strokeWidth="1.4"
                                  />
                                  <text
                                    x="0"
                                    y="3.5"
                                    textAnchor="middle"
                                    fontSize="8"
                                    fill={isHighlighted ? '#000000' : '#ffffff'}
                                  >
                                    {getMarkerIcon(room)}
                                  </text>
                                </g>
                              )}
                            </g>
                          </g>
                        );
                      })}
                    </g>

                    {/* ==================================================== */}
                    {/* GOOGLE MAPS STYLE BLUE ROUTE PATH (Corridors ONLY!)  */}
                    {/* ==================================================== */}
                    {routePolylineString && (
                      <g className="google-maps-route" filter="url(#routeGlow)">
                        {/* Outer Glow Line */}
                        <polyline
                          points={routePolylineString}
                          fill="none"
                          stroke="#1d4ed8"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.9"
                        />
                        {/* Core Vibrant Blue Line */}
                        <polyline
                          points={routePolylineString}
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Animated Dash Highlight */}
                        <polyline
                          points={routePolylineString}
                          fill="none"
                          stroke="#93c5fd"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray="8 6"
                          className="animate-pulse"
                        />
                      </g>
                    )}

                    {/* Floating Google Maps Walking Duration Badge on Path */}
                    {destNode && destNode.floor === activeFloor && routePoints.length > 2 && (
                      <g transform={`translate(${routePoints[Math.floor(routePoints.length / 2)].x}, ${routePoints[Math.floor(routePoints.length / 2)].y - 14})`}>
                        <rect
                          x="-38"
                          y="-13"
                          width="76"
                          height="26"
                          rx="8"
                          fill="#1d4ed8"
                          stroke="#60a5fa"
                          strokeWidth="1.5"
                          className="shadow-xl"
                        />
                        <text
                          x="0"
                          y="4"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="900"
                        >
                          2 min walk 🚶
                        </text>
                      </g>
                    )}

                    {/* Origin Pin (Google Maps Blue Circle Marker) */}
                    {sourceNode && sourceNode.floor === activeFloor && (
                      <g transform={`translate(${sourceNode.x}, ${sourceNode.y})`}>
                        <circle r="18" fill="rgba(37, 99, 235, 0.3)" stroke="#3b82f6" strokeWidth="2" className="animate-ping" />
                        <circle r="8" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5" />
                        <circle r="3" fill="#ffffff" />
                      </g>
                    )}

                    {/* Destination Pin (Google Maps Red Teardrop Marker) */}
                    {destNode && destNode.floor === activeFloor && (
                      <g transform={`translate(${destNode.x}, ${destNode.y - 12})`}>
                        <path
                          d="M 0 0 C -8 -8, -10 -16, 0 -24 C 10 -16, 8 -8, 0 0 Z"
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth="2"
                          filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"
                        />
                        <circle cx="0" cy="-14" r="3.5" fill="#ffffff" />
                      </g>
                    )}
                  </g>
                </svg>

                {/* Floating Map Hint */}
                <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-2 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
                  <span>Pan &amp; Drag • Scroll to Zoom • Single Click ANY position to see its photo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Live Photo & Details Inspector */}
          <aside className="space-y-3">
            <section className="rounded-2xl border-2 border-yellow-400/60 bg-[#131b3e]/95 p-3.5 shadow-2xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-700/60 pb-2">
                <span className="flex items-center gap-1.5 text-xs font-black uppercase text-yellow-300 tracking-wider">
                  <Camera className="h-4 w-4 text-yellow-400" />
                  Clicked Position Photo
                </span>
                <span className="rounded-full bg-yellow-400/20 px-2 py-0.5 text-[10px] font-bold text-yellow-300">
                  Live View
                </span>
              </div>

              {selectedLocation ? (
                <div>
                  {/* Photo Display Container */}
                  <div
                    className="group relative h-48 w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950 cursor-pointer shadow-md"
                    onClick={() => setActivePhoto(selectedLocation)}
                  >
                    <img
                      src={selectedLocation.photo || '/static/images/placeholder_node.jpg'}
                      alt={selectedLocation.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = '/static/images/placeholder_node.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhoto(selectedLocation);
                      }}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-black/60 text-white hover:bg-black"
                      title="Open Large Photo"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] font-bold text-white">
                      <span className="truncate">{selectedLocation.name}</span>
                      <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[9px]">Verified</span>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black text-white">{selectedLocation.name}</h3>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-extrabold text-slate-300">
                        {selectedLocation.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {selectedLocation.description || 'College campus indoor location matching blueprint architecture.'}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400">
                      <MapPin className="h-3 w-3 text-blue-400" />
                      <span>{selectedLocation.floor} • {selectedLocation.corridor || 'Main Wing'}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 flex flex-col gap-2 pt-2 border-t border-slate-700/60">
                    <button
                      type="button"
                      onClick={() => setDestinationId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-yellow-400 py-2 text-xs font-black text-slate-950 hover:bg-yellow-300 transition cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Set as Destination
                    </button>
                    <button
                      type="button"
                      onClick={() => setSourceId(selectedLocation.node_code)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-blue-400/40 bg-[#1b2247] py-2 text-xs font-bold text-blue-300 hover:bg-blue-600/20 transition cursor-pointer"
                    >
                      <Footprints className="h-3.5 w-3.5" />
                      Set as Starting Point
                    </button>
                    {isMainAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingNode(selectedLocation)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Admin: Edit Photo / Info
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  Click on any room or position on the blueprint map to view its photo.
                </div>
              )}
            </section>
          </aside>
        </div>

        {/* Modal: Large Photo Preview Modal */}
        {activePhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setActivePhoto(null)}
          >
            <div
              className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border-2 border-blue-500/50 bg-[#0f142e] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={activePhoto.photo || '/static/images/placeholder_node.jpg'}
                alt={activePhoto.name}
                className="max-h-[75vh] w-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = '/static/images/placeholder_node.jpg';
                }}
              />
              <div className="p-4 bg-[#121838]">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-white">{activePhoto.name}</h3>
                    <p className="text-xs text-slate-300">{activePhoto.description}</p>
                  </div>
                  <span className="rounded-lg bg-blue-500/20 border border-blue-400/30 px-2.5 py-1 text-xs font-bold text-blue-300">
                    {activePhoto.floor}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Main Admin Node Editor Modal */}
        {editingNode && isMainAdmin && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setEditingNode(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-amber-400/50 bg-[#161c3d] p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
                <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2">
                  <Edit3 className="h-4 w-4" />
                  Edit Blueprint Location: {editingNode.name}
                </h3>
                <button onClick={() => setEditingNode(null)} className="text-slate-400 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Location Name</label>
                  <input
                    type="text"
                    value={editingNode.name}
                    onChange={(e) => setEditingNode({ ...editingNode, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    value={editingNode.category}
                    onChange={(e) => setEditingNode({ ...editingNode, category: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Description</label>
                  <textarea
                    rows="2"
                    value={editingNode.description || ''}
                    onChange={(e) => setEditingNode({ ...editingNode, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Photo URL / File Path</label>
                  <input
                    type="text"
                    value={editingNode.photo || ''}
                    onChange={(e) => setEditingNode({ ...editingNode, photo: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-[#212850] px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNode(null)}
                    className="rounded-xl border border-slate-700 px-4 py-2 font-bold text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNodes(prev => prev.map(n => n.node_code === editingNode.node_code ? editingNode : n));
                      setSelectedLocation(editingNode);
                      setEditingNode(null);
                      setAdminStatusMessage(`Updated ${editingNode.name} successfully!`);
                      setTimeout(() => setAdminStatusMessage(''), 4000);
                    }}
                    className="rounded-xl bg-amber-400 px-5 py-2 font-black text-slate-950 hover:bg-amber-300"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
