"use client";

import { useState, useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Mail,
  Check,
  Copy,
  ArrowUpRight,
  Github,
  Send,
  ArrowUp,
  FileText,
  Clock,
} from "lucide-react";
import { useLocalTime } from "@/lib/hooks/useLocalTime";
import { Reveal } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ContactCanvasBackdrop } from "@/components/ui/ContactCanvasBackdrop";
import { TextRoll } from "@/components/ui/TextRoll";
import { SPRING_BOUNCE_SUBTLE, SPRING_LAYOUT } from "@/lib/motion/tokens";
import { scrollToTarget } from "@/lib/utils/scroll";
import { playClick, playPianoNote } from "@/lib/audio/soundEngine";

const INQUIRY_TOPICS = [
  {
    id: "role",
    label: "Full-Time Role",
    placeholder: "Share the engineering role, team focus, and timeline...",
  },
  {
    id: "consulting",
    label: "Systems Consulting",
    placeholder: "Tell me about the system, performance bottleneck, or architecture goal...",
  },
  {
    id: "ai-build",
    label: "AI Product Build",
    placeholder: "Describe the AI workflow, data sources, and product goals...",
  },
  {
    id: "collab",
    label: "Collaboration",
    placeholder: "Share what you're building and how we could collaborate...",
  },
] as const;

export function ContactSection() {
  const localTime = useLocalTime();
  const [copied, setCopied] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string>("role");
  const [message, setMessage] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderContact, setSenderContact] = useState("");
  const [statusText, setStatusText] = useState("");
  const [hoveredCharIdx, setHoveredCharIdx] = useState<number | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  const email = "khuzaima.ahmed.33820@gmail.com";
  const wordmarkChars = "KHUZAIMA AHMED".split("");
  const activeTopic =
    INQUIRY_TOPICS.find((t) => t.id === selectedTopicId) || INQUIRY_TOPICS[0];

  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  const smoothFooter = useSpring(footerProgress, {
    stiffness: 150,
    damping: 26,
  });

  const leftY = useTransform(smoothFooter, [0, 0.7], [24, 0]);
  const rightY = useTransform(smoothFooter, [0, 0.75], [44, 0]);
  const wordmarkX = useTransform(smoothFooter, [0.35, 1], ["-3%", "2%"]);
  const wordmarkScale = useTransform(smoothFooter, [0.35, 1], [0.92, 1]);
  const bgScale = useTransform(smoothFooter, [0, 1], [1.08, 1.0]);
  const bgY = useTransform(smoothFooter, [0, 1], [30, 0]);

  const handleCopyEmail = () => {
    playClick();
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const mailSubject = encodeURIComponent(
      `[${activeTopic.label}] Inquiry${senderName ? ` from ${senderName}` : ""}`
    );
    const mailBody = encodeURIComponent(
      `${message}\n\nTopic: ${activeTopic.label}\nName: ${
        senderName || "Not provided"
      }\nContact: ${senderContact || "Not provided"}`
    );
    const mailtoUrl = `mailto:${email}?subject=${mailSubject}&body=${mailBody}`;

    setStatusText("Opening your email client...");
    window.location.href = mailtoUrl;

    setTimeout(() => {
      setStatusText("Draft ready in your mail app.");
      setMessage("");
      setSenderName("");
      setSenderContact("");
      setTimeout(() => setStatusText(""), 4000);
    }, 800);
  };

  const scrollToTop = () => {
    scrollToTarget(0);
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative py-24 px-6 sm:px-10 md:px-14 w-full border-t border-white/[0.08] overflow-hidden bg-[#111111]"
    >
      {/* Obsidian & Warm Titanium Horizon Studio Backdrop */}
      <motion.div
        aria-hidden="true"
        style={{ scale: bgScale, y: bgY }}
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
      >
        <img
          src="/images/bg/contact-horizon.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-bottom opacity-50"
        />
        <div className="absolute inset-0 bg-[#111111]/45" />
      </motion.div>

      {/* Architectural Coordinate & Click-Ripple Canvas Backdrop */}
      <ContactCanvasBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#111111] via-[#111111]/70 to-transparent z-[1]"
      />

      <div className="relative z-10 max-w-[90rem] mx-auto space-y-16">
        {/* 1. Monumental One-Click Interactive Email Strip */}
        <div className="space-y-8 pb-12 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest">
            <Reveal variant="slide-right">
              <div className="flex items-center gap-3">
                <span className="text-brand-accent">04 / Contact</span>
                <span className="text-white/20">·</span>
                <span className="text-[#EAE8E3]/90 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Available for Roles
                </span>
              </div>
            </Reveal>

            <div className="flex items-center gap-3 text-brand-subtle tabular-nums">
              <span>Karachi, PK</span>
              <span className="text-white/20">·</span>
              <span className="text-[#EAE8E3]/80">{localTime} PKT</span>
            </div>
          </div>

          <Reveal variant="mask-up" delay={0.05}>
            <h2 className="font-display text-4xl sm:text-6xl lg:text-[4.75rem] font-semibold tracking-tightest-editorial text-[#EAE8E3] leading-[1.0]">
              Start a{" "}
              <span className="text-[#918E88]">conversation.</span>
            </h2>
          </Reveal>

          {/* Interactive Email Ribbon */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group relative w-full text-left flex flex-wrap items-center justify-between gap-4 py-4 cursor-pointer"
              data-cursor-interactive="true"
            >
              <span className="font-display text-xl sm:text-3xl lg:text-5xl font-medium tracking-tight text-[#EAE8E3]/90 group-hover:text-[#EAE8E3] transition-colors break-all">
                {email}
              </span>

              <motion.span
                layout
                transition={SPRING_BOUNCE_SUBTLE}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold flex-shrink-0 transition-colors ${
                  copied
                    ? "bg-emerald-500 text-white"
                    : "bg-[#EAE8E3] text-[#0D0D0D] group-hover:bg-brand-accent-light"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Email</span>
                  </>
                )}
              </motion.span>

              {/* Static Base Line + Animated Titanium Sweep */}
              <span className="absolute bottom-0 inset-x-0 h-[1px] bg-white/[0.1]" />
              <span className="absolute bottom-0 left-0 h-[1.5px] w-full bg-brand-accent origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
            </button>
          </div>
        </div>

        {/* 2. Asymmetric Interactive Studio Deck */}
        <div className="pb-14 border-b border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Interactive Inquiry Topic Selector & Direct Channels */}
          <motion.div style={{ y: leftY }} className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-widest text-brand-subtle block">
                Select Inquiry Topic
              </span>
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TOPICS.map((topic) => {
                  const isActive = selectedTopicId === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        playClick();
                        setSelectedTopicId(topic.id);
                      }}
                      className={`relative px-4 py-2 rounded-sm text-xs sm:text-sm font-medium transition-colors z-10 cursor-pointer border ${
                        isActive
                          ? "text-[#0D0D0D] border-transparent font-semibold"
                          : "text-brand-subtle hover:text-[#EAE8E3] bg-[#161616] border-white/[0.09]"
                      }`}
                      data-cursor-interactive="true"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="contact-topic-pill"
                          transition={SPRING_LAYOUT}
                          className="absolute inset-0 bg-[#EAE8E3] rounded-sm -z-10"
                        />
                      )}
                      <span>{topic.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-widest text-brand-subtle block">
                Direct Channels
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <a
                    href={`mailto:${email}`}
                    className="group px-5 py-3 bg-[#151515] hover:bg-[#1B1B1B] border border-white/12 hover:border-brand-accent/50 rounded-sm text-[#EAE8E3] text-sm font-medium transition-colors flex items-center space-x-2"
                    data-cursor-interactive="true"
                  >
                    <Mail className="w-4 h-4 text-brand-accent" />
                    <TextRoll>Open Mail App</TextRoll>
                  </a>
                </MagneticButton>

                <MagneticButton>
                  <a
                    href="https://github.com/khuzaima175"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group px-5 py-3 bg-[#151515] hover:bg-[#1B1B1B] border border-white/12 hover:border-brand-accent/50 rounded-sm text-[#EAE8E3] text-sm font-medium transition-colors flex items-center space-x-2"
                    data-cursor-interactive="true"
                  >
                    <Github className="w-4 h-4 text-brand-accent" />
                    <TextRoll>GitHub</TextRoll>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </MagneticButton>

                <MagneticButton>
                  <a
                    href={`mailto:${email}?subject=Resume%20Request%20-%20Khuzaima%20Ahmed`}
                    className="group px-5 py-3 bg-[#151515] hover:bg-[#1B1B1B] border border-white/12 hover:border-brand-accent/50 rounded-sm text-[#EAE8E3] text-sm font-medium transition-colors flex items-center space-x-2"
                    data-cursor-interactive="true"
                  >
                    <FileText className="w-4 h-4 text-brand-accent" />
                    <TextRoll>Resume</TextRoll>
                  </a>
                </MagneticButton>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs font-mono text-brand-subtle pt-1">
              <Clock className="w-3.5 h-3.5 text-brand-accent" />
              <span>Typical response within 24 hours · Full-Time &amp; Advisory</span>
            </div>
          </motion.div>

          {/* Right: Editorial Hairline Form (De-Boxified) */}
          <motion.div
            style={{ y: rightY }}
            className="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-8 lg:pt-0 lg:pl-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-base sm:text-lg font-semibold text-[#EAE8E3]">
                  Send a Note
                </span>
                <span className="px-2.5 py-0.5 rounded-sm bg-brand-accent/15 border border-brand-accent/30 text-[11px] font-mono text-brand-accent">
                  {activeTopic.label}
                </span>
              </div>
              <span className="font-mono text-[11px] text-brand-subtle">
                Direct Mail Draft
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[11px] text-brand-subtle font-mono uppercase tracking-wider mb-1"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Your name or team"
                    className="w-full bg-transparent border-b border-white/15 rounded-none px-0 py-3 text-[#EAE8E3] text-sm focus:outline-none focus:border-brand-accent transition-colors placeholder:text-brand-subtle/45"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[11px] text-brand-subtle font-mono uppercase tracking-wider mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="text"
                    value={senderContact}
                    onChange={(e) => setSenderContact(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-transparent border-b border-white/15 rounded-none px-0 py-3 text-[#EAE8E3] text-sm focus:outline-none focus:border-brand-accent transition-colors placeholder:text-brand-subtle/45"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[11px] text-brand-subtle font-mono uppercase tracking-wider mb-1"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={activeTopic.placeholder}
                  className="w-full bg-transparent border-b border-white/15 rounded-none px-0 py-3 text-[#EAE8E3] text-sm focus:outline-none focus:border-brand-accent transition-colors resize-none placeholder:text-brand-subtle/45"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
                <span className="text-xs font-mono text-brand-subtle">
                  {statusText || "Opens pre-filled draft in your default mail client"}
                </span>
                <button
                  type="submit"
                  disabled={!message.trim()}
                  className={`group flex items-center space-x-2 px-6 py-3 rounded-sm text-sm font-semibold transition-all cursor-pointer ${
                    message.trim()
                      ? "bg-[#EAE8E3] text-[#0D0D0D] hover:bg-brand-accent-light active:scale-95 shadow-lg"
                      : "bg-white/[0.06] text-brand-subtle cursor-not-allowed border border-white/[0.08]"
                  }`}
                  data-cursor-interactive="true"
                >
                  <TextRoll>Send via Email Client</TextRoll>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        {/* 3. Piano-Wave Interactive Character Footer Wordmark */}
        <div
          onClick={() => {
            playClick();
            scrollToTop();
          }}
          onMouseLeave={() => setHoveredCharIdx(null)}
          title="Back to top"
          className="pt-4 pb-4 overflow-hidden select-none cursor-pointer space-y-2"
          data-cursor-interactive="true"
        >
          <div className="text-center font-mono text-[10px] tracking-[0.2em] uppercase text-brand-subtle/60">
            HOVER LETTERS TO PLAY CHIMES (ENABLE SOUND IN HEADER) · CLICK TO RETURN TOP
          </div>
          <motion.div
            style={{ x: wordmarkX, scale: wordmarkScale }}
            className="font-display text-[8.2vw] sm:text-[7.4vw] font-bold uppercase tracking-tightest-editorial leading-none whitespace-nowrap text-center flex items-center justify-center"
          >
            {wordmarkChars.map((ch, idx) => {
              const dist =
                hoveredCharIdx === null ? 99 : Math.abs(hoveredCharIdx - idx);
              const lift = dist === 0 ? -16 : dist === 1 ? -7 : dist === 2 ? -2 : 0;
              const charScale = dist === 0 ? 1.08 : dist === 1 ? 1.03 : 1;
              const isLit = dist <= 1;

              return (
                <motion.span
                  key={idx}
                  onMouseEnter={() => {
                    setHoveredCharIdx(idx);
                    if (ch !== " ") playPianoNote(idx);
                  }}
                  animate={{
                    y: lift,
                    scale: charScale,
                    color: isLit ? "#DDD0BE" : "rgba(234, 232, 227, 0.22)",
                  }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  className="inline-block"
                >
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              );
            })}
          </motion.div>
        </div>

        {/* Colophon */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-subtle pt-2">
          <div>
            <span>&copy; {new Date().getFullYear()} Khuzaima Ahmed. </span>
            <span>Systems, DSP &amp; Applied AI Engineering.</span>
          </div>

          <div className="flex items-center space-x-6">
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1.5 text-brand-subtle hover:text-white transition-colors font-mono cursor-pointer"
              data-cursor-interactive="true"
            >
              <span>BACK TO TOP</span>
              <ArrowUp className="w-3 h-3 text-brand-accent" />
            </button>

            <a
              href="https://github.com/khuzaima175"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1.5 text-brand-subtle hover:text-white transition-colors"
              data-cursor-interactive="true"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
              <ArrowUpRight className="w-3 h-3 opacity-60" />
            </a>

            <a
              href={`mailto:${email}`}
              className="flex items-center space-x-1.5 text-brand-subtle hover:text-white transition-colors"
              data-cursor-interactive="true"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
