import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Sun,
  Moon,
  Download,
  Mail,
  Phone,
  ExternalLink,
  MapPin,
  GraduationCap,
  Trophy,
  BookOpen,
  Mic,
  Copy,
  Check,
  Send,
  FileCheck2,
  Award,
  Upload,
  ArrowUpRight,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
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

interface WebsitePortfolioViewProps {
  isNight: boolean;
  onToggleNight: () => void;
  onSwitchTo3D: () => void;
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

const WebAwardCard: React.FC<{
  comp: CompetitionItem;
  isNight: boolean;
  cardBg: string;
  muted: string;
}> = ({ comp, isNight, cardBg, muted }) => {
  const [localCertUrl, setLocalCertUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setLocalCertUrl(URL.createObjectURL(f));
  };

  return (
    <article className={`flex flex-col justify-between rounded-2xl border p-5 ${cardBg}`}>
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                comp.tier === 'gold'
                  ? isNight
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                  : isNight
                    ? 'bg-zinc-800 text-zinc-200 border-zinc-700'
                    : 'bg-stone-100 text-stone-700 border-stone-200'
              }`}
            >
              <Trophy className="h-3 w-3" />
              {comp.award}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                isNight ? 'bg-zinc-800 text-zinc-400' : 'bg-stone-100 text-stone-600'
              }`}
            >
              {comp.level}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold opacity-75">{comp.year}</span>
        </div>

        <h3 className="font-display text-base font-bold mt-2.5 leading-snug">{comp.title}</h3>
        <p className={`text-xs mt-0.5 ${muted}`}>{comp.organizer}</p>
        <p className="text-xs font-medium mt-2">{comp.project}</p>
        <p className={`text-xs mt-1.5 leading-relaxed ${muted}`}>{comp.description}</p>

        {/* Evidence Photos */}
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <SmartImage
            src={comp.image}
            alt={`${comp.title} Entry`}
            enableZoom
            className="h-36 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
          />
          {comp.proofImage && (
            <SmartImage
              src={comp.proofImage}
              alt={`${comp.title} Proof`}
              enableZoom
              className="h-36 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
            />
          )}
        </div>
      </div>

      {/* Certificate / Piagam Block */}
      <div
        className={`mt-3.5 rounded-xl border p-3 ${
          isNight ? 'bg-zinc-950/80 border-zinc-800' : 'bg-stone-50 border-stone-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold">
            <FileCheck2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            Piagam / Sertifikat
          </span>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`no-print inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium transition ${
              isNight
                ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
            }`}
          >
            <Upload className="h-3 w-3" />
            Preview Piagam
          </button>
          <input ref={inputRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        </div>

        {localCertUrl ? (
          <SmartImage
            src={localCertUrl}
            alt={`Piagam ${comp.title}`}
            enableZoom
            className="h-40 w-full rounded-lg object-contain bg-black/5"
          />
        ) : (
          <SmartImage
            src={comp.certificateImage}
            alt={`Piagam ${comp.title}`}
            enableZoom
            className="h-40 w-full rounded-lg object-cover border border-black/10"
            fallback={
              <div
                className={`rounded-lg border border-dashed px-3 py-2.5 text-center ${
                  isNight
                    ? 'border-amber-500/30 bg-amber-950/10'
                    : 'border-amber-700/25 bg-[#fcfaf5]'
                }`}
              >
                <div className="flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <Award className="h-3 w-3" /> Verified Record · {comp.year}
                </div>
                <div className={`mt-1 font-mono text-[10px] ${muted}`}>
                  Taruh file scan di: <span className="underline">{comp.certificateFileHint}</span>
                </div>
              </div>
            }
          />
        )}
      </div>
    </article>
  );
};

export const WebsitePortfolioView: React.FC<WebsitePortfolioViewProps> = ({
  isNight,
  onToggleNight,
  onSwitchTo3D,
}) => {
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('All');
  const [awardFilter, setAwardFilter] = useState<AwardFilter>('All');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [msgName, setMsgName] = useState('');
  const [msgText, setMsgText] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Press Escape to stand up smoothly back into the 3D studio
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSwitchTo3D();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSwitchTo3D]);

  const pageBg = isNight ? 'bg-[#0e0f12] text-zinc-100' : 'bg-[#f8f7f4] text-stone-900';
  const navBg = isNight
    ? 'bg-[#0e0f12]/90 border-zinc-800/90'
    : 'bg-[#f8f7f4]/90 border-stone-200/90';
  const cardBg = isNight
    ? 'bg-zinc-900/75 border-zinc-800'
    : 'bg-white border-stone-200/85 shadow-[0_1px_2px_rgba(0,0,0,0.03)]';
  const subtleBg = isNight
    ? 'bg-zinc-900 border-zinc-800'
    : 'bg-stone-100/80 border-stone-200/80';
  const muted = isNight ? 'text-zinc-400' : 'text-stone-600';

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

  const handleCopy = (label: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={() => {
        if (!isFullscreen) onSwitchTo3D();
      }}
      className={`fixed inset-0 z-40 flex items-center justify-center transition-all duration-300 ${
        isFullscreen
          ? 'p-0 bg-black/90'
          : 'p-3 sm:p-7 lg:p-11 bg-black/20 backdrop-blur-[2px]'
      }`}
    >
      {/* Physical Ultrawide Monitor Bezel Container (visible margins show the live 3D studio around it!) */}
      <motion.div
        initial={{ scale: 0.84, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.86, opacity: 0, y: 10 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className={`relative flex flex-col overflow-hidden transition-all duration-300 ${
          isFullscreen
            ? 'h-full w-full rounded-none bg-transparent p-0'
            : 'h-[86vh] w-[94vw] max-w-[1260px] rounded-[24px] bg-[#121317] p-2.5 sm:p-3.5 pb-7 sm:pb-8 shadow-[0_32px_90px_rgba(0,0,0,0.65)] ring-1 ring-white/15'
        }`}
      >
        {/* Inner Live Scrollable Website Screen */}
        <div
          className={`relative flex-1 overflow-y-auto scroll-smooth transition-colors duration-300 ${pageBg} ${
            isFullscreen ? 'rounded-none' : 'rounded-[14px] ring-1 ring-black/40'
          }`}
        >
          {/* Sticky Minimalist Editorial Header */}
          <header className={`no-print sticky top-0 z-40 border-b backdrop-blur-xl ${navBg}`}>
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
              {/* Brand */}
              <button
                onClick={() => scrollTo('top')}
                className="flex items-center gap-2.5 text-left hover:opacity-85 transition"
              >
                <SmartImage
                  src={PROFILE.avatar}
                  alt={PROFILE.fullName}
                  className="h-8 w-8 rounded-lg object-cover object-top border border-black/10 dark:border-white/15"
                  fallback={
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 font-display text-xs font-bold text-white">
                      RK
                    </div>
                  }
                />
                <div>
                  <div className="font-display text-sm font-bold leading-tight">{PROFILE.fullName}</div>
                  <div className={`text-[11px] ${muted}`}>Mechatronics & AI · UPI</div>
                </div>
              </button>

              {/* Section Links */}
              <nav className="hidden lg:flex items-center gap-5 text-xs font-medium">
                {[
                  ['projects', 'Projects'],
                  ['awards', 'Awards'],
                  ['research', 'Research'],
                  ['experience', 'Experience'],
                  ['skills', 'Skills'],
                  ['contact', 'Contact'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => scrollTo(id)}
                    className={`transition hover:opacity-100 ${muted}`}
                  >
                    {label}
                  </button>
                ))}
              </nav>

              {/* Mode Switcher & Actions */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsFullscreen((f) => !f)}
                  className={`hidden sm:inline-flex items-center justify-center rounded-xl border p-2 transition ${cardBg}`}
                  title={isFullscreen ? 'Kembali ke Bingkai Monitor' : 'Perbesar Layar Penuh'}
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <a
                  href={PROFILE.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`hidden md:inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${cardBg} hover:opacity-85`}
                  title="Buka / Unduh CV Resmi (PDF)"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>CV (PDF)</span>
                </a>

                <button
                  onClick={onToggleNight}
                  className={`inline-flex items-center justify-center rounded-xl border p-2 transition ${cardBg}`}
                  title="Toggle Daylight / Evening Theme"
                >
                  {isNight ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  onClick={onSwitchTo3D}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isNight
                      ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                      : 'bg-stone-900 text-white hover:bg-stone-800'
                  }`}
                  title="Kembali ke Ruangan 3D (Esc)"
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>Back to Room</span>
                </button>
              </div>
            </div>
          </header>

      <main id="top" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-20">
        {/* HERO / CV HEADER */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-mono uppercase tracking-wider opacity-80 border-current/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Mechatronics & Artificial Intelligence · GPA {PROFILE.gpa}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]">
              {PROFILE.fullName}
            </h1>

            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${muted}`}>
              {PROFILE.summary}
            </p>

            {/* Education & Location Strip */}
            <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-xs ${muted}`}>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4" />
                {PROFILE.degree} — {PROFILE.university} ({PROFILE.period})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {PROFILE.location}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="no-print flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => scrollTo('projects')}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  isNight
                    ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                    : 'bg-stone-900 text-white hover:bg-stone-800'
                }`}
              >
                Explore Projects ({PROJECTS.length})
              </button>
              <button
                onClick={onSwitchTo3D}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${cardBg} hover:opacity-85`}
              >
                <Box className="h-3.5 w-3.5" />
                Walk Inside 3D Studio
              </button>
              <a
                href={PROFILE.cvUrl}
                download="CV-Reifana-Muhamad-Al-Kindi.pdf"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${cardBg} hover:opacity-85`}
              >
                <Download className="h-3.5 w-3.5" />
                Download CV (PDF)
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-medium transition ${cardBg} hover:opacity-85`}
              >
                <Mail className="h-3.5 w-3.5" />
                {PROFILE.email}
              </a>
            </div>

            {/* Clean Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {PROFILE.highlights.map((h) => (
                <div key={h.label} className={`rounded-2xl border px-4 py-3 ${cardBg}`}>
                  <div className="font-display text-lg font-bold">{h.value}</div>
                  <div className={`font-mono text-[11px] ${muted}`}>{h.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Portrait Card */}
          <div className="lg:col-span-4">
            <div className={`rounded-3xl border p-3 ${cardBg}`}>
              <SmartImage
                src={PROFILE.avatar}
                alt={PROFILE.fullName}
                enableZoom
                className="aspect-[4/5] w-full rounded-2xl object-cover object-top"
                fallback={
                  <div className="flex aspect-[4/5] w-full items-center justify-center rounded-2xl bg-stone-200 dark:bg-zinc-800 font-display text-4xl font-bold">
                    RK
                  </div>
                }
              />
              <div className="mt-3 flex items-center justify-between px-1.5 pb-1">
                <div>
                  <div className="font-display text-xs font-bold">{PROFILE.shortName}</div>
                  <div className={`text-[11px] ${muted}`}>IoT · TinyML · Robotics</div>
                </div>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${subtleBg}`}
                >
                  LinkedIn <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="projects" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-4 border-current/10">
            <div>
              <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
                01 / Selected Work
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Engineering, AI & Media Projects
              </h2>
            </div>

            <div className="no-print flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const active = projectFilter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setProjectFilter(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? isNight
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'bg-stone-900 text-white'
                        : `${cardBg} opacity-80 hover:opacity-100`
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${cardBg}`}
              >
                <div>
                  <SmartImage
                    src={project.image || `/images/projects/${project.id}.jpg`}
                    alt={project.title}
                    enableZoom
                    className="mb-4 h-52 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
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
                    <span className={`font-mono text-xs ${muted}`}>{project.year}</span>
                  </div>

                  <h3 className="font-display text-base font-bold leading-snug">{project.title}</h3>
                  <p className={`text-xs mt-0.5 ${muted}`}>{project.role}</p>

                  <ul className={`mt-3 space-y-1.5 text-xs leading-relaxed ${muted}`}>
                    {project.bullets.map((b, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-current/10">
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
              </article>
            ))}
          </div>
        </section>

        {/* AWARDS & CERTIFICATES SECTION */}
        <section id="awards" className="scroll-mt-20 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-4 border-current/10">
            <div>
              <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
                02 / Honors & Proof
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                Competitions, Awards & Certificates
              </h2>
            </div>

            <div className="no-print flex flex-wrap gap-1.5">
              {(['All', 'Top Honors', 'International', 'National'] as AwardFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setAwardFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    awardFilter === f
                      ? isNight
                        ? 'bg-zinc-100 text-zinc-950'
                        : 'bg-stone-900 text-white'
                      : `${cardBg} opacity-80 hover:opacity-100`
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredAwards.map((comp) => (
              <WebAwardCard
                key={comp.id}
                comp={comp}
                isNight={isNight}
                cardBg={cardBg}
                muted={muted}
              />
            ))}
          </div>
        </section>

        {/* RESEARCH PUBLICATION & PUBLIC SPEAKING */}
        <section id="research" className="scroll-mt-20 space-y-6">
          <div className="border-b pb-4 border-current/10">
            <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
              03 / Academic & Stage
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Publications & Public Speaking
            </h2>
          </div>

          {/* Publication Feature Card */}
          <div className={`rounded-3xl border p-6 ${cardBg}`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                <div className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider ${muted}`}>
                  <BookOpen className="h-3.5 w-3.5" />
                  International Conference Paper · {PUBLICATION.year}
                </div>
                <h3 className="font-display text-xl font-bold leading-snug">{PUBLICATION.title}</h3>
                <p className="text-xs font-semibold">{PUBLICATION.role}</p>
                <p className={`text-xs ${muted}`}>
                  {PUBLICATION.venue} · {PUBLICATION.collaborators}
                </p>
                <p className={`text-xs sm:text-sm leading-relaxed ${muted}`}>{PUBLICATION.summary}</p>

                {/* Benchmark Bars */}
                <div className={`mt-4 space-y-2.5 rounded-2xl border p-4 ${subtleBg}`}>
                  <div className="text-xs font-semibold">Object Detection F1-Score Benchmark</div>
                  {PUBLICATION.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className={m.highlight ? 'font-semibold' : muted}>{m.label}</span>
                        <span className="font-mono font-semibold">{m.score.toFixed(4)}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-stone-400/20 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            m.highlight
                              ? isNight
                                ? 'bg-zinc-100'
                                : 'bg-stone-900'
                              : 'bg-stone-400/60'
                          }`}
                          style={{ width: `${m.score * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <p className={`text-[11px] pt-1 ${muted}`}>{PUBLICATION.thresholdNote}</p>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <SmartImage
                    src={PUBLICATION.posterImage}
                    alt="ICSMech 2026 Presentation Slide"
                    enableZoom
                    className="h-44 w-full rounded-2xl object-cover border border-black/10 dark:border-white/10"
                  />
                </div>
                <SmartImage
                  src={PUBLICATION.photoImage}
                  alt="ICSMech 2026 Bandung Presentation"
                  enableZoom
                  className="h-32 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                />
                <SmartImage
                  src={PUBLICATION.paperImage}
                  alt="ICSMech 2026 Published Paper"
                  enableZoom
                  className="h-32 w-full rounded-xl object-cover border border-black/10 dark:border-white/10"
                />
              </div>
            </div>
          </div>

          {/* Public Speaking & MC Grid */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold flex items-center gap-2">
              <Mic className="h-4 w-4" /> Public Speaking, Presentation & MC History ({SPEAKING_EVENTS.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SPEAKING_EVENTS.map((ev, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${cardBg}`}
                >
                  <div>
                    <div className="text-xs font-semibold">{ev.event}</div>
                    <div className={`text-[11px] ${muted}`}>{ev.role}</div>
                  </div>
                  <span className={`font-mono text-xs shrink-0 ${muted}`}>{ev.year}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXPERIENCE & LEADERSHIP */}
        <section id="experience" className="scroll-mt-20 space-y-8">
          <div className="border-b pb-4 border-current/10">
            <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
              04 / Track Record
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Experience, Leadership & Committees
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Professional Experience */}
            <div className="space-y-3">
              <h3 className={`font-mono text-xs font-semibold uppercase tracking-wider ${muted}`}>
                Professional & Ambassador Roles
              </h3>
              {PROFESSIONAL_EXPERIENCE.map((item, i) => (
                <div key={i} className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold">{item.org}</h4>
                      <p className="text-xs font-medium mt-0.5">{item.role}</p>
                    </div>
                    <span className={`font-mono text-[11px] shrink-0 ${muted}`}>{item.period}</span>
                  </div>
                  <ul className={`mt-2.5 space-y-1.5 text-xs leading-relaxed ${muted}`}>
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

            {/* Leadership & Organizational */}
            <div className="space-y-3">
              <h3 className={`font-mono text-xs font-semibold uppercase tracking-wider ${muted}`}>
                Leadership & Organizations
              </h3>
              {LEADERSHIP_EXPERIENCE.map((item, i) => (
                <div key={i} className={`rounded-2xl border p-5 ${cardBg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-bold">{item.org}</h4>
                      <p className="text-xs font-medium mt-0.5">{item.role}</p>
                    </div>
                    <span className={`font-mono text-[11px] shrink-0 ${muted}`}>{item.period}</span>
                  </div>
                  <ul className={`mt-2.5 space-y-1.5 text-xs leading-relaxed ${muted}`}>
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
          </div>

          {/* Committee History */}
          <div className="space-y-3">
            <h3 className={`font-mono text-xs font-semibold uppercase tracking-wider ${muted}`}>
              Event Committee Contributions ({COMMITTEE_EXPERIENCE.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {COMMITTEE_EXPERIENCE.map((c, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${cardBg}`}
                >
                  <div>
                    <div className="text-xs font-semibold">{c.event}</div>
                    <div className={`text-[11px] ${muted}`}>{c.role}</div>
                  </div>
                  <span className={`font-mono text-[11px] shrink-0 ${muted}`}>{c.year}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SKILLS, COURSEWORK & LANGUAGES */}
        <section id="skills" className="scroll-mt-20 space-y-6">
          <div className="border-b pb-4 border-current/10">
            <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
              05 / Capabilities
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Skills, Coursework & Languages
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SKILL_GROUPS.map((grp) => (
              <div key={grp.title} className={`rounded-2xl border p-4 ${cardBg}`}>
                <h3 className="font-display text-xs font-bold mb-2.5">{grp.title}</h3>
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

            {/* Languages Card */}
            <div className={`rounded-2xl border p-4 ${cardBg}`}>
              <h3 className="font-display text-xs font-bold mb-2.5">Languages & Soft Skills</h3>
              <div className="space-y-2.5 mb-3">
                {LANGUAGES.map((lang) => (
                  <div key={lang.name}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{lang.name}</span>
                      <span className={muted}>{lang.level}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-stone-400/20 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isNight ? 'bg-zinc-100' : 'bg-stone-900'}`}
                        style={{ width: `${lang.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className={`text-[11px] leading-relaxed ${muted}`}>{SOFT_SKILLS.join(' · ')}</p>
            </div>
          </div>

          {/* Coursework Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COURSEWORK.map((cw) => (
              <div key={cw.area} className={`rounded-2xl border p-4 ${cardBg}`}>
                <div className="font-display text-xs font-bold mb-1.5">
                  Coursework — {cw.area}
                </div>
                <p className={`text-xs leading-relaxed ${muted}`}>{cw.courses.join(' · ')}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="scroll-mt-20 space-y-6 pb-8">
          <div className="border-b pb-4 border-current/10">
            <p className={`font-mono text-[11px] uppercase tracking-widest ${muted}`}>
              06 / Get In Touch
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Let’s Work Together
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-2.5">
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
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${cardBg}`}
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 min-w-0 hover:underline"
                  >
                    <span className={muted}>{item.icon}</span>
                    <div className="min-w-0">
                      <div className={`font-mono text-[10px] uppercase tracking-wider ${muted}`}>
                        {item.label}
                      </div>
                      <div className="text-xs font-semibold truncate">{item.value}</div>
                    </div>
                  </a>
                  <button
                    onClick={() => handleCopy(item.label, item.value)}
                    className="no-print rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10"
                    title="Copy"
                  >
                    {copiedField === item.label ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 opacity-50" />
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
                const body = encodeURIComponent(msgText || 'Hi Kindi, I saw your portfolio!');
                window.open(`mailto:${PROFILE.email}?subject=${subject}&body=${body}`, '_blank');
              }}
              className={`no-print lg:col-span-6 rounded-2xl border p-5 space-y-3 ${cardBg}`}
            >
              <div className="font-display text-sm font-bold">Send a Direct Message</div>
              <input
                type="text"
                placeholder="Your name or organization"
                value={msgName}
                onChange={(e) => setMsgName(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                  isNight
                    ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-500'
                    : 'bg-stone-50 border-stone-200 text-stone-900 focus:border-stone-500'
                }`}
              />
              <textarea
                rows={4}
                placeholder="Tell me about your project, research collaboration, or internship..."
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none ${
                  isNight
                    ? 'bg-zinc-950 border-zinc-800 text-white focus:border-zinc-500'
                    : 'bg-stone-50 border-stone-200 text-stone-900 focus:border-stone-500'
                }`}
              />
              <button
                type="submit"
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition ${
                  isNight
                    ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                    : 'bg-stone-900 text-white hover:bg-stone-800'
                }`}
              >
                <Send className="h-3.5 w-3.5" />
                Send via Email
              </button>
            </form>
          </div>
        </section>

        {/* Footer */}
        <footer className={`no-print flex flex-wrap items-center justify-between gap-4 border-t pt-6 pb-8 text-xs border-current/10 ${muted}`}>
          <div>© {new Date().getFullYear()} {PROFILE.fullName} · Purwakarta, Indonesia</div>
          <button
            onClick={onSwitchTo3D}
            className="inline-flex items-center gap-1.5 font-semibold hover:underline"
          >
            <Box className="h-3.5 w-3.5" />
            Stand Up · Return to 3D Studio
          </button>
        </footer>
      </main>
        </div>

        {/* Physical Monitor Chin & Power LED (visible in monitor-framed mode) */}
        {!isFullscreen && (
          <div className="no-print pointer-events-none absolute inset-x-0 bottom-0 flex h-7 sm:h-8 items-center justify-between px-5 text-[10px] font-mono tracking-widest text-zinc-500">
            <span className="opacity-65">ESC / CLICK OUTSIDE TO STAND UP</span>
            <span className="hidden sm:inline opacity-75">KINDI · STUDIO DISPLAY</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              <span className="opacity-65">ON</span>
            </span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};
