import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sun,
  Moon,
  RotateCcw,
  FileText,
  Download,
  Eye,
  EyeOff,
  Home,
  User,
  Cpu,
  Trophy,
  BookOpen,
  Briefcase,
  Mail,
  Footprints,
  Orbit,
} from 'lucide-react';
import { StudioRoom3D, CameraMode } from './components/StudioRoom3D';
import { SectionDrawer } from './components/SectionDrawer';
import { WebsitePortfolioView } from './components/WebsitePortfolioView';
import { SmartImage } from './components/SmartImage';
import { PROFILE, STATIONS, STATION_ORDER, StationId } from './data/portfolioData';

const DOCK_ICONS: Record<StationId, React.ReactNode> = {
  overview: <Home className="h-3.5 w-3.5" />,
  computer: <FileText className="h-3.5 w-3.5" />,
  about: <User className="h-3.5 w-3.5" />,
  projects: <Cpu className="h-3.5 w-3.5" />,
  competitions: <Trophy className="h-3.5 w-3.5" />,
  publications: <BookOpen className="h-3.5 w-3.5" />,
  experience: <Briefcase className="h-3.5 w-3.5" />,
  contact: <Mail className="h-3.5 w-3.5" />,
};

export default function App() {
  const [activeStation, setActiveStation] = useState<StationId>('overview');
  const [monitorOverlayVisible, setMonitorOverlayVisible] = useState<boolean>(false);
  const [selectedAwardId, setSelectedAwardId] = useState<string | null>(null);
  // Default to Architectural Daylight (authentic, warm, zero AI neon cliché)
  const [isNight, setIsNight] = useState<boolean>(false);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('fpv');
  const zoomTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (zoomTimerRef.current) window.clearTimeout(zoomTimerRef.current);
    };
  }, []);

  const hudGlass = isNight
    ? 'bg-zinc-950/80 text-zinc-100 border-zinc-800/90'
    : 'bg-[#faf9f6]/88 text-stone-900 border-stone-200/90';

  const openMonitorWebsite = () => {
    if (zoomTimerRef.current) window.clearTimeout(zoomTimerRef.current);
    setSelectedAwardId(null);
    setActiveStation('computer');
    // Let the 3D camera glide smoothly right up to the monitor before revealing the interactive screen
    zoomTimerRef.current = window.setTimeout(() => {
      setMonitorOverlayVisible(true);
    }, 520);
  };

  const closeMonitorWebsite = () => {
    if (zoomTimerRef.current) window.clearTimeout(zoomTimerRef.current);
    setMonitorOverlayVisible(false);
    // Let screen fade smoothly back to the 3D monitor texture, then pull camera back into the studio
    zoomTimerRef.current = window.setTimeout(() => {
      setActiveStation('overview');
    }, 150);
  };

  const handleSelectStation = (station: StationId) => {
    if (zoomTimerRef.current) window.clearTimeout(zoomTimerRef.current);
    setMonitorOverlayVisible(false);
    if (station !== 'competitions') setSelectedAwardId(null);
    setActiveStation(station);
  };

  const isInComputer = activeStation === 'computer';

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden transition-colors duration-500 ${
        isNight ? 'bg-[#111216] text-zinc-100' : 'bg-[#e5e0d8] text-stone-900'
      }`}
    >
      {/* Fullscreen Interactive 3D Architectural Studio */}
      <div className="absolute inset-0">
        <StudioRoom3D
          activeStation={activeStation}
          onSelectStation={handleSelectStation}
          onSelectAward={(id) => setSelectedAwardId(id)}
          onOpenWebsite={openMonitorWebsite}
          isNight={isNight}
          showHotspots={showHotspots}
          cameraMode={cameraMode}
        />
      </div>

      {/* Minimal Editorial Top Bar (hidden while zoomed into the monitor) */}
      {!isInComputer && (
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          onClick={() => handleSelectStation('overview')}
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-3 py-2 shadow-sm backdrop-blur-xl transition hover:opacity-95 ${hudGlass}`}
        >
          <SmartImage
            src={PROFILE.avatar}
            alt={PROFILE.fullName}
            className="h-8 w-8 rounded-xl object-cover border border-black/10 dark:border-white/15"
            fallback={
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 font-display text-xs font-bold text-white">
                RK
              </div>
            }
          />
          <div className="text-left">
            <div className="font-display text-xs sm:text-sm font-bold leading-tight tracking-tight">
              {PROFILE.fullName}
            </div>
            <div className="text-[10px] sm:text-[11px] opacity-65">
              Mechatronics & AI · UPI · GPA {PROFILE.gpa}
            </div>
          </div>
        </button>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            onClick={() => setCameraMode((m) => (m === 'fpv' ? 'orbit' : 'fpv'))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl transition ${hudGlass}`}
            title="Switch Camera Mode (First-Person Walk / Free Orbit)"
          >
            {cameraMode === 'fpv' ? (
              <>
                <Footprints className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Walk POV</span>
              </>
            ) : (
              <>
                <Orbit className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Orbit</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowHotspots((v) => !v)}
            className={`hidden md:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl transition ${hudGlass}`}
            title="Toggle 3D Labels"
          >
            {showHotspots ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 opacity-50" />}
            <span>Labels</span>
          </button>

          <button
            onClick={() => setIsNight((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl transition ${hudGlass}`}
            title="Switch Daylight / Evening Lamp Lighting"
          >
            {isNight ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Daylight</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Evening</span>
              </>
            )}
          </button>

          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-sm backdrop-blur-xl transition hover:opacity-90 ${hudGlass}`}
            title="Buka / Download CV Resmi (PDF)"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">CV PDF</span>
          </a>

          <button
            onClick={openMonitorWebsite}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition ${
              isNight
                ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                : 'bg-stone-900 text-white hover:bg-stone-800'
            }`}
            title="Zoom Into Monitor · Website / CV Portfolio Mode"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Website Mode</span>
          </button>

          {activeStation !== 'overview' && (
            <button
              onClick={() => handleSelectStation('overview')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition ${
                isNight
                  ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
              title="Reset View"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </header>
      )}

      {/* Editorial Floating Intro Card (visible in Studio Overview) */}
      <AnimatePresence>
        {activeStation === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            className={`pointer-events-auto fixed left-4 bottom-24 z-20 hidden max-w-[340px] rounded-2xl border p-5 shadow-xl backdrop-blur-xl md:block sm:left-6 ${hudGlass}`}
          >
            <div className="font-mono text-[10px] uppercase tracking-widest opacity-60">
              Mechatronics & AI Studio
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight mt-1.5 leading-tight">
              Reifana Al Kindi
            </h1>
            <p className="mt-2 text-xs leading-relaxed opacity-75">
              Undergraduate Mechatronics & AI engineer building TinyML wheelchairs, vision-guided
              robots, and IoT systems. Click the PC for Website CV, right workbench for Projects,
              portrait for About, or the hologram for Contact.
            </p>

            <div className="mt-4 grid grid-cols-4 gap-1.5">
              {PROFILE.highlights.map((h) => (
                <div
                  key={h.label}
                  className={`rounded-xl border px-1.5 py-2 text-center ${
                    isNight
                      ? 'bg-zinc-900/90 border-zinc-800'
                      : 'bg-white/90 border-stone-200/80'
                  }`}
                >
                  <div className="font-display text-xs font-bold">{h.value}</div>
                  <div className="text-[10px] opacity-60">{h.label}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={() => handleSelectStation('projects')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  isNight
                    ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                    : 'bg-stone-900 text-white hover:bg-stone-800'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                Projects Bench
              </button>
              <button
                onClick={openMonitorWebsite}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                  isNight
                    ? 'border-zinc-700 hover:bg-zinc-800'
                    : 'border-stone-300 hover:bg-stone-200/60'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Website CV
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal First-Person Reticle Dot */}
      {activeStation === 'overview' && cameraMode === 'fpv' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="h-1.5 w-1.5 rounded-full bg-stone-900/55 ring-2 ring-white/75" />
        </div>
      )}

      {/* Compact Controls Hint */}
      {activeStation === 'overview' && (
        <div
          className={`pointer-events-none fixed right-6 bottom-24 z-10 hidden lg:flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium backdrop-blur-md shadow-sm ${hudGlass}`}
        >
          {cameraMode === 'fpv' ? (
            <>
              <span className="rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                WASD
              </span>
              <span>Walk</span>
              <span className="opacity-35">·</span>
              <span>Drag to Look</span>
              <span className="opacity-35">·</span>
              <span>Scroll to Zoom</span>
            </>
          ) : (
            <span>Drag to Orbit · Scroll to Zoom · Click any 3D object</span>
          )}
        </div>
      )}

      {/* Editorial Side Drawer */}
      <SectionDrawer
        activeStation={activeStation}
        selectedAwardId={selectedAwardId}
        onSelectStation={handleSelectStation}
        isNight={isNight}
      />

      {/* Minimal Floating Bottom Dock (hidden while reading inside monitor) */}
      {!isInComputer && (
      <nav className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3">
        <div
          className={`pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-2xl border p-1.5 shadow-lg backdrop-blur-xl ${hudGlass}`}
        >
          {STATION_ORDER.map((id) => {
            const cfg = STATIONS[id];
            const active = activeStation === id;
            return (
              <button
                key={id}
                onClick={() => handleSelectStation(id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition whitespace-nowrap ${
                  active
                    ? isNight
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'bg-stone-900 text-white font-semibold'
                    : isNight
                      ? 'text-zinc-300 hover:bg-zinc-800'
                      : 'text-stone-700 hover:bg-stone-200/70'
                }`}
              >
                {DOCK_ICONS[id]}
                <span>{cfg.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
      )}

      {/* Smooth Monitor-Framed Interactive Website Overlay */}
      <AnimatePresence>
        {monitorOverlayVisible && (
          <WebsitePortfolioView
            isNight={isNight}
            onToggleNight={() => setIsNight((v) => !v)}
            onSwitchTo3D={closeMonitorWebsite}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
