"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Dialog } from "radix-ui";
import { ArrowRight, Loader2, MessageCircle, MessageSquare, X } from "lucide-react";
import { toast } from "sonner";

import { estimate } from "@/lib/estimate.mjs";
import { Icon } from "@/lib/icons";
import { budgets, enquiryServices, profile, timelines } from "@/lib/data";
import { submitEnquiry } from "@/lib/submitEnquiry";
import { cn } from "@/lib/utils";

const MAX_MSG = 300;
const EMPTY = {
  services: [],
  budget: "",
  timeline: "",
  name: "",
  email: "",
  message: "",
};

function scoreOf(f) {
  return (
    (f.services.length ? 30 : 0) +
    (f.services.length ? 20 : 0) +
    (f.name.trim() ? 15 : 0) +
    (f.email.trim().length >= 6 ? 15 : 0) +
    (f.message.trim() ? 20 : 0)
  );
}

function Section({ step, title, hint, children }) {
  return (
    <fieldset className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
      <legend className="sr-only">{title}</legend>
      <div className="mb-2.5 flex items-center justify-between">
        <p className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-neutral-600 uppercase">
          <span className="grid size-4 place-items-center rounded-full bg-neutral-900 text-[9px] text-white">{step}</span>
          {title}
        </p>
        <span className="text-[10px] text-neutral-400">{hint}</span>
      </div>
      {children}
    </fieldset>
  );
}

const inputCls =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-[13px] outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900";

// Mounted fresh on every open, so the preset is read once in the initializer
function initialForm(preset) {
  return { ...EMPTY, services: preset ? [preset] : [] };
}

function EnquiryForm({ preset, onClose }) {
  const [form, setForm] = useState(() => initialForm(preset));
  const [sending, setSending] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleService = (value) =>
    setForm((f) => ({
      ...f,
      ...(f.services.length===1 && f.services[0]===value ? {budget:"",timeline:""} : {}),
      services: f.services.includes(value) ? f.services.filter((s) => s !== value) : [...f.services, value],
    }));

  const score = scoreOf(form);
  const quote = estimate(form.services);
  const custom = !!(form.budget || form.timeline);
  const budget = form.budget || quote?.budget;
  const timeline = form.timeline || quote?.timeline;
  const summary = quote ? [form.services.join(", "), "Estimate: " + quote.budget + " USD, " + quote.timeline,
    ...(quote.note ? [quote.note] : []),
    ...(custom ? ["Preference: " + budget + ", " + timeline] : [])].join("\n") : "";
  const whatsapp = summary ? profile.whatsapp+"?text="+encodeURIComponent(summary) : profile.whatsapp;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.services.length) {
      toast.error("Pick at least one service.");
      return;
    }
    setSending(true);
    try {
      await submitEnquiry({ ...form, budget, timeline, message: [summary, form.message].join("\n\n") });
      toast.success("Project details sent!", {
        description: `${profile.first} will review your brief and get in touch.`,
      });
      setTimeout(onClose, 900);
    } catch (err) {
      toast.error("Could not send enquiry.", {
        description: err.message,
        action: { label: "Email instead", onClick: () => (window.location.href = `mailto:${profile.email}`) },
      });
    } finally {
      setSending(false);
    }
  };

  return (
              <motion.form
                onSubmit={onSubmit}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="flex max-h-[96dvh] w-full max-w-3xl flex-col rounded-[30px] border-2 border-neutral-900 bg-white p-4 shadow-2xl sm:rounded-[36px] sm:p-6"
              >
                {/* Header */}
                <div className="mb-3 flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-neutral-900 text-white">
                    <MessageSquare className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Dialog.Title className="text-lg font-extrabold sm:text-xl">
                        Plan your project
                      </Dialog.Title>
                    </div>
                    <p id="enquiry-desc" className="text-[12px] text-neutral-500">
                      Choose services to see an estimated cost and delivery window.
                    </p>
                  </div>
                  <Dialog.Close
                    aria-label="Close"
                    className="grid size-9 shrink-0 place-items-center rounded-full border border-neutral-300 transition-colors hover:bg-neutral-900 hover:text-white"
                  >
                    <X className="size-4" />
                  </Dialog.Close>
                </div>

                {/* Body */}
                <div className="custom-scroll -mr-2 flex-1 space-y-2.5 overflow-y-auto pr-2">
                  <Section step="1" title="What can I build for you?" hint="Select one or multiple">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {enquiryServices.map((s) => {
                        const on = form.services.includes(s.value);
                        return (
                          <button
                            key={s.value}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggleService(s.value)}
                            className={cn(
                              "flex items-center gap-2 rounded-xl px-2 py-2 text-[12px] font-bold transition-colors",
                              on
                                ? "border-2 border-emerald-700 bg-emerald-700 text-white"
                                : "border-2 border-neutral-300 bg-white hover:border-neutral-500"
                            )}
                          >
                            <Icon name={s.icon} className={cn("size-3.5 shrink-0", on ? "text-white" : "text-neutral-400")} />
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </Section>

                  <Section step="2" title="Price & delivery" hint="USD">
                    <div aria-live="polite" aria-atomic="true" className="rounded-xl bg-emerald-50 p-3 text-emerald-950">
                      {quote ? <>
                        <div className="flex flex-wrap justify-between gap-1 text-lg font-bold">
                          <span>{quote.budget}</span><span>{quote.timeline}</span>
                        </div>
                        <p className="mt-1 text-xs">Estimated for {form.services.length} {form.services.length===1?"service":"services"} combined. I’ll confirm the quote after reviewing your brief.</p>
                        {quote.note && <p className="mt-1 text-xs font-semibold">{quote.note}</p>}
                      </> : <p className="text-sm">Select a service above to calculate your estimate.</p>}
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <label className="text-xs font-semibold">Your budget
                        <select aria-label="Your budget" disabled={!quote} value={form.budget} onChange={set("budget")} className={cn(inputCls,"mt-1 disabled:opacity-50")}>
                          <option value="">{quote ? "Suggested · "+quote.budget : "Automatic"}</option>
                          {budgets.map(b=><option key={b.value} value={b.value}>{b.label}</option>)}
                        </select>
                      </label>
                      <label className="text-xs font-semibold">Preferred timeline
                        <select aria-label="Preferred timeline" disabled={!quote} value={form.timeline} onChange={set("timeline")} className={cn(inputCls,"mt-1 disabled:opacity-50")}>
                          <option value="">{quote ? "Suggested · "+quote.timeline : "Automatic"}</option>
                          {timelines.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </label>
                    </div>
                    {custom && quote && <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span>Your preferences will be sent with the estimate.</span>
                      <button type="button" className="font-bold text-emerald-800 underline" onClick={()=>setForm(f=>({...f,budget:"",timeline:""}))}>Use estimate</button>
                    </div>}
                  </Section>

                  <Section step="3" title="Your Details & Project Brief" hint="Step 3 of 3">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        required
                        aria-label="Your name"
                        autoComplete="name"
                        maxLength={120}
                        placeholder="Your Name"
                        value={form.name}
                        onChange={set("name")}
                        className={inputCls}
                      />
                      <input
                        required
                        aria-label="Email or WhatsApp number"
                        autoComplete="email"
                        minLength={6}
                        maxLength={160}
                        placeholder="Your Email or WhatsApp Number"
                        value={form.email}
                        onChange={set("email")}
                        className={inputCls}
                      />
                    </div>
                    <div className="relative mt-2">
                      <textarea
                        required rows={2}
                        aria-label="Project brief"
                        maxLength={MAX_MSG}
                        placeholder="Briefly describe what you need (e.g., build an AI SaaS MVP, create a WooCommerce store, or migrate an existing website) + share your current site link if you have one..."
                        value={form.message}
                        onChange={set("message")}
                        className={cn(inputCls, "resize-none pb-6")}
                      />
                      <span className="absolute right-3 bottom-2 font-mono text-[10px] text-neutral-400">
                        {form.message.length}/{MAX_MSG}
                      </span>
                    </div>
                  </Section>
                </div>

                {/* Footer */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-3">
                  <div className="flex items-center gap-3">
                    <div className="leading-none">
                      <b className="text-sm tabular-nums">{score}%</b>
                      <span className="block font-mono text-[9px] text-neutral-500">
                        {score === 100 ? "READY" : "COMPLETE"}
                      </span>
                    </div>
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-neutral-200 sm:w-32">
                      <motion.div
                        className="h-full rounded-full bg-emerald-500"
                        animate={{ width: `${score}%` }}
                        transition={{ type: "spring", stiffness: 200, damping: 26 }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-emerald-500 px-4 py-2 text-[13px] font-bold text-emerald-700 transition-colors hover:bg-emerald-500 hover:text-white"
                    >
                      <MessageCircle className="size-4" /> WhatsApp
                    </a>
                    <button
                      type="submit"
                      disabled={sending || !quote}
                      className="group inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2 text-[13px] font-bold text-white transition-colors hover:bg-emerald-800 disabled:opacity-70"
                    >
                      {sending ? (
                        <>
                          <Loader2 className="size-4 animate-spin" /> Submitting...
                        </>
                      ) : (
                        <>
                          Send brief <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.form>
  );
}

export default function EnquiryModal({ open, preset, onClose, container }) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount container={container}>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              aria-describedby="enquiry-desc"
              onClick={(e) => e.target === e.currentTarget && onClose()}
              className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
            >
              <EnquiryForm preset={preset} onClose={onClose} />
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
