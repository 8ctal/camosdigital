"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Send } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL, CONTACT_EMAIL } from "@/lib/site";

type Option = { id: string; label: string };

const NEEDS: readonly string[] = [
  "branding",
  "web",
  "ecommerce",
  "app",
  "marketing",
  "automation",
];

const COPY = {
  es: {
    label: "cotización",
    heading: "Arma tu cotización en un minuto.",
    body: "Marca lo que necesitas y cuéntanos dónde estás hoy. Te devolvemos una propuesta con alcance cerrado y precio fijo — sin reuniones eternas para llegar a un número.",
    step1: "¿qué necesitas?",
    step2: "¿para cuándo?",
    step3: "¿qué tienes hoy?",
    step4: "¿cómo te contactamos?",
    needs: [
      { id: "branding", label: "Marca / identidad" },
      { id: "web", label: "Sitio web" },
      { id: "ecommerce", label: "Tienda online" },
      { id: "app", label: "App móvil" },
      { id: "marketing", label: "SEO y marketing" },
      { id: "automation", label: "Automatización con IA" },
    ] as readonly Option[],
    whens: [
      { id: "now", label: "Lo antes posible" },
      { id: "quarter", label: "En 1–3 meses" },
      { id: "exploring", label: "Estoy explorando" },
    ] as readonly Option[],
    haves: [
      { id: "scratch", label: "Empiezo de cero" },
      { id: "social", label: "Solo tengo redes" },
      { id: "brand", label: "Ya tengo marca" },
      { id: "redo", label: "Tengo web y hay que rehacerla" },
    ] as readonly Option[],
    name: "Nombre",
    company: "Empresa",
    email: "Correo",
    detail: "Cuéntanos en una línea qué quieres lograr",
    detailPlaceholder: "Ej: vender mis productos en línea sin depender de WhatsApp",
    summary: "vista previa del mensaje",
    toLabel: "Para",
    subjectLabel: "Asunto",
    send: "enviar cotización",
    copy: "copiar",
    copied: "copiado",
    prefer: "prefiero hablarlo en una llamada",
    promise: "// respondemos con propuesta y precio fijo en 48 horas hábiles",
    errNeeds: "Marca al menos un servicio.",
    errName: "Necesitamos tu nombre.",
    errEmail: "Escribe un correo válido.",
    subject: "Cotización desde camosdigital.com",
    fNeeds: "Necesito",
    fWhen: "Cuándo",
    fHave: "Punto de partida",
    fName: "Nombre",
    fCompany: "Empresa",
    fEmail: "Correo",
    fGoal: "Objetivo",
    none: "sin especificar",
  },
  en: {
    label: "quote",
    heading: "Build your quote in a minute.",
    body: "Tick what you need and tell us where you are today. You get back a proposal with closed scope and a fixed price — no endless meetings to reach a number.",
    step1: "what do you need?",
    step2: "when?",
    step3: "what do you have today?",
    step4: "how do we reach you?",
    needs: [
      { id: "branding", label: "Brand / identity" },
      { id: "web", label: "Website" },
      { id: "ecommerce", label: "Online store" },
      { id: "app", label: "Mobile app" },
      { id: "marketing", label: "SEO and marketing" },
      { id: "automation", label: "AI automation" },
    ] as readonly Option[],
    whens: [
      { id: "now", label: "As soon as possible" },
      { id: "quarter", label: "In 1–3 months" },
      { id: "exploring", label: "Just exploring" },
    ] as readonly Option[],
    haves: [
      { id: "scratch", label: "Starting from zero" },
      { id: "social", label: "Only social accounts" },
      { id: "brand", label: "Brand already done" },
      { id: "redo", label: "A site that needs rebuilding" },
    ] as readonly Option[],
    name: "Name",
    company: "Company",
    email: "Email",
    detail: "In one line, what do you want to achieve?",
    detailPlaceholder: "E.g. sell my products online without living in WhatsApp",
    summary: "message preview",
    toLabel: "To",
    subjectLabel: "Subject",
    send: "send quote request",
    copy: "copy",
    copied: "copied",
    prefer: "I'd rather talk it through on a call",
    promise: "// proposal and fixed price back within 48 business hours",
    errNeeds: "Pick at least one service.",
    errName: "We need your name.",
    errEmail: "Enter a valid email.",
    subject: "Quote request from camosdigital.com",
    fNeeds: "Needs",
    fWhen: "When",
    fHave: "Starting point",
    fName: "Name",
    fCompany: "Company",
    fEmail: "Email",
    fGoal: "Goal",
    none: "not specified",
  },
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fieldClass =
  "w-full rounded-xl border border-line-dark bg-paper0 px-4 py-3 text-[0.9rem] text-ink0 outline-none transition-colors duration-200 placeholder:text-ink2/70 focus:border-accent";

/**
 * The quote builder. No backend and no third-party form: the visitor
 * composes a structured brief with chips, sees exactly what will be sent in
 * a terminal-style preview, and ships it through their own mail client (or
 * copies it). Everything stays client-side, so there is no endpoint to
 * abuse and no data to store.
 */
export function Quote() {
  const t = COPY[useLocale()];

  const [needs, setNeeds] = useState<readonly string[]>([]);
  const [when, setWhen] = useState<string>("");
  const [have, setHave] = useState<string>("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  /* selection keeps the canonical NEEDS order, so the summary reads the
     same no matter which chip was tapped first */
  const toggleNeed = (id: string) => {
    setNeeds((current) =>
      current.includes(id)
        ? current.filter((n) => n !== id)
        : NEEDS.filter((n) => current.includes(n) || n === id),
    );
    setError("");
  };

  const label = (options: readonly Option[], id: string) =>
    options.find((o) => o.id === id)?.label ?? t.none;

  // one source of truth: the preview reads these rows, the mailto body is
  // derived from them, so what you see is exactly what gets sent
  const rows = useMemo(() => {
    const chosen = t.needs
      .filter((n) => needs.includes(n.id))
      .map((n) => n.label)
      .join(", ");
    return [
      { label: t.fNeeds, value: chosen },
      { label: t.fWhen, value: when ? label(t.whens, when) : "" },
      { label: t.fHave, value: have ? label(t.haves, have) : "" },
      { label: t.fName, value: name },
      { label: t.fCompany, value: company },
      { label: t.fEmail, value: email },
      { label: t.fGoal, value: goal },
    ];
    // t is a stable module-scope dictionary for the active locale
  }, [needs, when, have, name, company, email, goal, t]);

  const body = useMemo(
    () => rows.map((r) => `${r.label}: ${r.value || t.none}`).join("\n"),
    [rows, t],
  );

  const validate = () => {
    if (needs.length === 0) return t.errNeeds;
    if (name.trim().length === 0) return t.errName;
    if (!EMAIL_RE.test(email.trim())) return t.errEmail;
    return "";
  };

  const onSend = () => {
    const problem = validate();
    setError(problem);
    if (problem) return;
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      t.subject,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${t.subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError(""); // clipboard blocked — the mail button still works
    }
  };

  const chip = (selected: boolean) =>
    `cursor-pointer rounded-full border px-4 py-2 text-[0.85rem] transition-colors duration-200 ${
      selected
        ? "border-accent bg-accent text-white"
        : "border-line-dark bg-paper0 text-ink1 hover:border-accent hover:text-ink0"
    }`;

  return (
    <section id="quote" data-surface="light" className="section bg-paper0">
      <Reveal className="section-inner grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 max-sm:text-center lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionLabel>{t.label}</SectionLabel>
            <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
              {t.heading}
            </h2>
            <p data-reveal className="mt-6 max-w-md text-ink1 max-sm:mx-auto">
              {t.body}
            </p>

            {/* what actually gets sent, in the site's terminal voice.
                Desktop only: on phones the builder sits first and an empty
                preview above it would just read as noise. */}
            <div
              data-reveal
              className="mt-10 overflow-hidden rounded-2xl border border-line-dark bg-paper2 text-left shadow-[0_24px_60px_-40px_rgba(12,12,18,0.5)] max-lg:hidden"
            >
              {/* window chrome — reads as a real message being composed */}
              <div className="flex items-center gap-2 border-b border-line-dark bg-paper1/60 px-5 py-3">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ec6a3c]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e0912f]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1aa06a]" />
                </span>
                <p className="annotation ml-1">{t.summary}</p>
              </div>

              {/* to / subject */}
              <div className="space-y-2 border-b border-line-dark px-5 py-4 text-[0.8rem]">
                <div className="flex items-baseline gap-2">
                  <span className="w-16 shrink-0 text-ink2">{t.toLabel}</span>
                  <span className="min-w-0 truncate font-semibold text-accent">
                    {CONTACT_EMAIL}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="w-16 shrink-0 text-ink2">{t.subjectLabel}</span>
                  <span className="min-w-0 truncate text-ink1">{t.subject}</span>
                </div>
              </div>

              {/* the fields, filling in live as you pick */}
              <dl className="max-h-64 space-y-2.5 overflow-auto px-5 py-4 text-[0.8rem]">
                {rows.map((r) => (
                  <div key={r.label} className="flex items-baseline gap-3">
                    <dt className="w-28 shrink-0 text-ink2">{r.label}</dt>
                    <dd
                      className={`min-w-0 flex-1 ${
                        r.value ? "font-medium text-ink0" : "italic text-ink2/70"
                      }`}
                    >
                      {r.value || t.none}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p data-reveal className="annotation mt-6">
              {t.promise}
            </p>
          </div>
        </div>

        <div data-reveal className="min-w-0 lg:col-span-7">
          <div className="rounded-3xl border border-line-dark bg-paper2 p-6 shadow-[0_30px_70px_-45px_rgba(12,12,18,0.6)] sm:p-9">
            <fieldset>
              <legend className="eyebrow">{t.step1}</legend>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {t.needs.map((option) => {
                  const selected = needs.includes(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleNeed(option.id)}
                      className={chip(selected)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <fieldset>
                <legend className="eyebrow">{t.step2}</legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {t.whens.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={when === option.id}
                      onClick={() => setWhen(option.id)}
                      className={chip(when === option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="eyebrow">{t.step3}</legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {t.haves.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={have === option.id}
                      onClick={() => setHave(option.id)}
                      className={chip(have === option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <fieldset className="mt-8">
              <legend className="eyebrow">{t.step4}</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="sr-only">{t.name}</span>
                  <input
                    className={fieldClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.name}
                    autoComplete="name"
                    maxLength={80}
                  />
                </label>
                <label className="block">
                  <span className="sr-only">{t.company}</span>
                  <input
                    className={fieldClass}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder={t.company}
                    autoComplete="organization"
                    maxLength={80}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="sr-only">{t.email}</span>
                  <input
                    type="email"
                    className={fieldClass}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.email}
                    autoComplete="email"
                    maxLength={120}
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="sr-only">{t.detail}</span>
                  <textarea
                    className={`${fieldClass} min-h-24 resize-y`}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={t.detailPlaceholder}
                    maxLength={400}
                  />
                </label>
              </div>
            </fieldset>

            <p
              role="status"
              aria-live="polite"
              className={`mt-5 text-[0.8rem] ${error ? "text-accent" : "sr-only"}`}
            >
              {error}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onSend}
                className="btn-glow inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-accent px-7 text-sm font-semibold text-white shadow-[0_0_28px_-8px_rgba(82,62,237,0.55)] transition-colors duration-200 hover:bg-accent2"
              >
                {t.send}
                <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onCopy}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-line-dark px-5 text-sm text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
              >
                {copied ? (
                  <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                )}
                {copied ? t.copied : t.copy}
              </button>
            </div>

            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block text-[0.85rem] text-ink2 underline decoration-line-dark-strong underline-offset-4 transition-colors duration-200 hover:text-ink0 hover:decoration-accent"
            >
              {t.prefer} ↗
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
