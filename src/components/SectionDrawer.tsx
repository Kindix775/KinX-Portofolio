import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Trophy,
  BookOpen,
  Briefcase,
  Mail,
  User,
  ExternalLink,
  Copy,
  Check,
  MapPin,
  GraduationCap,
  Mic,
  Send,
  Phone,
  Award,
  FileCheck2,
  Upload,
  Download,
} from 'lucide-react';
import {
  STATIONS,
  STATION_ORDER,
  StationId,
  PROFILE,
  SKILL_GROUPS,
  COURSEWORK,
  SOFT_SKILLS,
  LANGUAGES,
  PROJECTS,
  ProjectCategory,
  COMPETITIONS,
  CompetitionItem,
  PUBLICATION,
  SPEAKING_EVENTS,
  PROFESSIONAL_EXPERIENCE,
  LEADERSHIP_EXPERIENCE,
  COMMITTEE_EXPERIENCE,
} from '../data/portfolioData';
import { SmartImage } from './SmartImage';

interface SectionDrawerProps {
  activeStation: StationId;
  selectedAwardId?: string | null;
  onSelectStation: (station: StationId) => void;
  isNight: boolean;
}

const CATEGORIES: ProjectCategory[] = [
  'All',
  'IoT & Embedded',
  'AI & Research',
  'Mechanical & 3D',
  'Software & UI/UX',
  'Media & Content',
];

type AwardFilter = 'All' | 'Top Honors' | 'International' | 'National';

// Individual Award Card with Evidence Photos + Certificate / Piagam Showcase
const AwardEvidenceCard: React.FC<{
  comp: CompetitionItem;
  isHighlighted: boolean;
  isNight: boolean;
  cardBg: string;
  mutedText: string;
}> = ({ comp, isHighlighted, isNight, cardBg, mutedText }) => {
  const [localCertUrl, setLocalCertUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalCertUrl(url);
  };

  const tierPill =
    comp.tier === 'gold'
      ? isNight
        ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
        : 'bg-amber-50 text-amber-800 border-amber-200'
      : comp.tier === 'silver'
        ? isNight
          ? 'bg-zinc-700/60 text-zinc-200 border-zinc-600'
          : 'bg-stone-100 text-stone-700 border-stone-200'
        : isNight
          ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
          : 'bg-blue-50 text-blue-800 border-blue-200';

  return (
    <div
      id={`award-card-${comp.id}`}
      className={`rounded-2xl border p-4 transition-all ${cardBg} ${
        isHighlighted
          ? isNight
            ? 'ring-2 ring-amber-400/80 border-amber-400/50'
            : 'ring-2 ring-amber-600/70 border-amber-500/50'
          : ''
      }`}
    >
      {/* Top Meta Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierPill}`}
            >
              <Trophy className="h-3 w-3" />
              {comp.award}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-stone-200/70 text-stone-600'
              }`}
            >
              {comp.level}
            </span>
          </div>
          <h3 className="font-display text-sm font-bold leading-snug">{comp.title}</h3>
          <p className={`text-[11px] ${mutedText}`}>{comp.organizer}</p>
        </div>
        <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 shrink-0">
          {comp.year}
        </span>
      </div>

      {/* Project & Highlights */}
      <div className="mt-2 text-xs font-medium">{comp.project}</div>
      <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>{comp.description}</p>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {comp.highlights.map((h) => (
          <span
            key={h}
            className={`rounded-md px-2 py-0.5 font-mono text-[10px] ${
              isNight
                ? 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                : 'bg-white text-stone-600 border border-stone-200'
            }`}
          >
            {h}
          </span>
        ))}
      </div>

      {/* Real Competition Evidence Photos (Artwork + Stage/Trophy Proof) */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <SmartImage
          src={comp.image}
          alt={`${comp.title} Entry Visual`}
          enableZoom
          className="h-32 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
        />
        {comp.proofImage && (
          <SmartImage
            src={comp.proofImage}
            alt={`${comp.title} Real Proof Photo`}
            enableZoom
            className="h-32 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
          />
        )}
      </div>

      {/* Certificate / Piagam Showcase Block */}
      <div
        className={`mt-3 rounded-xl border p-3 ${
          isNight ? 'bg-zinc-900/80 border-zinc-800' : 'bg-stone-50 border-stone-200/90'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            <FileCheck2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>Piagam / Sertifikat Penghargaan</span>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium transition ${
              isNight
                ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
            }`}
            title="Preview scan piagam dari komputer Anda"
          >
            <Upload className="h-3 w-3" />
            Preview Piagam
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLocalFile}
            className="hidden"
          />
        </div>

        {localCertUrl ? (
          <SmartImage
            src={localCertUrl}
            alt={`Piagam ${comp.title}`}
            enableZoom
            className="h-44 w-full rounded-lg object-contain bg-black/5 border border-black/10"
          />
        ) : (
          <SmartImage
            src={comp.certificateImage}
            alt={`Piagam ${comp.title}`}
            enableZoom
            className="h-44 w-full rounded-lg object-cover border border-black/10"
            fallback={
              <div
                className={`relative rounded-lg border border-dashed p-3.5 text-center ${
                  isNight
                    ? 'border-amber-500/30 bg-amber-950/15'
                    : 'border-amber-700/30 bg-[#fcfaf5]'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  <Award className="h-3.5 w-3.5" />
                  Official Award Record · {comp.year}
                </div>
                <div className="mt-1 font-display text-xs font-bold">{comp.award}</div>
                <div className={`text-[11px] ${mutedText}`}>
                  {comp.title} — {comp.organizer}
                </div>
                <div className={`mt-2 text-[10px] font-mono opacity-75 ${mutedText}`}>
                  Simpan scan piagam di: <span className="underline">{comp.certificateFileHint}</span>
                </div>
              </div>
            }
          />
        )}
      </div>
    </div>
  );
};

export const SectionDrawer: React.FC<SectionDrawerProps> = ({
  activeStation,
  selectedAwardId,
  onSelectStation,
  isNight,
}) => {
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('All');
  const [awardFilter, setAwardFilter] = useState<AwardFilter>('All');
  const [expTab, setExpTab] = useState<'professional' | 'leadership' | 'committee'>('professional');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [msgName, setMsgName] = useState('');
  const [msgText, setMsgText] = useState('');

  // Auto-scroll to clicked 3D certificate frame inside drawer
  useEffect(() => {
    if (activeStation === 'competitions' && selectedAwardId) {
      setAwardFilter('All');
      setTimeout(() => {
        const el = document.getElementById(`award-card-${selectedAwardId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 180);
    }
  }, [activeStation, selectedAwardId]);

  const isOpen = activeStation !== 'overview' && activeStation !== 'computer';
  const cfg = STATIONS[activeStation];

  const interactiveOrder: StationId[] = STATION_ORDER.filter(
    (id) => id !== 'overview' && id !== 'computer'
  );
  const currentIdx = interactiveOrder.indexOf(activeStation);

  const goPrev = () => {
    const prevIdx = (currentIdx - 1 + interactiveOrder.length) % interactiveOrder.length;
    onSelectStation(interactiveOrder[prevIdx]);
  };

  const goNext = () => {
    const nextIdx = (currentIdx + 1) % interactiveOrder.length;
    onSelectStation(interactiveOrder[nextIdx]);
  };

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const filteredProjects =
    projectFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => (p.categories ?? [p.category]).includes(projectFilter));

  const filteredAwards = COMPETITIONS.filter((c) => {
    if (awardFilter === 'All') return true;
    if (awardFilter === 'Top Honors') return c.tier === 'gold';
    if (awardFilter === 'International') return c.level === 'International';
    return c.level === 'National';
  });

  // Calm Editorial Palette (Warm Alabaster in Day, Matte Charcoal in Evening)
  const panelBg = isNight
    ? 'bg-zinc-950/92 text-zinc-100 border-zinc-800'
    : 'bg-[#faf9f6]/94 text-stone-900 border-stone-200/90';

  const cardBg = isNight
    ? 'bg-zinc-900/75 border-zinc-800'
    : 'bg-white border-stone-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.03)]';

  const mutedText = isNight ? 'text-zinc-400' : 'text-stone-600';

  const stationIcon = () => {
    const cls = 'h-4 w-4';
    switch (activeStation) {
      case 'about':
        return <User className={cls} />;
      case 'projects':
        return <Cpu className={cls} />;
      case 'competitions':
        return <Trophy className={cls} />;
      case 'publications':
        return <BookOpen className={cls} />;
      case 'experience':
        return <Briefcase className={cls} />;
      case 'contact':
        return <Mail className={cls} />;
      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key="section-drawer"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 32, stiffness: 280 }}
          className={`fixed right-3 top-16 bottom-20 z-30 flex w-[calc(100vw-1.5rem)] max-w-[560px] flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl ${panelBg}`}
        >
          {/* Editorial Header */}
          <div
            className={`flex items-center justify-between border-b px-5 py-4 ${
              isNight ? 'border-zinc-800/90' : 'border-stone-200/90'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                  isNight
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-200'
                    : 'bg-stone-100 border-stone-200 text-stone-800'
                }`}
              >
                {stationIcon()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-base font-bold tracking-tight">{cfg.label}</h2>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                      isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-stone-200/75 text-stone-700'
                    }`}
                  >
                    {cfg.objectName}
                  </span>
                </div>
                <p className={`text-xs ${mutedText}`}>{cfg.subtitle}</p>
              </div>
            </div>
            <button
              onClick={() => onSelectStation('overview')}
              className={`rounded-lg p-1.5 transition ${
                isNight ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-stone-200/70 text-stone-500'
              }`}
              title="Back to Studio"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* ABOUT & SKILLS */}
            {activeStation === 'about' && (
              <>
                <div className={`rounded-2xl border p-4 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row items-start gap-4">
                    <SmartImage
                      src={PROFILE.avatar}
                      alt={PROFILE.fullName}
                      enableZoom
                      className="h-32 w-28 sm:h-36 sm:w-28 shrink-0 rounded-2xl object-cover object-top border border-black/10 dark:border-white/15 shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}>
                            Mechatronics & AI
                          </p>
                          <h3 className="font-display text-lg font-bold leading-tight mt-0.5">
                            {PROFILE.fullName}
                          </h3>
                          <p className={`text-xs mt-1 flex items-center gap-1 ${mutedText}`}>
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            {PROFILE.location}
                          </p>
                        </div>
                        <div
                          className={`rounded-xl border px-2.5 py-1 text-right shrink-0 ${
                            isNight ? 'bg-zinc-950 border-zinc-800' : 'bg-stone-50 border-stone-200'
                          }`}
                        >
                          <div className={`font-mono text-[9px] uppercase ${mutedText}`}>GPA</div>
                          <div className="font-display text-xs font-bold">{PROFILE.gpa}</div>
                        </div>
                      </div>
                      <p className={`mt-2.5 text-xs leading-relaxed ${mutedText}`}>
                        {PROFILE.summary}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`mt-3.5 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                      isNight ? 'bg-zinc-950 text-zinc-300' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    <GraduationCap className="h-4 w-4 shrink-0" />
                    <span>
                      {PROFILE.degree} · {PROFILE.university} ({PROFILE.period})
                    </span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <a
                      href={PROFILE.cvUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        isNight
                          ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                          : 'bg-stone-900 text-white hover:bg-stone-800'
                      }`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View Official CV (PDF)
                    </a>
                    <a
                      href={PROFILE.cvUrl}
                      download="CV-Reifana-Muhamad-Al-Kindi.pdf"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        isNight
                          ? 'border-zinc-700 hover:bg-zinc-800'
                          : 'border-stone-200 hover:bg-stone-100'
                      }`}
                      title="Download PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                {/* Technical Skills */}
                <div className="space-y-2.5">
                  <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>
                    Technical Stack
                  </h4>
                  {SKILL_GROUPS.map((grp) => (
                    <div key={grp.title} className={`rounded-2xl border p-3.5 ${cardBg}`}>
                      <div className="text-xs font-semibold mb-2">{grp.title}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {grp.items.map((skill) => (
                          <span
                            key={skill}
                            className={`rounded-md px-2.5 py-1 text-xs ${
                              isNight
                                ? 'bg-zinc-950 text-zinc-200 border border-zinc-800'
                                : 'bg-stone-50 text-stone-700 border border-stone-200'
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coursework */}
                <div className="space-y-2.5">
                  <h4 className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>
                    Relevant Coursework
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {COURSEWORK.map((cw) => (
                      <div key={cw.area} className={`rounded-xl border p-3.5 ${cardBg}`}>
                        <div className="text-xs font-semibold mb-1">{cw.area}</div>
                        <p className={`text-xs leading-relaxed ${mutedText}`}>{cw.courses.join(' · ')}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Soft Skills & Languages */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className={`rounded-xl border p-3.5 ${cardBg}`}>
                    <div className="text-xs font-semibold mb-2">Soft Skills</div>
                    <div className="flex flex-wrap gap-1.5">
                      {SOFT_SKILLS.map((s) => (
                        <span
                          key={s}
                          className={`rounded-md px-2 py-0.5 text-[11px] ${
                            isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className={`rounded-xl border p-3.5 ${cardBg}`}>
                    <div className="text-xs font-semibold mb-2">Languages</div>
                    <div className="space-y-2.5">
                      {LANGUAGES.map((lang) => (
                        <div key={lang.name}>
                          <div className="flex justify-between text-xs">
                            <span className="font-medium">{lang.name}</span>
                            <span className={mutedText}>{lang.level}</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-stone-400/20 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${isNight ? 'bg-zinc-200' : 'bg-stone-800'}`}
                              style={{ width: `${lang.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* PROJECTS */}
            {activeStation === 'projects' && (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = projectFilter === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setProjectFilter(cat)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? isNight
                              ? 'bg-zinc-100 text-zinc-950'
                              : 'bg-stone-900 text-white'
                            : isNight
                              ? 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800'
                              : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  {filteredProjects.map((project) => (
                    <div key={project.id} className={`rounded-2xl border p-4 transition ${cardBg}`}>
                      <SmartImage
                        src={project.image || `/images/projects/${project.id}.jpg`}
                        alt={project.title}
                        enableZoom
                        className="mb-3 h-44 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                      />
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        {(project.categories ?? [project.category]).map((catLabel) => (
                          <span
                            key={catLabel}
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-medium ${
                              isNight ? 'bg-zinc-800 text-zinc-300' : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {catLabel}
                          </span>
                        ))}
                        {project.badge && (
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              isNight
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                            }`}
                          >
                            {project.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm font-bold leading-snug">
                        {project.title}
                      </h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        {project.role} · <span className="font-mono">{project.year}</span>
                      </p>

                      <ul className={`mt-2.5 space-y-1.5 text-xs leading-relaxed ${mutedText}`}>
                        {project.bullets.map((b, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] ${
                              isNight
                                ? 'bg-zinc-950 text-zinc-300 border border-zinc-800'
                                : 'bg-stone-50 text-stone-600 border border-stone-200'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* AWARDS & CERTIFICATES */}
            {activeStation === 'competitions' && (
              <>
                {/* Summary Strip */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { k: 'Total Honors', v: '8 Awards' },
                    { k: 'Top Podium', v: 'Top 2 & Gold' },
                    { k: 'Scope', v: 'Nat. & Intl.' },
                  ].map((s) => (
                    <div key={s.k} className={`rounded-xl border p-2.5 text-center ${cardBg}`}>
                      <div className="font-display text-sm font-bold">{s.v}</div>
                      <div className={`font-mono text-[10px] ${mutedText}`}>{s.k}</div>
                    </div>
                  ))}
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Top Honors', 'International', 'National'] as AwardFilter[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setAwardFilter(f)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                        awardFilter === f
                          ? isNight
                            ? 'bg-zinc-100 text-zinc-950'
                            : 'bg-stone-900 text-white'
                          : isNight
                            ? 'bg-zinc-900 text-zinc-300 border border-zinc-800 hover:bg-zinc-800'
                            : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="space-y-3.5">
                  {filteredAwards.map((comp) => (
                    <AwardEvidenceCard
                      key={comp.id}
                      comp={comp}
                      isHighlighted={selectedAwardId === comp.id}
                      isNight={isNight}
                      cardBg={cardBg}
                      mutedText={mutedText}
                    />
                  ))}
                </div>
              </>
            )}

            {/* PUBLICATIONS & SPEAKING */}
            {activeStation === 'publications' && (
              <>
                <div className={`rounded-2xl border p-4 ${cardBg}`}>
                  <div className={`font-mono text-[11px] uppercase tracking-wider ${mutedText}`}>
                    Published International Conference Paper · {PUBLICATION.year}
                  </div>
                  <h3 className="font-display text-base font-bold mt-1.5 leading-snug">
                    {PUBLICATION.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold">{PUBLICATION.role}</p>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>{PUBLICATION.venue}</p>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>{PUBLICATION.collaborators}</p>
                  <p className={`mt-3 text-xs leading-relaxed ${mutedText}`}>{PUBLICATION.summary}</p>

                  {/* Real Publication Proof Gallery (Poster, Presentation Photo, Paper Page) */}
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <SmartImage
                      src={PUBLICATION.posterImage}
                      alt="ICSMech 2026 Slide"
                      enableZoom
                      className="h-28 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                    />
                    <SmartImage
                      src={PUBLICATION.photoImage}
                      alt="ICSMech 2026 Presentation Photo"
                      enableZoom
                      className="h-28 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                    />
                    <SmartImage
                      src={PUBLICATION.paperImage}
                      alt="Published Paper Manuscript"
                      enableZoom
                      className="h-28 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                    />
                  </div>

                  {/* Clean F1 Score Benchmark */}
                  <div
                    className={`mt-4 space-y-2.5 rounded-xl border p-3.5 ${
                      isNight ? 'bg-zinc-950 border-zinc-800' : 'bg-stone-50 border-stone-200'
                    }`}
                  >
                    <div className="text-xs font-semibold">Object Detection F1-Score Benchmark</div>
                    {PUBLICATION.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className={m.highlight ? 'font-semibold' : mutedText}>{m.label}</span>
                          <span className="font-mono font-semibold">{m.score.toFixed(4)}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-stone-400/20 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${m.score * 100}%` }}
                            transition={{ duration: 0.7, ease: 'easeOut' }}
                            className={`h-full rounded-full ${
                              m.highlight
                                ? isNight
                                  ? 'bg-zinc-100'
                                  : 'bg-stone-900'
                                : 'bg-stone-400/60'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                    <p className={`text-[11px] pt-1 ${mutedText}`}>{PUBLICATION.thresholdNote}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4
                    className={`font-mono text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5 ${mutedText}`}
                  >
                    <Mic className="h-3.5 w-3.5" /> Public Speaking & MC Experience
                  </h4>
                  <div className="space-y-2">
                    {SPEAKING_EVENTS.map((ev, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${cardBg}`}
                      >
                        <div>
                          <div className="text-xs font-semibold">{ev.event}</div>
                          <div className={`text-[11px] ${mutedText}`}>{ev.role}</div>
                        </div>
                        <span className={`font-mono text-[11px] shrink-0 ${mutedText}`}>
                          {ev.year}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* EXPERIENCE & LEADERSHIP */}
            {activeStation === 'experience' && (
              <>
                <div
                  className={`grid grid-cols-3 gap-1 rounded-xl p-1 ${
                    isNight ? 'bg-zinc-900 border border-zinc-800' : 'bg-stone-200/70'
                  }`}
                >
                  {(
                    [
                      ['professional', 'Professional'],
                      ['leadership', 'Leadership'],
                      ['committee', 'Committees'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setExpTab(key)}
                      className={`rounded-lg py-1.5 text-xs font-medium transition ${
                        expTab === key
                          ? isNight
                            ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                            : 'bg-white text-stone-900 shadow-sm'
                          : mutedText
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {expTab === 'professional' && (
                  <div className="space-y-3">
                    {PROFESSIONAL_EXPERIENCE.map((item, i) => (
                      <div key={i} className={`rounded-2xl border p-4 ${cardBg}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-sm font-bold">{item.org}</h3>
                            <p className="text-xs font-medium mt-0.5">{item.role}</p>
                          </div>
                          <span className={`font-mono text-[11px] shrink-0 ${mutedText}`}>
                            {item.period}
                          </span>
                        </div>
                        <ul className={`mt-2.5 space-y-1.5 text-xs leading-relaxed ${mutedText}`}>
                          {item.bullets.map((b, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {expTab === 'leadership' && (
                  <div className="space-y-3">
                    {LEADERSHIP_EXPERIENCE.map((item, i) => (
                      <div key={i} className={`rounded-2xl border p-4 ${cardBg}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-sm font-bold">{item.org}</h3>
                            <p className="text-xs font-medium mt-0.5">{item.role}</p>
                          </div>
                          <span className={`font-mono text-[11px] shrink-0 ${mutedText}`}>
                            {item.period}
                          </span>
                        </div>
                        <ul className={`mt-2.5 space-y-1.5 text-xs leading-relaxed ${mutedText}`}>
                          {item.bullets.map((b, j) => (
                            <li key={j} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {expTab === 'committee' && (
                  <div className="space-y-2">
                    {COMMITTEE_EXPERIENCE.map((c, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${cardBg}`}
                      >
                        <div>
                          <div className="text-xs font-semibold">{c.event}</div>
                          <div className={`text-[11px] ${mutedText}`}>{c.role}</div>
                        </div>
                        <span className={`font-mono text-[11px] shrink-0 ${mutedText}`}>{c.year}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* CONTACT */}
            {activeStation === 'contact' && (
              <>
                <div className={`rounded-2xl border p-4 ${cardBg}`}>
                  <h3 className="font-display text-base font-bold">
                    Let’s work together and build something meaningful.
                  </h3>
                  <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                    Available for IoT & Embedded Systems internships, Mechatronics/AI research
                    collaborations, product prototyping, and event speaking invitations.
                  </p>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      label: 'Email',
                      value: PROFILE.email,
                      href: `mailto:${PROFILE.email}`,
                      icon: <Mail className="h-4 w-4" />,
                    },
                    {
                      label: 'WhatsApp / Phone',
                      value: PROFILE.phone,
                      href: PROFILE.whatsappUrl,
                      icon: <Phone className="h-4 w-4" />,
                    },
                    {
                      label: 'LinkedIn',
                      value: PROFILE.linkedinHandle,
                      href: PROFILE.linkedin,
                      icon: <ExternalLink className="h-4 w-4" />,
                    },
                    {
                      label: 'Instagram',
                      value: PROFILE.instagramHandle,
                      href: PROFILE.instagram,
                      icon: <ExternalLink className="h-4 w-4" />,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 ${cardBg}`}
                    >
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 min-w-0 hover:underline"
                      >
                        <span className={mutedText}>{item.icon}</span>
                        <div className="min-w-0">
                          <div className={`font-mono text-[10px] uppercase tracking-wider ${mutedText}`}>
                            {item.label}
                          </div>
                          <div className="text-xs font-semibold truncate">{item.value}</div>
                        </div>
                      </a>
                      <button
                        onClick={() => handleCopy(item.label, item.value)}
                        className={`rounded-lg p-2 text-xs transition ${
                          isNight ? 'hover:bg-zinc-800' : 'hover:bg-stone-100'
                        }`}
                        title="Copy"
                      >
                        {copiedField === item.label ? (
                          <Check className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Copy className="h-4 w-4 opacity-55" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const subject = encodeURIComponent(
                      `Portfolio Inquiry from ${msgName || 'Visitor'}`
                    );
                    const body = encodeURIComponent(msgText || 'Hi Kindi, I saw your 3D portfolio!');
                    window.open(`mailto:${PROFILE.email}?subject=${subject}&body=${body}`, '_blank');
                  }}
                  className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}
                >
                  <div className="text-xs font-semibold">Direct Message</div>
                  <input
                    type="text"
                    placeholder="Your name or organization"
                    value={msgName}
                    onChange={(e) => setMsgName(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${
                      isNight
                        ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-500'
                        : 'bg-stone-50 border-stone-200 text-stone-900 focus:border-stone-500'
                    }`}
                  />
                  <textarea
                    rows={3}
                    placeholder="Tell me about your project, research, or opportunity..."
                    value={msgText}
                    onChange={(e) => setMsgText(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${
                      isNight
                        ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-500'
                        : 'bg-stone-50 border-stone-200 text-stone-900 focus:border-stone-500'
                    }`}
                  />
                  <button
                    type="submit"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition ${
                      isNight
                        ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                        : 'bg-stone-900 text-white hover:bg-stone-800'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send via Email
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Footer Tour Bar */}
          <div
            className={`flex items-center justify-between border-t px-4 py-3 ${
              isNight ? 'border-zinc-800/90' : 'border-stone-200/90'
            }`}
          >
            <button
              onClick={goPrev}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                isNight ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-stone-200/70 text-stone-700'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className={`font-mono text-[11px] ${mutedText}`}>
              {currentIdx + 1} / {interactiveOrder.length}
            </span>
            <button
              onClick={goNext}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isNight
                  ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                  : 'bg-stone-900 text-white hover:bg-stone-800'
              }`}
            >
              Next Spot
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
