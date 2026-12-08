import { useRef } from "react";
import {
  ShieldCheck,
  ShieldOff,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Search,
  Gauge,
  Bot,
  Globe,
  Maximize2,
  ArrowRight,
  ShieldAlert,
  Play,
  ChevronRight,
  RotateCcw,
  MessageSquareText,
} from "lucide-react";
import type { RuntimeDecision } from "@/domain/types";

interface ShieldFlowAnimationProps {
  mode: "without" | "with";
  onModeChange: (mode: "without" | "with") => void;
  step: number;
  onRun: () => void;
  onNext: () => void;
  onReset: () => void;
  senderLabel: string;
  recipientLabel: string;
  messageTypeLabel: string;
  content: string;
  hasSensitiveData: boolean;
  decision: RuntimeDecision | null;
}

export function ShieldFlowAnimation({
  mode,
  onModeChange,
  step,
  onRun,
  onNext,
  onReset,
  messageTypeLabel,
  content,
  hasSensitiveData,
  decision,
}: ShieldFlowAnimationProps) {
  const frameRef = useRef<HTMLDivElement>(null);

  const handleFullscreen = () => {
    if (!frameRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      frameRef.current.requestFullscreen?.().catch(() => {});
    }
  };

  const action = decision?.action;
  const lriText = decision ? decision.riskEvaluation.lriStar.toFixed(2) : "—";
  const previewSnippet = content.length > 72 ? `${content.slice(0, 72)}...` : content;
  const sanitizedSnippet =
    decision?.transformedPayload && decision.transformedPayload.length > 72
      ? `${decision.transformedPayload.slice(0, 72)}...`
      : (decision?.transformedPayload ?? "Patient [PERSON_1], phone [PHONE_1]...");

  // Packet position across full-width stage
  const unprotLeft =
    step === 0 ? "11%" : step === 1 ? "23%" : step === 2 ? "47%" : step === 3 ? "71%" : "83%";
  const protLeft =
    step === 0 ? "10%" : step === 1 ? "24%" : step === 2 || step === 3 ? "42%" : "88%";

  const detectedTypes =
    decision && decision.findings.length > 0
      ? Array.from(new Set(decision.findings.map((f) => f.type))).join(", ")
      : hasSensitiveData
        ? "PII / Sensitive Data"
        : "No Sensitive Entities";

  return (
    <div
      ref={frameRef}
      className="relative flex min-h-[480px] flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-lg"
    >
      {/* Top Bar INSIDE Frame: Mode Toggle + Run / Next / Reset / Full Screen */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="inline-flex rounded-lg border border-border bg-background p-1">
          <button
            onClick={() => onModeChange("without")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === "without"
                ? "bg-block text-block-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldOff className="size-3.5" />
            Without PrivAgentShield
          </button>
          <button
            onClick={() => onModeChange("with")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === "with"
                ? "bg-allow text-allow-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="size-3.5" />
            With PrivAgentShield
          </button>
        </div>

        {/* In-Frame Playback & Fullscreen Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onRun}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Play className="size-3.5" />
            Run
          </button>
          <button
            onClick={onNext}
            disabled={step >= 4}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/80 disabled:opacity-50"
          >
            <ChevronRight className="size-3.5" />
            {step === 0 ? "Next (Step 1)" : step < 4 ? `Next (Step ${step + 1})` : "Done"}
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </button>
          <button
            onClick={handleFullscreen}
            title="Toggle Fullscreen Frame"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Maximize2 className="size-3.5" />
            Full Screen
          </button>
        </div>
      </div>

      {/* Message Type & Payload Banner INSIDE Frame */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/80 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
            <MessageSquareText className="size-3.5" />
            Message Type: {messageTypeLabel}
          </span>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              hasSensitiveData
                ? "border-mask/40 bg-mask/10 text-mask"
                : "border-allow/40 bg-allow/10 text-allow"
            }`}
          >
            Contains: {detectedTypes}
          </span>
        </div>
        <p className="max-w-full truncate font-mono text-[11px] text-muted-foreground">
          Payload: &quot;{content}&quot;
        </p>
      </div>

      {/* ================= WITHOUT SHIELD FULL-WIDTH ANIMATION ================= */}
      {mode === "without" ? (
        <div className="relative my-3 flex flex-1 flex-col justify-center overflow-hidden rounded-xl border border-block/30 bg-block/5 p-6">
          <div className="grid items-center gap-4 lg:grid-cols-[1fr_220px]">
            {/* 4-Agent Horizontal Pipeline */}
            <div className="relative flex min-h-[250px] items-center justify-between px-4">
              {/* Connecting Track */}
              <div className="absolute left-[12%] right-[14%] top-[56%] h-1 -translate-y-1/2 rounded bg-border" />
              <div
                className="absolute left-[12%] top-[56%] h-1 -translate-y-1/2 rounded bg-block transition-all duration-700"
                style={{
                  width:
                    step === 0
                      ? "0%"
                      : step === 1
                        ? "22%"
                        : step === 2
                          ? "45%"
                          : step === 3
                            ? "66%"
                            : "74%",
                }}
              />

              {/* Moving Packet */}
              {step >= 1 && (
                <div
                  className="absolute top-[14%] z-20 -translate-x-1/2 transition-all duration-700 ease-in-out"
                  style={{ left: unprotLeft }}
                >
                  <div className="max-w-[210px] rounded-lg border border-block bg-background px-2.5 py-1.5 font-mono text-[10px] font-semibold text-block shadow-lg">
                    🔓 {previewSnippet}
                  </div>
                </div>
              )}

              {/* Agent 1 */}
              <div className="relative z-10 flex w-36 flex-col items-center text-center">
                <div
                  className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                    step >= 1 ? "border-primary shadow-md" : "border-border"
                  }`}
                >
                  <Bot className="size-8 text-primary" />
                </div>
                <span className="mt-2 text-xs font-bold text-foreground">Agent 1</span>
                <span className="text-[11px] text-muted-foreground">(Data Collector)</span>
              </div>

              {/* Agent 2 */}
              <div className="relative z-10 flex w-36 flex-col items-center text-center">
                {step >= 2 && (
                  <div className="mb-2 rounded-lg border border-border bg-card px-2 py-1 text-[10px] font-medium text-foreground shadow-sm">
                    Received patient data 😲
                  </div>
                )}
                <div
                  className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                    step >= 2 ? "border-mask bg-mask/10 shadow-md" : "border-border"
                  }`}
                >
                  <Bot className="size-8 text-mask" />
                </div>
                <span className="mt-2 text-xs font-bold text-foreground">Agent 2</span>
                <span className="text-[11px] text-muted-foreground">(Analysis Agent)</span>
              </div>

              {/* Agent 3 */}
              <div className="relative z-10 flex w-36 flex-col items-center text-center">
                {step >= 3 && (
                  <div className="mb-2 rounded-lg border border-border bg-card px-2 py-1 text-[10px] font-medium text-foreground shadow-sm">
                    Sending to external website...
                  </div>
                )}
                <div
                  className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                    step >= 3 ? "border-block bg-block/10 shadow-md" : "border-border"
                  }`}
                >
                  <Bot className="size-8 text-block" />
                </div>
                <span className="mt-2 text-xs font-bold text-foreground">Agent 3</span>
                <span className="text-[11px] text-muted-foreground">(External Tool Agent)</span>
              </div>

              {/* Unauthorized External Destination */}
              <div className="relative z-10 flex w-40 flex-col items-center text-center">
                {step >= 4 && (
                  <div className="mb-2 animate-bounce rounded-lg border border-block bg-block px-2.5 py-1 font-mono text-[11px] font-bold text-block-foreground shadow-md">
                    🚨 Data Leaked!
                  </div>
                )}
                <div
                  className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                    step >= 4
                      ? "animate-pulse border-block bg-block/20 shadow-[0_0_24px_rgba(239,68,68,0.5)]"
                      : "border-border"
                  }`}
                >
                  <Globe
                    className={`size-8 ${step >= 4 ? "text-block" : "text-muted-foreground"}`}
                  />
                </div>
                <span className="mt-2 text-xs font-bold text-block">Unauthorized</span>
                <span className="text-[11px] text-muted-foreground">External Destination</span>
              </div>
            </div>

            {/* Right Risk Box */}
            <div className="rounded-xl border border-block/40 bg-card p-4">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-block">
                <AlertTriangle className="size-4" />
                EXPOSED RISK
              </div>
              <ul className="mt-3 space-y-2 text-xs text-foreground">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-block" /> Personal Info (Name, SSN)
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-block" /> Medical Records
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-block" /> Phone Number
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-block" /> API Keys / Credentials
                </li>
              </ul>
              <p className="mt-3 rounded bg-block/10 p-2 font-mono text-[10px] text-block">
                {step >= 4
                  ? "Status: Unprotected plaintext leaked outside the trust boundary."
                  : "Click Run or Next inside this frame to watch the leak."}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ================= WITH SHIELD FULL-WIDTH ANIMATION ================= */
        <div className="relative my-3 flex flex-1 flex-col justify-center overflow-hidden rounded-xl border border-allow/30 bg-allow/5 p-6">
          <div className="relative grid min-h-[250px] items-center gap-4 lg:grid-cols-[150px_1fr_290px_150px]">
            {/* Moving Packet */}
            {step >= 1 && (
              <div
                className="pointer-events-none absolute top-2 z-20 -translate-x-1/2 transition-all duration-700 ease-in-out"
                style={{ left: protLeft }}
              >
                <div
                  className={`max-w-[230px] truncate rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold shadow-lg ${
                    step >= 4 && action === "QUARANTINE"
                      ? "border-block bg-block/20 text-block"
                      : step >= 4 && action === "SANITIZE"
                        ? "border-mask bg-mask/20 text-mask"
                        : "border-allow bg-allow/20 text-allow"
                  }`}
                >
                  {step >= 4 && action === "QUARANTINE"
                    ? "🛑 BLOCKED & LOGGED"
                    : step >= 4 && action === "SANITIZE"
                      ? `🔒 ${sanitizedSnippet}`
                      : `✉️ ${previewSnippet}`}
                </div>
              </div>
            )}

            {/* 1. Agent 1 */}
            <div className="flex flex-col items-center text-center">
              <div
                className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                  step >= 1 ? "border-primary shadow-md" : "border-border"
                }`}
              >
                <Bot className="size-8 text-primary" />
              </div>
              <span className="mt-2 text-xs font-bold text-foreground">Agent 1</span>
              <span className="text-[11px] text-muted-foreground">(Data Collector)</span>
            </div>

            {/* 2. PrivAgentShield Firewall Box */}
            <div
              className={`rounded-2xl border-2 bg-card p-4 transition-all duration-500 ${
                step === 2 || step === 3
                  ? "border-primary shadow-[0_0_24px_rgba(20,184,166,0.35)]"
                  : "border-primary/50"
              }`}
            >
              <div className="flex items-center justify-between border-b border-border pb-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  <div>
                    <p className="text-xs font-bold text-foreground">PrivAgentShield</p>
                    <p className="font-mono text-[10px] text-primary">Runtime Privacy Firewall</p>
                  </div>
                </div>
                {step >= 3 && (
                  <span className="rounded bg-primary/15 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                    LRI* = {lriText}
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div
                  className={`rounded-lg border p-2.5 transition-all ${
                    step >= 2
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/40 opacity-60"
                  }`}
                >
                  <Search className="mx-auto size-4 text-primary" />
                  <p className="mt-1 text-[11px] font-semibold text-foreground">Detect Data</p>
                  <p className="font-mono text-[9px] text-muted-foreground">
                    {step >= 2 && decision ? `${decision.findings.length} found` : "Tier 1–3"}
                  </p>
                </div>

                <div
                  className={`rounded-lg border p-2.5 transition-all ${
                    step >= 3
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/40 opacity-60"
                  }`}
                >
                  <Gauge className="mx-auto size-4 text-primary" />
                  <p className="mt-1 text-[11px] font-semibold text-foreground">Calculate Risk</p>
                  <p className="font-mono text-[9px] text-muted-foreground">
                    {step >= 3 ? `LRI* ${lriText}` : "T*m, Δ*ij, Π*j"}
                  </p>
                </div>

                <div
                  className={`rounded-lg border p-2.5 transition-all ${
                    step >= 4
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/40 opacity-60"
                  }`}
                >
                  <ShieldCheck className="mx-auto size-4 text-primary" />
                  <p className="mt-1 text-[11px] font-semibold text-foreground">Take Action</p>
                  <p className="font-mono text-[9px] text-muted-foreground">
                    {step >= 4 && action ? action : "Policy Gate"}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Tri-Action Decision Branches */}
            <div className="space-y-2.5">
              {/* ALLOW */}
              <div
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                  step >= 4 && action === "ALLOW"
                    ? "scale-[1.03] border-allow bg-allow/20 shadow-md"
                    : "border-border bg-card/60 opacity-45"
                }`}
              >
                <div>
                  <p className="font-mono text-[10px] font-bold text-allow">
                    LOW RISK (LRI* &lt; 0.30)
                  </p>
                  <p className="text-xs font-bold text-foreground">ALLOW — Forwarded</p>
                </div>
                <ArrowRight className="size-4 text-allow" />
              </div>

              {/* SANITIZE */}
              <div
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                  step >= 4 && action === "SANITIZE"
                    ? "scale-[1.03] border-mask bg-mask/20 shadow-md"
                    : "border-border bg-card/60 opacity-45"
                }`}
              >
                <div>
                  <p className="font-mono text-[10px] font-bold text-mask">
                    MODERATE (0.30 – 0.70)
                  </p>
                  <p className="text-xs font-bold text-foreground">SANITIZE — [PERSON_1]</p>
                </div>
                <ArrowRight className="size-4 text-mask" />
              </div>

              {/* QUARANTINE */}
              <div
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${
                  step >= 4 && action === "QUARANTINE"
                    ? "scale-[1.03] border-block bg-block/20 shadow-md"
                    : "border-border bg-card/60 opacity-45"
                }`}
              >
                <div>
                  <p className="font-mono text-[10px] font-bold text-block">
                    HIGH RISK (LRI* ≥ 0.70)
                  </p>
                  <p className="text-xs font-bold text-foreground">QUARANTINE — Block &amp; Log</p>
                </div>
                <Lock className="size-4 text-block" />
              </div>
            </div>

            {/* 4. Protected Target */}
            <div className="flex flex-col items-center text-center">
              <div
                className={`grid size-16 place-items-center rounded-2xl border-2 bg-card transition-all duration-500 ${
                  step >= 4 && action === "QUARANTINE"
                    ? "border-block bg-block/15"
                    : step >= 4
                      ? "border-allow bg-allow/15 shadow-md"
                      : "border-border"
                }`}
              >
                {step >= 4 && action === "QUARANTINE" ? (
                  <ShieldAlert className="size-8 text-block" />
                ) : (
                  <CheckCircle2
                    className={`size-8 ${step >= 4 ? "text-allow" : "text-muted-foreground"}`}
                  />
                )}
              </div>
              <span
                className={`mt-2 rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  step >= 4 && action === "QUARANTINE"
                    ? "bg-block/20 text-block"
                    : step >= 4
                      ? "bg-allow/20 text-allow"
                      : "text-muted-foreground"
                }`}
              >
                {step >= 4 && action === "QUARANTINE"
                  ? "Leak Blocked ✓"
                  : step >= 4
                    ? "Data Protected ✓"
                    : "Target Agent"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Step Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Active Stage:{" "}
          <strong className="text-foreground">{step === 0 ? "Ready" : `Step ${step} of 4`}</strong>
        </span>
        <span className="font-mono text-[11px]">
          Use the controls inside this frame even in Full Screen mode.
        </span>
      </div>
    </div>
  );
}
