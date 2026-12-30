import { FormEvent, useEffect, useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Send, Trash2 } from 'lucide-react';
import { formatShortDate, generateId } from '../utils/storage';

const CONTACT_EMAIL = 'jtkarthic82@gmail.com';
const CONTACT_PHONE = '730585938';
const OFFICE_LOCATION = 'Pondicherry, India';
const STUDIO_HOURS = 'Mon – Sat · 10:00 AM – 7:00 PM IST';
const MESSAGES_STORAGE_KEY = 'nimalane_contact_inquiries_v1';

interface SavedInquiry {
  id: string;
  name: string;
  email: string;
  discipline: string;
  timeline: string;
  message: string;
  createdAt: string;
}

const DISCIPLINES = [
  '2D Hand-Drawn Animation',
  '3D CG & Visual Development',
  'VFX & Compositing',
  'Title Sequence / Motion Ad',
  'Stop Motion & Mixed Media',
  'Storyboarding & Direction',
];

function loadInquiries(): SavedInquiry[] {
  try {
    const raw = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface ContactViewProps {
  onNotify: (message: string) => void;
  onReplayIntro: () => void;
}

export function ContactView({ onNotify, onReplayIntro }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [discipline, setDiscipline] = useState(DISCIPLINES[2]);
  const [timeline, setTimeline] = useState('Flexible');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [inquiries, setInquiries] = useState<SavedInquiry[]>(() => loadInquiries());

  useEffect(() => {
    try {
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch {
      // ignore quota errors for contact history
    }
  }, [inquiries]);

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      onNotify(`Copied ${value}`);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      onNotify(value);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please add a brief note about your animation or VFX idea.');
      return;
    }

    const inquiry: SavedInquiry = {
      id: generateId('msg'),
      name: name.trim(),
      email: email.trim(),
      discipline,
      timeline: timeline.trim() || 'Flexible',
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    setInquiries((prev) => [inquiry, ...prev]);
    setName('');
    setEmail('');
    setMessage('');
    setTimeline('Flexible');
    setError(null);
    onNotify('Inquiry saved — open your email app below to send directly');
  };

  const buildMailtoHref = (item?: SavedInquiry) => {
    const subject = item
      ? `Animation Inquiry (${item.discipline}) — from ${item.name}`
      : `Animation & VFX Inquiry — Nimalane`;
    const body = item
      ? `Hi Nimalane,\n\nName: ${item.name}\nEmail: ${item.email}\nDiscipline: ${item.discipline}\nTimeline: ${item.timeline}\n\n${item.message}\n`
      : `Hi Nimalane,\n\nI would love to collaborate on an animation / VFX project.\n`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="mx-auto max-w-[1160px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-medium text-[#2563EB]">Pondicherry studio · Collaborations &amp; bookings</p>
        <h1 className="mt-1 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#141413] text-balance">
          Contact Nimalane
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#52524E]">
          Based in Pondicherry. Reach out for animated video intros, 3D VFX sequences, storyboarding, short film collaborations, or custom motion ads.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Direct Contact Details Card */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded-2xl bg-[#070B14] p-7 text-white">
            <p className="text-xs font-medium tracking-wider text-[#93C5FD] uppercase">
              Direct studio line
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">
              Nimalane
            </h2>
            <p className="mt-1.5 text-sm text-white/75">
              Animation Director · 3D &amp; VFX Artist
            </p>

            <div className="mt-6 space-y-3">
              {/* Office Location */}
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-xs text-white/60">Studio Office</p>
                <div className="mt-1 flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#93C5FD]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium text-white">{OFFICE_LOCATION}</p>
                    <p className="mt-0.5 text-xs text-white/60">{STUDIO_HOURS}</p>
                  </div>
                </div>
              </div>

              {/* Phone Contact */}
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-xs text-white/60">Contact number</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${CONTACT_PHONE}`}
                    className="inline-flex items-center gap-2 font-mono text-sm font-medium text-white hover:text-[#93C5FD] transition-colors tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                    <span>{CONTACT_PHONE}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(CONTACT_PHONE, 'phone')}
                    aria-label="Copy contact number"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    {copiedField === 'phone' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Email */}
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-xs text-white/60">Email</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <a
                    href={buildMailtoHref()}
                    className="font-mono text-sm text-white hover:text-[#93C5FD] transition-colors truncate"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(CONTACT_EMAIL, 'email')}
                    aria-label="Copy email address"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    {copiedField === 'email' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={`tel:${CONTACT_PHONE}`}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <Phone className="h-4 w-4" />
                <span>Call now</span>
              </a>
              <a
                href={buildMailtoHref()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 px-4 text-sm font-medium text-white/90 transition-colors hover:border-white/40 hover:bg-white/10"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 px-4 text-sm font-medium text-white/90 transition-colors hover:border-white/40 hover:bg-white/10 cursor-pointer"
              >
                <span>Watch 3D intro</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E3E3DE] bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-[#141413]">
              Available for
            </h3>
            <ul className="mt-3 divide-y divide-[#EFEFED] text-sm text-[#52524E]">
              {DISCIPLINES.map((item) => (
                <li key={item} className="py-2.5">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Project Inquiry Form + Saved History */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#E3E3DE] bg-white p-6 sm:p-8"
          >
            <h2 className="font-display text-xl font-semibold text-[#141413]">
              Start a project brief
            </h2>
            <p className="mt-1 text-sm text-[#6E6E69]">
              Draft your inquiry below. It saves in your browser history so you can open it in your email app or reference it during a call.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#52524E]">
                  Your name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Alex Rivera"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#52524E]">
                  Your email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="you@studio.com"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-discipline" className="block text-xs font-medium text-[#52524E]">
                  Project focus
                </label>
                <select
                  id="contact-discipline"
                  value={discipline}
                  onChange={(event) => setDiscipline(event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:bg-white cursor-pointer"
                >
                  {DISCIPLINES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-timeline" className="block text-xs font-medium text-[#52524E]">
                  Target timeline
                </label>
                <input
                  id="contact-timeline"
                  type="text"
                  value={timeline}
                  onChange={(event) => setTimeline(event.target.value)}
                  placeholder="e.g., 4 weeks, Flexible"
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3 text-sm text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#52524E]">
                Tell Nimalane about your idea
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Share runtime, animation style, VFX references, or any goals for the intro video..."
                className="mt-1.5 w-full rounded-lg border border-[#E3E3DE] bg-[#F7F7F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] placeholder:text-[#6E6E69] focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Save inquiry</span>
              </button>
              <a
                href={buildMailtoHref()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E3E3DE] bg-white px-4 text-sm font-medium text-[#141413] transition-colors hover:bg-[#EFEFED]"
              >
                <Mail className="h-4 w-4 text-[#52524E]" />
                <span>Open email app</span>
              </a>
            </div>
          </form>

          {inquiries.length > 0 && (
            <div className="rounded-2xl border border-[#E3E3DE] bg-white p-6">
              <div className="mb-4 flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Saved inquiries
                </h3>
                <span className="text-xs text-[#6E6E69] tabular-nums">{inquiries.length}</span>
              </div>

              <ul className="divide-y divide-[#EFEFED]">
                {inquiries.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#141413]">
                          {item.name} · <span className="font-normal text-[#52524E]">{item.discipline}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#6E6E69]">
                          {item.email} · {item.timeline} · {formatShortDate(item.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setInquiries((prev) => prev.filter((entry) => entry.id !== item.id))
                        }
                        aria-label={`Remove inquiry from ${item.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-[#6E6E69] hover:bg-[#DC2626]/10 hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm text-[#52524E] whitespace-pre-line">{item.message}</p>
                    <a
                      href={buildMailtoHref(item)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Send this brief via email</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
