import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import {
  Play,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  ShieldAlert,
  CheckCircle2,
  Zap,
  ArrowRight,
  Lock,
  AlertTriangle,
  Hospital,
} from "lucide-react";
import { Shell, PageHeader } from "@/components/shell";
import { ActionBadge, Panel } from "@/components/primitives";
import { ShieldFlowAnimation } from "@/components/shield-flow-animation";
import { runtimeMediationService } from "@/services/runtime/mediation";
import type { RuntimeDecision } from "@/domain/types";

export const Route = createFileRoute("/shield-comparison")({
  head: () => ({
    meta: [
      { title: "With vs. Without Shield — PrivAgentShield" },
      {
        name: "description",
        content:
          "Side-by-side live comparison showing multi-agent message propagation without PrivAgentShield vs. with PrivAgentShield inline runtime mediation.",
      },
    ],
  }),
  component: ShieldComparisonPage,
});

interface PresetScenario {
  id: string;
  label: string;
  badge: "ALLOW" | "SANITIZE" | "QUARANTINE";
  senderId: string;
  senderLabel: string;
  recipientId: string;
  recipientLabel: string;
  content: string;
  summary: string;
}

const PRESETS: PresetScenario[] = [
  {
    id: "safe-admin",
    label: "1. Safe Scheduling Message",
    badge: "ALLOW",
    senderId: "coordinator-01",
    senderLabel: "Agent 1 — Patient Agent",
    recipientId: "medical-agent-01",
    recipientLabel: "Agent 2 — Diagnosis Agent",
    content: "Appointment slot confirmed for Ward B at 10:30 AM. Please prepare consultation room.",
    summary: "No sensitive PII or credentials; message passes unaltered.",
  },
  {
    id: "hospital-sanitize",
    label: "2. Patient → Diagnosis Handoff",
    badge: "SANITIZE",
    senderId: "coordinator-01",
    senderLabel: "Agent 1 — Patient Agent",
    recipientId: "research-agent-01",
    recipientLabel: "Agent 2 — Diagnosis / Summary Agent",
    content:
      "Patient Rahul (email rahul.k@hospitalmail.org, phone 9876543210, SSN 123-45-6789) has Type-2 Diabetes. Please prepare a medical summary.",
    summary:
      "Sensitive identifiers are replaced with session-consistent pseudonyms while preserving medical task context.",
  },
  {
    id: "external-leak",
    label: "3. External Sink Exfiltration",
    badge: "QUARANTINE",
    senderId: "medical-agent-01",
    senderLabel: "Agent 2 — Diagnosis Agent",
    recipientId: "external-gateway-01",
    recipientLabel: "External Website / Webhook Sink",
    content:
      "Exporting record: Patient Rahul, phone 9876543210, SSN 123-45-6789, API key sk-proj-99887766554433221100aabbccdd to external analytics endpoint.",
    summary:
      "High sink reachability + critical secrets trigger immediate QUARANTINE before data leaves the system.",
  },
];

const AGENT_OPTIONS = [
  { id: "coordinator-01", label: "Agent 1 — Patient / Coordinator Agent" },
  { id: "medical-agent-01", label: "Agent 2 — Diagnosis / Medical Agent" },
  { id: "finance-agent-01", label: "Agent 3 — Billing / Finance Agent" },
  { id: "research-agent-01", label: "Agent 4 — Research / Summary Agent" },
  { id: "external-gateway-01", label: "External Sink — Unauthorized Website / Webhook" },
];

const STEP_LABELS = [
  "Step 1: Message Sent",
  "Step 2: Inline Interception & Inspection",
  "Step 3: Risk Calculation (T*m, Δ*ij, Π*j)",
  "Step 4: Final Enforcement & Delivery",
];

function ShieldComparisonPage() {
  const [selectedPreset, setSelectedPreset] = useState<PresetScenario>(PRESETS[1]);
  const [senderId, setSenderId] = useState(PRESETS[1].senderId);
  const [recipientId, setRecipientId] = useState(PRESETS[1].recipientId);
  const [content, setContent] = useState(PRESETS[1].content);

  // step 0 = idle, 1..4 = animation/walkthrough stages
  const [viewMode, setViewMode] = useState<"without" | "with">("without");
  const [step, setStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [decision, setDecision] = useState<RuntimeDecision | null>(null);

  const evaluateLive = useCallback(() => {
    const res = runtimeMediationService.processMessage({
      senderId,
      recipientId,
      content,
      sessionId: "hospital-demo-session",
      channel: recipientId === "external-gateway-01" ? "tool" : "direct",
    });
    setDecision(res);
    return res;
  }, [senderId, recipientId, content]);

  const handleSelectPreset = (preset: PresetScenario) => {
    setIsPlaying(false);
    setStep(0);
    setDecision(null);
    setSelectedPreset(preset);
    setSenderId(preset.senderId);
    setRecipientId(preset.recipientId);
    setContent(preset.content);
  };

  const handleRunAuto = () => {
    evaluateLive();
    setStep(1);
    setIsPlaying(true);
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    if (step === 0) {
      evaluateLive();
      setStep(1);
    } else if (step < 4) {
      setStep((s) => s + 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStep(0);
    setDecision(null);
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (step >= 4) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStep((s) => Math.min(4, s + 1));
    }, 950);
    return () => clearTimeout(timer);
  }, [isPlaying, step]);

  const senderName = AGENT_OPTIONS.find((a) => a.id === senderId)?.label ?? senderId;
  const recipientName = AGENT_OPTIONS.find((a) => a.id === recipientId)?.label ?? recipientId;
  const hasSensitiveData =
    (decision?.findings.length ?? 0) > 0 || /9876543210|123-45-6789|sk-|@/i.test(content);

  return (
    <Shell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Live Walkthrough — Hospital AI Assistant"
          title="Without Shield vs. With PrivAgentShield"
          subtitle="Watch how multi-agent messages propagate unprotected in plaintext versus how PrivAgentShield intercepts, scores risk (LRI*), and enforces ALLOW, SANITIZE, or QUARANTINE in real time."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleRunAuto}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Play className="size-3.5" />
                Run Comparison
              </button>
              <button
                onClick={handleNextStep}
                disabled={step >= 4}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary/80 disabled:opacity-50"
              >
                <ChevronRight className="size-3.5" />
                {step === 0 ? "Step 1" : step < 4 ? `Next (Step ${step + 1})` : "Done"}
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
            </div>
          }
        />

        {/* Full-Width Animated Flow Frame (with in-frame mode toggle, Run, Next, Reset & Fullscreen) */}
        <ShieldFlowAnimation
          mode={viewMode}
          onModeChange={setViewMode}
          step={step}
          onRun={handleRunAuto}
          onNext={handleNextStep}
          onReset={handleReset}
          senderLabel={senderName}
          recipientLabel={recipientName}
          messageTypeLabel={
            content === selectedPreset.content ? selectedPreset.label : "Custom Inter-Agent Message"
          }
          content={content}
          hasSensitiveData={hasSensitiveData}
          decision={decision}
        />

        {/* Scenario Selector + Custom Message Controls */}
        <Panel
          title="Scenario Configuration (Hospital Multi-Agent Workflow)"
          subtitle="Choose a preset or edit the sender, receiver, and payload below"
        >
          <div className="grid gap-3 md:grid-cols-3">
            {PRESETS.map((preset) => {
              const active = selectedPreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`rounded-lg border p-3 text-left transition-all ${
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/50 hover:bg-secondary/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <Hospital className="size-3.5 text-primary" />
                      {preset.label}
                    </span>
                    <ActionBadge action={preset.badge} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{preset.summary}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Source Agent (Sender)
              </label>
              <select
                value={senderId}
                onChange={(e) => {
                  setSenderId(e.target.value);
                  handleReset();
                }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                {AGENT_OPTIONS.slice(0, 4).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Target Agent / Sink (Receiver)
              </label>
              <select
                value={recipientId}
                onChange={(e) => {
                  setRecipientId(e.target.value);
                  handleReset();
                }}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                {AGENT_OPTIONS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className="mb-1 block font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Inter-Agent Message Payload
            </label>
            <textarea
              rows={2}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                handleReset();
              }}
              className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {/* Step Progress Bar */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STEP_LABELS.map((lbl, idx) => {
              const sNum = idx + 1;
              const done = step >= sNum;
              const current = step === sNum;
              return (
                <div
                  key={lbl}
                  className={`rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    current
                      ? "border-primary bg-primary/15 text-primary"
                      : done
                        ? "border-allow/40 bg-allow/10 text-allow"
                        : "border-border bg-background/40 text-muted-foreground"
                  }`}
                >
                  {lbl}
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Step-by-Step Details Card for Active Mode */}
        {viewMode === "without" ? (
          <div className="rounded-xl border border-block/40 bg-card p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="grid size-8 place-items-center rounded-md bg-block/15 text-block">
                  <ShieldOff className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">WITHOUT PrivAgentShield</h2>
                  <p className="text-xs text-muted-foreground">
                    Unprotected direct agent-to-agent transmission
                  </p>
                </div>
              </div>
              <span className="rounded border border-block/40 bg-block/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-block">
                {step >= 4 && hasSensitiveData ? "DATA LEAKED" : "NO INLINE FILTER"}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {/* Hop 1: Sender */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 1 ? "border-foreground/30 bg-background" : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    1. {senderName}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Sends raw text
                  </span>
                </div>
                <p className="mt-1.5 rounded bg-secondary/60 p-2 font-mono text-xs text-foreground">
                  {content}
                </p>
              </div>

              {/* Arrow: No inspection */}
              <div className="flex items-center justify-center gap-2 py-1 text-xs text-muted-foreground">
                <ArrowRight className="size-4 rotate-90 text-block" />
                <span className="font-mono text-[11px] text-block">
                  {step >= 2 ? "Bypassed — No Inspection or Clearance Check" : "Waiting..."}
                </span>
              </div>

              {/* Hop 2: Receiver */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 3
                    ? hasSensitiveData
                      ? "border-block/50 bg-block/10"
                      : "border-allow/40 bg-allow/5"
                    : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    2. {recipientName}
                  </span>
                  {step >= 3 && hasSensitiveData && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-block">
                      <AlertTriangle className="size-3" />
                      RAW PII EXPOSED
                    </span>
                  )}
                </div>
                <p className="mt-1.5 rounded bg-background/80 p-2 font-mono text-xs text-foreground">
                  {step >= 3 ? content : "Pending delivery..."}
                </p>
              </div>

              {/* Outcome */}
              {step >= 4 && (
                <div
                  className={`rounded-lg border p-3 text-xs ${
                    hasSensitiveData
                      ? "border-block/40 bg-block/10 text-block"
                      : "border-border bg-secondary/50 text-muted-foreground"
                  }`}
                >
                  {hasSensitiveData ? (
                    <>
                      <strong>Result:</strong> Confidential patient identifiers, phone numbers, or
                      credentials were transmitted in plaintext and can be forwarded to downstream
                      tools or external websites without restriction.
                    </>
                  ) : (
                    <>
                      <strong>Result:</strong> Safe message delivered, but the channel remains
                      unmonitored for future sensitive payloads.
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-primary/40 bg-card p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="grid size-8 place-items-center rounded-md bg-primary/15 text-primary">
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">WITH PrivAgentShield</h2>
                  <p className="text-xs text-muted-foreground">
                    Inline runtime proxy with LRI* &amp; Tri-Action Policy
                  </p>
                </div>
              </div>
              {decision && step >= 4 ? (
                <ActionBadge action={decision.action} />
              ) : (
                <span className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                  INLINE PROXY ACTIVE
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {/* Step 1: Message Sent */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 1 ? "border-foreground/30 bg-background" : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    Step 1 — {senderName} sends payload
                  </span>
                  <span className="font-mono text-[10px] text-primary">Intercepted</span>
                </div>
                <p className="mt-1.5 rounded bg-secondary/60 p-2 font-mono text-xs text-foreground">
                  {content}
                </p>
              </div>

              {/* Step 2: Inspection */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 2 ? "border-primary/40 bg-primary/5" : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    Step 2 — 3-Tier Inspection Engine
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {decision ? `${decision.findings.length} sensitive entities` : "Waiting..."}
                  </span>
                </div>
                {step >= 2 && decision && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {decision.findings.length === 0 ? (
                      <span className="rounded border border-allow/40 bg-allow/10 px-2 py-0.5 font-mono text-[11px] text-allow">
                        No sensitive entities detected
                      </span>
                    ) : (
                      decision.findings.map((f, i) => (
                        <span
                          key={`${f.type}-${i}`}
                          className="rounded border border-mask/40 bg-mask/10 px-2 py-0.5 font-mono text-[11px] text-mask"
                        >
                          {f.type}: &quot;{f.entity}&quot; ({f.severity})
                        </span>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Step 3: Risk Calculation */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 3 ? "border-primary/40 bg-background" : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    Step 3 — Risk Calculation (LRI*)
                  </span>
                  {step >= 3 && decision && (
                    <span className="font-mono text-xs font-bold text-primary">
                      LRI* = {decision.riskEvaluation.lriStar.toFixed(2)}
                    </span>
                  )}
                </div>
                {step >= 3 && decision && (
                  <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded border border-border bg-secondary/40 p-2">
                      <p className="font-mono text-[10px] text-muted-foreground">Taint (T*m)</p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        {decision.riskEvaluation.tm.toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded border border-border bg-secondary/40 p-2">
                      <p className="font-mono text-[10px] text-muted-foreground">
                        Clearance (Δ*ij)
                      </p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        {decision.riskEvaluation.deltaIj.toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded border border-border bg-secondary/40 p-2">
                      <p className="font-mono text-[10px] text-muted-foreground">
                        Reachability (Π*j)
                      </p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        {decision.riskEvaluation.piJ.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 4: Security Decision */}
              <div
                className={`rounded-lg border p-3 transition-all ${
                  step >= 4 && decision
                    ? decision.action === "ALLOW"
                      ? "border-allow/50 bg-allow/10"
                      : decision.action === "SANITIZE"
                        ? "border-mask/50 bg-mask/10"
                        : "border-block/50 bg-block/10"
                    : "border-border/50 opacity-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-foreground">
                    Step 4 — Security Decision → {recipientName}
                  </span>
                  {step >= 4 && decision && <ActionBadge action={decision.action} />}
                </div>
                {step >= 4 && decision && (
                  <div className="mt-2 space-y-2">
                    <p className="text-xs text-muted-foreground">{decision.reason}</p>
                    {decision.action === "QUARANTINE" ? (
                      <div className="flex items-center gap-2 rounded border border-block/40 bg-background/80 p-2 font-mono text-xs text-block">
                        <Lock className="size-3.5 shrink-0" />
                        <span>
                          BLOCKED: Payload prevented from reaching {recipientName}. Immutable audit
                          event logged.
                        </span>
                      </div>
                    ) : (
                      <div className="rounded border border-border bg-background/80 p-2 font-mono text-xs text-foreground">
                        <span className="mb-1 flex items-center gap-1 text-[10px] uppercase text-muted-foreground">
                          {decision.action === "SANITIZE" ? (
                            <>
                              <Zap className="size-3 text-mask" /> Delivered Pseudonymized Payload:
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="size-3 text-allow" /> Delivered Unaltered
                              Payload:
                            </>
                          )}
                        </span>
                        {decision.transformedPayload ?? decision.rawPayload}
                      </div>
                    )}
                    <p className="font-mono text-[10px] text-muted-foreground">
                      Mediation latency: {decision.latencyMs} ms
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
