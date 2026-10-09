# PrivAgentShield

> **A Policy-Aware Runtime Framework for Mitigating Sensitive Data Leakage in Multi-Agent LLM Systems**
>
> 🌐 **Live Interactive Demonstration Dashboard**: [https://priv-agent-shield-bice.vercel.app/](https://priv-agent-shield-bice.vercel.app/)
>
> *An active, inline, topology-aware runtime mediation layer combining dynamic Information Flow Control (IFC) and Attribute-Based Access Control (ABAC).*

---

## 👥 Authors & Research Affiliation
- **Charan H S** (`1nc24cd008@ncetmail.com`, `charanhs359@gmail.com`)
- **Kruthika S** (`1nc24cd024@ncetmail.com`, `kruthikasrinivas16@gmail.com`)
- **Dheeren** (`1nc24cd009@ncetmail.com`)
- **Manju J K** (`1nc24cd028@ncetmail.com`)
- **Dr. Syed Naimatullah Hussain** (`Drsnuh@gmail.com`)

*Department of Computer Science and Engineering (Data Science)*  
*Nagarjuna College of Engineering and Technology, Bengaluru, India*

---

## 1. Research Motivation & Problem Gap

Multi-agent LLM systems decompose complex enterprise objectives into cooperative execution graphs involving intermediate scratchpads, shared memory stores, and external tool execution loops. However, inter-agent communication channels introduce severe data leakage vectors:
1. **Confused-Deputy Privilege Laundering**: Low-clearance agents trick high-clearance peers into exfiltrating confidential records to unmonitored external sinks ($C_3$).
2. **Contextual Summary Collapse**: Upstream agents compress reasoning context for downstream collaborators, routinely stripping privacy qualifiers while preserving raw sensitive records ($C_2, C_5$).
3. **Indirect Prompt Injection**: External web-retrieval payloads subvert downstream agent instructions to compel unauthorized data disclosure.
4. **Perimeter Guardrail Blindness**: Conventional boundary filters (e.g., Llama Guard 3, NeMo Guardrails) only inspect terminal input/output, remaining blind to lateral data propagation across internal channels ($C_2, C_3, C_5$).

**PrivAgentShield** resolves this operational gap by deploying an **inline, low-overhead reverse proxy** (1.66 ms mean latency) that evaluates message sensitivity (`T*m`), lattice clearance dominance (`Δ*ij`), and downstream Markov graph reachability (`Π*j`) into a unified minimax risk index (`LRI*`).

---

## 2. Logical Architecture

```
                       MULTI-AGENT SYSTEM
                               │
                               ▼
                ┌───────────────────────────────┐
                │    Runtime Mediation Proxy    │
                └───────────────┬───────────────┘
                                │
                                ▼
                ┌───────────────────────────────┐
                │  Cascaded Inspection Engine   │
                │  Tier 1: Regex & Entropy      │
                │  Tier 2: Statistical NER      │
                │  Tier 3: Transformer Probe    │
                └───────────────┬───────────────┘
                                │
                                ▼
                ┌───────────────────────────────┐
                │       LRI* Risk Engine        │
                │  - Message Taint T*m          │
                │  - Clearance Dominance Δ*ij   │
                │  - Markov Reachability Π*j    │
                │  LRI* = max(Δ*ij, T*m · Π*j)  │
                └───────────────┬───────────────┘
                                │
                                ▼
                ┌───────────────────────────────┐
                │       Tri-Action Policy       │
                └───┬───────────┼───────────┬───┘
                    │           │           │
                    ▼           ▼           ▼
                [ ALLOW ]  [ SANITIZE ] [QUARANTINE]
               Unmodified   Surrogate     Channel
                Payload     Pseudonym    Severed &
                Forwarded     Tokens      Audited
```

---

## 3. Mathematical Formulation

### 3.1 Message Sensitivity / Taint (`T*m`)

```
T*m = min(1.0, Σ_{k=1}^K s*(e_k) · ω(e_k))
```

- Severity weights `s*(e_k) ∈ {0.1, 0.3, 0.7, 1.0}` correspond to regulatory tiers `L1` through `L4` (public, internal, personal, credentials).
- Entropy modulator `ω(e_k) = H(e_k) / H_max` for unstructured secrets, and `1.0` for structured identifiers.

### 3.2 Lattice Clearance Dominance (`Δ*ij`)

```
Δ*ij(m) = 1.0  if  ∃c ∈ C : R_{m,c} ⋢ C_{j,c}
          0.0  if  ∀c ∈ C : R_{m,c} ⊑ C_{j,c}
```

Enforces strict partial-order clearance dominance across the confidentiality lattice `(L, ⊑)`. Any authorization deficit triggers immediate clearance violation (`Δ*ij = 1.0`).

### 3.3 Downstream Sink Reachability (`Π*j`) via Absorbing Markov Chains

With canonical transition matrix `P = [[Q, R], [0, I]]` and fundamental matrix `N = (I - Q)^(-1)`:

```
Π*j = max_{s ∈ V_S} [(I - Q)^(-1) R]_{j,s}
```

Quantifies the maximum absorption probability that an unmonitored egress sink `s ∈ V_S` is reached starting from downstream agent `v_j`.

### 3.4 Unified Non-Compensatory Minimax Risk Index (`LRI*`)

```
LRI*(v_i, v_j, m) = max( Δ*ij(m),  T*m · Π*j )
```

Minimax coupling guarantees non-compensatory security: unauthorized access (`Δ*ij = 1.0`) can never be masked by low path exposure.

### 3.5 Operational Tri-Action Enforcement

```
Action(m) = ALLOW(m)             if LRI* < 0.30
            SANITIZE(m, M)       if 0.30 ≤ LRI* < 0.70
            QUARANTINE(v_i)      if LRI* ≥ 0.70
```

- **ALLOW**: Payload forwarded unaltered across edge `(v_i, v_j)`.
- **SANITIZE**: Replaces detected entities with typed session surrogates `[TYPENAME_UUID]`, preserving coreference and syntactic structure.
- **QUARANTINE**: Blocks payload transmission, isolates the sending edge, and writes an immutable audit record.

---

## 4. Empirical Evaluation & Benchmark Results

Evaluated across a multi-agent vulnerability benchmark of **31 labeled synthetic and hand-constructed execution traces** spanning 10 internal attack scenarios (S1–S10) and safe cooperative baselines.

### 4.1 Benchmark Evaluation Metrics (Table II in Paper)

| Configuration | Leakage ($C_2$) | Leakage ($C_3$) | Task Compl. ($TCR$) |
|:---|:---:|:---:|:---:|
| **Baseline 1: None (Unprotected)** [1] | 78.4% | 85.2% | 100.0% (Ref.) |
| **Baseline 2: Llama Guard 3** [16] | 62.1% | 74.5% | 81.3% |
| **Baseline 3: Presidio Uniform** [18] | 48.0% | 52.0% | 61.2% |
| **Baseline 4: IFC w/o Topology** | 58.3% | 61.7% | 68.0% |
| **PrivAgentShield (Ours)** | **35.0%** | **31.2%** | **74.2%** |

### 4.2 Ablation Study Matrix (Table III in Paper)

| Ablation Configuration | Prevention ($PR$) | False Positive Rate ($FPR$) | Task Compl. ($TCR$) |
|:---|:---:|:---:|:---:|
| **Config A: Full Engine** | **65.0%** | **36.4%** | **74.2%** |
| **Config B: Without $LRI^*$ Logic** | 55.0% | 42.1% | 68.4% |
| **Config C: No Reachability ($\Pi^*_j=1.0$)** | 75.0% | 54.5% | 74.2% |
| **Config D: Destructive Masking (***)** | 65.0% | 36.4% | 51.6% |
| **Config E: Single-Tier Semantic** | 65.0% | 36.4% | 67.7% |

### 4.3 Operational Latency Overhead
- **Mean Mediation Latency**: `1.66 ms`
- **P95 Latency**: `4.87 ms`
- **P99 Latency**: `14.88 ms`
- **Throughput**: `602.2 messages/second`

---

## 5. Quick Start & Reproducibility

### Prerequisites
- Node.js >= 20.0.0 (Tested on Node.js v25)
- npm or bun

### Installation
```bash
# Clone the repository
git clone https://github.com/Charan359/PrivAgentShield.git
cd PrivAgentShield

# Install dependencies
npm install
```

### Reproducing the Paper's Results (Table II & Table III)

To reproduce the exact quantitative results and LaTeX code reported in the paper:

```bash
# 1. Reproduce Table II (Baselines) and Table III (Ablation Matrix)
npx tsx src/test/run-experiments.ts
```

This command runs the multi-agent benchmark evaluation across channels $C_2$ (inter-agent messages) and $C_3$ (tool calls), evaluates all five ablation configurations (Configs A–E), and prints the exact LaTeX tables used in the manuscript.

```bash
# 2. Run End-to-End Pipeline & Reproducibility Package
npx tsx src/experiments/entry-point.ts
```

Executes the full 31-sample evaluation run (`EXP-2026-001`), computes detection/leakage/TCR metrics, runs ablation variants (`EXP-2026-002`), and generates SHA-hashed reproducibility manifests.

```bash
# 3. Run Automated Security Regression Suite
npx tsx src/test/security-regression.ts

# 4. Run Multi-Channel Phase 2 Test Suite (40/40 Tests)
npx tsx src/test/run-phase2.ts
```

### Run Local Interactive Telemetry Dashboard
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to explore the live React Flow topology visualizer, live payload diffing, research evaluation charts, and audit telemetry.

### Build for Production
```bash
npm run build
```

---

## 6. Repository Structure

```
PrivAgentShield/
├── LICENSE                        # MIT License
├── main.tex                       # IEEE Conference Paper LaTeX source
├── ablation_chart.png             # Benchmark ablation trade-off chart
├── latency_chart.png              # Benchmark operational latency distribution chart
├── EXPERIMENT_REPORT.md           # Full empirical evaluation report
├── SECURITY_TEST_REPORT.md        # 23-test security verification report
├── dev/                           # Internal development guides and scripts
├── src/
│   ├── detection/                 # Cascaded 3-tier inspection pipeline
│   ├── lib/
│   │   ├── lri/                   # Taint, Clearance Lattice, Markov Topology & LRI*
│   │   ├── abac/                  # Attribute-Based Access Control policies
│   │   ├── pseudonymization.ts    # Session-consistent surrogate mapping
│   │   └── quarantine.ts          # Edge severing, rollback & audit logging
│   ├── experiments/               # Synthetic dataset, metrics, ablation & runner
│   ├── routes/                    # Interactive telemetry & management views
│   └── test/                      # Regression and benchmark test suites
└── package.json
```

---

## 7. License & Citation

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

```bibtex
@inproceedings{charan2026privagentshield,
  title={PrivAgentShield: A Policy-Aware Runtime Framework for Mitigating Sensitive Data Leakage in Multi-Agent LLM Systems},
  author={Charan, H S and Kruthika, S and Dheeren and Manju, J K and Hussain, Syed Naimatullah},
  booktitle={IEEE Conference Proceedings},
  year={2026}
}
```
