import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, ExternalLink, GraduationCap, Trophy, BookOpen } from 'lucide-react';
import {
  PROFILE,
  SKILL_GROUPS,
  PROJECTS,
  COMPETITIONS,
  PUBLICATION,
  PROFESSIONAL_EXPERIENCE,
  LEADERSHIP_EXPERIENCE,
} from '../data/portfolioData';

interface OverviewModalProps {
  open: boolean;
  onClose: () => void;
  isNight: boolean;
}

export const OverviewModal: React.FC<OverviewModalProps> = ({ open, onClose, isNight }) => {
  const muted = isNight ? 'text-slate-400' : 'text-slate-600';
  const card = isNight
    ? 'bg-slate-800/70 border-slate-700'
    : 'bg-slate-50 border-slate-200';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, y: 16 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${
              isNight
                ? 'bg-slate-900 text-slate-100 border-slate-700'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-6 py-4 ${
                isNight ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              <div>
                <h2 className="font-display text-lg font-bold">Classic Portfolio & CV View</h2>
                <p className={`text-xs ${muted}`}>{PROFILE.fullName} · {PROFILE.role}</p>
              </div>
              <button
                onClick={onClose}
                className={`rounded-xl p-2 ${
                  isNight ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Intro */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold">{PROFILE.fullName}</h1>
                    <p className="text-sm font-medium text-blue-500 mt-0.5">{PROFILE.role}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 font-semibold text-white hover:bg-blue-500"
                    >
                      <Mail className="h-3.5 w-3.5" /> {PROFILE.email}
                    </a>
                    <a
                      href={PROFILE.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold ${card}`}
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-500" /> {PROFILE.phone}
                    </a>
                    <a
                      href={PROFILE.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold ${card}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-blue-500" /> LinkedIn
                    </a>
                  </div>
                </div>
                <p className={`text-sm leading-relaxed ${muted}`}>{PROFILE.summary}</p>
                <div className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${card}`}>
                  <GraduationCap className="h-4 w-4 text-blue-500" />
                  <span>
                    {PROFILE.degree}, {PROFILE.university} · <strong>GPA {PROFILE.gpa}</strong> ({PROFILE.period})
                  </span>
                </div>
              </section>

              {/* Publication */}
              <section className={`rounded-2xl border p-4 ${card}`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-500">
                  <BookOpen className="h-4 w-4" /> Publication & Presentation
                </div>
                <h3 className="font-display text-base font-bold mt-1">{PUBLICATION.title}</h3>
                <p className={`text-xs mt-1 ${muted}`}>
                  {PUBLICATION.role} · {PUBLICATION.venue} ({PUBLICATION.year}) · Fused F1: <strong>0.9533</strong>
                </p>
              </section>

              {/* Projects Grid */}
              <section className="space-y-3">
                <h3 className="font-display text-base font-bold">Engineering, Research & Media Projects ({PROJECTS.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PROJECTS.map((p) => (
                    <div key={p.id} className={`rounded-2xl border p-4 ${card}`}>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-blue-500">
                        <span>{p.category}</span>
                        <span className="font-mono">{p.year}</span>
                      </div>
                      <h4 className="font-display text-sm font-bold mt-1">{p.title}</h4>
                      <p className={`text-xs mt-1 ${muted}`}>{p.summary}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Competitions */}
              <section className="space-y-3">
                <h3 className="font-display text-base font-bold flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-500" /> Competitions & Awards
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {COMPETITIONS.map((c, i) => (
                    <div key={i} className={`rounded-xl border p-3 ${card}`}>
                      <div className="text-xs font-bold text-amber-500">{c.award} · {c.year}</div>
                      <div className="text-xs font-semibold mt-0.5">{c.title}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Experience */}
              <section className="space-y-3">
                <h3 className="font-display text-base font-bold">Experience & Leadership</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[...PROFESSIONAL_EXPERIENCE, ...LEADERSHIP_EXPERIENCE].map((e, i) => (
                    <div key={i} className={`rounded-xl border p-3.5 ${card}`}>
                      <div className="text-xs font-bold">{e.org}</div>
                      <div className="text-xs font-medium text-emerald-500">{e.role} · {e.period}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Skills */}
              <section className="space-y-2.5">
                <h3 className="font-display text-base font-bold">Core Skills</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SKILL_GROUPS.map((g) => (
                    <div key={g.title} className={`rounded-xl border p-3.5 ${card}`}>
                      <div className="text-xs font-bold mb-1.5">{g.title}</div>
                      <div className={`text-xs ${muted}`}>{g.items.join(', ')}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
