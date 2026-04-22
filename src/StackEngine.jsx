import { useState, useEffect } from "react";
import { CONFIG, getAffiliateLink } from "./config.js";

const CATEGORIES = {
  goals: {
    title: "What are you optimizing for?",
    subtitle: "Select all that apply",
    multi: true,
    options: [
      { id: "focus", label: "🧠 Razor Focus", desc: "Deep work, flow states, mental clarity" },
      { id: "sleep", label: "🌙 Sleep Quality", desc: "Fall asleep faster, deeper REM, wake refreshed" },
      { id: "energy", label: "⚡ Clean Energy", desc: "Sustained drive without crashes or jitters" },
      { id: "hormones", label: "🔥 Hormonal Health", desc: "Optimize testosterone, libido, vitality" },
      { id: "recovery", label: "💪 Recovery & Repair", desc: "Muscle recovery, joint health, inflammation" },
      { id: "longevity", label: "🧬 Longevity", desc: "Cellular health, anti-aging, disease prevention" },
      { id: "mood", label: "🎯 Mood & Resilience", desc: "Stress tolerance, emotional stability, motivation" },
      { id: "gut", label: "🫁 Gut Health", desc: "Digestion, microbiome, nutrient absorption" },
    ],
  },
  experience: {
    title: "How deep are you in the game?",
    subtitle: "Be honest — this affects dosing",
    multi: false,
    options: [
      { id: "beginner", label: "Just Starting", desc: "Multivitamin is about as far as I've gone" },
      { id: "intermediate", label: "Been Around", desc: "I run a basic stack — creatine, fish oil, magnesium" },
      { id: "advanced", label: "Deep In It", desc: "Peptides, nootropics, I read the studies" },
    ],
  },
  issues: {
    title: "Anything working against you?",
    subtitle: "Select all that apply — helps avoid bad recs",
    multi: true,
    options: [
      { id: "poor_sleep", label: "Bad Sleep", desc: "Trouble falling or staying asleep" },
      { id: "brain_fog", label: "Brain Fog", desc: "Can't think straight, poor recall" },
      { id: "low_energy", label: "Fatigue", desc: "Dragging through the day" },
      { id: "stress", label: "High Stress", desc: "Constantly wired or anxious" },
      { id: "digestion", label: "Gut Issues", desc: "Bloating, irregularity, food sensitivities" },
      { id: "inflammation", label: "Aches & Pain", desc: "Joint pain, chronic inflammation" },
      { id: "low_libido", label: "Low Drive", desc: "Libido, motivation, or both" },
      { id: "none", label: "Nothing Major", desc: "Just want to optimize from a good baseline" },
    ],
  },
  diet: {
    title: "How do you eat?",
    subtitle: "This affects what you're likely deficient in",
    multi: false,
    options: [
      { id: "standard", label: "Standard", desc: "Mix of everything, not super strict" },
      { id: "high_protein", label: "High Protein", desc: "Meat-heavy, lifting-focused diet" },
      { id: "plant_based", label: "Plant-Based", desc: "Vegetarian or vegan" },
      { id: "keto", label: "Low Carb / Keto", desc: "Fat-adapted, minimal carbs" },
    ],
  },
  age: {
    title: "Age bracket?",
    subtitle: "Physiology shifts — your stack should too",
    multi: false,
    options: [
      { id: "18-25", label: "18–25", desc: "Peak natural hormone production" },
      { id: "26-35", label: "26–35", desc: "Optimization phase" },
      { id: "36-45", label: "36–45", desc: "Decline prevention starts here" },
      { id: "46+", label: "46+", desc: "Active longevity protocol territory" },
    ],
  },
};

const STEP_ORDER = ["goals", "experience", "issues", "diet", "age"];

// ---- COMPONENTS ----

function ProgressBar({ current, total }) {
  return (
    <div style={{ display: "flex", gap: "6px", marginBottom: "32px" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: "3px",
            borderRadius: "2px",
            background: i <= current ? CONFIG.ACCENT_COLOR : "rgba(255,255,255,0.1)",
            transition: "background 0.4s ease",
          }}
        />
      ))}
    </div>
  );
}

function OptionCard({ option, selected, onClick, multi }) {
  const isSelected = multi ? selected?.includes(option.id) : selected === option.id;
  return (
    <button
      onClick={() => onClick(option.id)}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "4px",
        padding: "16px 20px",
        border: isSelected ? `1.5px solid ${CONFIG.ACCENT_COLOR}` : "1.5px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
        background: isSelected ? "rgba(200,245,71,0.06)" : "rgba(255,255,255,0.02)",
        cursor: "pointer",
        transition: "all 0.2s ease",
        textAlign: "left",
        width: "100%",
      }}
    >
      <span
        style={{
          fontSize: "15px",
          fontWeight: 600,
          color: isSelected ? CONFIG.ACCENT_COLOR : "#e8e8e8",
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        {option.label}
      </span>
      <span
        style={{
          fontSize: "13px",
          color: "rgba(255,255,255,0.4)",
          fontFamily: "'DM Sans', sans-serif",
          lineHeight: 1.4,
        }}
      >
        {option.desc}
      </span>
    </button>
  );
}

function QuizStep({ stepKey, answers, setAnswers, onNext, onBack, stepIndex }) {
  const step = CATEGORIES[stepKey];
  const current = answers[stepKey];

  function handleSelect(id) {
    if (step.multi) {
      if (id === "none") {
        setAnswers((prev) => ({ ...prev, [stepKey]: ["none"] }));
        return;
      }
      const prev = current || [];
      const filtered = prev.filter((x) => x !== "none");
      const next = filtered.includes(id) ? filtered.filter((x) => x !== id) : [...filtered, id];
      setAnswers((prev2) => ({ ...prev2, [stepKey]: next }));
    } else {
      setAnswers((prev) => ({ ...prev, [stepKey]: id }));
    }
  }

  const canProceed = step.multi ? current && current.length > 0 : !!current;

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      <ProgressBar current={stepIndex} total={STEP_ORDER.length} />
      <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#f0f0f0", margin: "0 0 6px 0", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3 }}>
        {step.title}
      </h2>
      <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.35)", margin: "0 0 28px 0", fontFamily: "'DM Sans', sans-serif" }}>
        {step.subtitle}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "32px" }}>
        {step.options.map((opt) => (
          <OptionCard key={opt.id} option={opt} selected={current} onClick={handleSelect} multi={step.multi} />
        ))}
      </div>
      <div style={{ display: "flex", gap: "12px" }}>
        {stepIndex > 0 && (
          <button
            onClick={onBack}
            style={{
              padding: "12px 24px",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
              background: "transparent",
              color: "rgba(255,255,255,0.5)",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Back
          </button>
        )}
        <button
          onClick={onNext}
          disabled={!canProceed}
          style={{
            flex: 1,
            padding: "14px 24px",
            border: "none",
            borderRadius: "8px",
            background: canProceed ? CONFIG.ACCENT_COLOR : "rgba(255,255,255,0.05)",
            color: canProceed ? "#0a0a0a" : "rgba(255,255,255,0.2)",
            fontSize: "15px",
            fontWeight: 700,
            cursor: canProceed ? "pointer" : "not-allowed",
            fontFamily: "'DM Sans', sans-serif",
            transition: "all 0.2s ease",
          }}
        >
          {stepIndex === STEP_ORDER.length - 1 ? "Build My Stack →" : "Continue →"}
        </button>
      </div>
    </div>
  );
}

function LoadingScreen() {
  const [dots, setDots] = useState("");
  const [phase, setPhase] = useState(0);
  const phases = [
    "analyzing your profile",
    "cross-referencing research",
    "checking interactions",
    "optimizing dosing protocol",
    "building your stack",
  ];

  useEffect(() => {
    const dotTimer = setInterval(() => setDots((d) => (d.length >= 3 ? "" : d + ".")), 400);
    const phaseTimer = setInterval(() => setPhase((p) => Math.min(p + 1, phases.length - 1)), 2200);
    return () => {
      clearInterval(dotTimer);
      clearInterval(phaseTimer);
    };
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "400px", gap: "24px" }}>
      <div
        style={{
          width: "48px",
          height: "48px",
          border: "3px solid rgba(200,245,71,0.15)",
          borderTop: `3px solid ${CONFIG.ACCENT_COLOR}`,
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.5)", fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.02em" }}>
        {phases[phase]}
        {dots}
      </p>
    </div>
  );
}

function SupplementCard({ supplement, index }) {
  const link = getAffiliateLink(supplement.name);
  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "14px",
        padding: "20px 22px",
        background: "rgba(255,255,255,0.02)",
        animation: `fadeIn 0.4s ease ${index * 0.08}s both`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: CONFIG.ACCENT_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>
            {supplement.name}
          </h3>
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", fontFamily: "'JetBrains Mono', monospace" }}>
            {supplement.dose} · {supplement.timing}
          </span>
        </div>
        <span
          style={{
            fontSize: "11px",
            padding: "4px 10px",
            borderRadius: "20px",
            background: supplement.priority === "core" ? "rgba(200,245,71,0.12)" : supplement.priority === "recommended" ? "rgba(255,180,50,0.1)" : "rgba(255,255,255,0.04)",
            color: supplement.priority === "core" ? CONFIG.ACCENT_COLOR : supplement.priority === "recommended" ? "#ffb432" : "rgba(255,255,255,0.35)",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {supplement.priority}
        </span>
      </div>
      <p style={{ margin: "0 0 14px 0", fontSize: "13.5px", color: "rgba(255,255,255,0.55)", lineHeight: 1.55, fontFamily: "'DM Sans', sans-serif" }}>
        {supplement.reason}
      </p>
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "inline-block",
          padding: "8px 16px",
          borderRadius: "6px",
          background: "rgba(200,245,71,0.08)",
          color: CONFIG.ACCENT_COLOR,
          fontSize: "12px",
          fontWeight: 600,
          textDecoration: "none",
          fontFamily: "'JetBrains Mono', monospace",
          letterSpacing: "0.02em",
          border: "1px solid rgba(200,245,71,0.15)",
          transition: "all 0.2s ease",
        }}
      >
        GET THIS →
      </a>
    </div>
  );
}

function ResultsScreen({ result, onReset }) {
  let parsed = null;
  try {
    parsed = typeof result === "string" ? JSON.parse(result) : result;
  } catch {
    return (
      <div style={{ textAlign: "center", padding: "40px 0" }}>
        <p style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'DM Sans', sans-serif" }}>Something went wrong. Try again.</p>
        <button onClick={onReset} style={{ marginTop: "16px", padding: "12px 24px", border: `1px solid rgba(200,245,71,0.3)`, borderRadius: "8px", background: "transparent", color: CONFIG.ACCENT_COLOR, fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
          Start Over
        </button>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <div style={{ marginBottom: "32px" }}>
        <p style={{ fontSize: "12px", color: CONFIG.ACCENT_COLOR, fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 8px 0" }}>
          Your Personalized Protocol
        </p>
        <h2 style={{ fontSize: "26px", fontWeight: 700, color: "#f0f0f0", margin: "0 0 12px 0", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>
          {parsed.stack_name || "Your Stack"}
        </h2>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, margin: 0 }}>
          {parsed.overview}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
        {parsed.supplements?.map((s, i) => (
          <SupplementCard key={i} supplement={s} index={i} />
        ))}
      </div>

      {parsed.timing_protocol && (
        <div style={{ border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "20px 22px", background: "rgba(255,255,255,0.02)", marginBottom: "32px" }}>
          <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 700, color: CONFIG.ACCENT_COLOR, fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            ⏱ Daily Protocol
          </h3>
          {Object.entries(parsed.timing_protocol).map(([time, items], i) => (
            <div key={i} style={{ marginBottom: i < Object.entries(parsed.timing_protocol).length - 1 ? "12px" : 0 }}>
              <span style={{ fontSize: "13px", fontWeight: 600, color: "rgba(255,255,255,0.7)", fontFamily: "'JetBrains Mono', monospace" }}>
                {time}
              </span>
              <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
                {Array.isArray(items) ? items.join(", ") : items}
              </p>
            </div>
          ))}
        </div>
      )}

      {parsed.warnings && (
        <div style={{ border: "1px solid rgba(255,100,100,0.15)", borderRadius: "14px", padding: "18px 22px", background: "rgba(255,100,100,0.03)", marginBottom: "32px" }}>
          <p style={{ margin: 0, fontSize: "13px", color: "rgba(255,150,150,0.7)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>
            ⚠️ {parsed.warnings}
          </p>
        </div>
      )}

      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5, marginBottom: "24px" }}>
        This is not medical advice. Consult a healthcare professional before starting any supplement protocol. Individual responses vary. Links may earn a commission — this helps keep the tool free.
      </p>

      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={onReset}
          style={{
            flex: 1,
            padding: "14px 24px",
            border: `1.5px solid ${CONFIG.ACCENT_COLOR}`,
            borderRadius: "8px",
            background: "transparent",
            color: CONFIG.ACCENT_COLOR,
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          ↻ Build Another Stack
        </button>
      </div>
    </div>
  );
}

// ---- MAIN APP ----

export default function StackEngine() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function generateStack() {
    setLoading(true);
    setError(null);

    const goalLabels = (answers.goals || []).map((id) => CATEGORIES.goals.options.find((o) => o.id === id)?.label).filter(Boolean);
    const issueLabels = (answers.issues || []).map((id) => CATEGORIES.issues.options.find((o) => o.id === id)?.label).filter(Boolean);
    const expLabel = CATEGORIES.experience.options.find((o) => o.id === answers.experience)?.label;
    const dietLabel = CATEGORIES.diet.options.find((o) => o.id === answers.diet)?.label;
    const ageLabel = CATEGORIES.age.options.find((o) => o.id === answers.age)?.label;

    const prompt = `You are a world-class supplement and biohacking advisor. A user has completed an intake quiz. Based on their answers, create a personalized supplement stack.

USER PROFILE:
- Goals: ${goalLabels.join(", ")}
- Experience level: ${expLabel}
- Current issues: ${issueLabels.join(", ")}
- Diet: ${dietLabel}
- Age: ${ageLabel}

RULES:
- For beginners: max 5 supplements, stick to well-researched basics
- For intermediate: 6-8 supplements, can include moderate nootropics
- For advanced: 8-12 supplements, can include peptides, research compounds
- Always include dosing in mg/mcg and timing
- Flag any interactions or contraindications
- Be specific on forms (e.g., "Magnesium L-Threonate" not just "Magnesium")
- Each supplement must have a clear reason tied to their goals/issues

Respond ONLY with valid JSON, no markdown backticks, no preamble. Use this exact structure:
{
  "stack_name": "A short memorable name for this stack",
  "overview": "2-3 sentence personalized summary of what this stack does for them",
  "supplements": [
    {
      "name": "Supplement Name (specific form)",
      "dose": "dosage with unit",
      "timing": "when to take it",
      "priority": "core|recommended|optional",
      "reason": "1-2 sentences on why this is in their stack specifically"
    }
  ],
  "timing_protocol": {
    "Morning (fasted)": ["supplement names"],
    "With breakfast": ["supplement names"],
    "Afternoon": ["supplement names"],
    "Evening / before bed": ["supplement names"]
  },
  "warnings": "Any interactions, contraindications, or important notes. Null if none."
}`;

    try {
      const response = await fetch(CONFIG.API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error("API error:", response.status, errBody);
        setError(`Something went wrong (${response.status}). Please try again.`);
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (data.error) {
        console.error("API error:", data.error);
        setError("AI service error. Please try again.");
        setLoading(false);
        return;
      }

      const text = data.text || "";
      if (!text) {
        setError("Got an empty response. Please try again.");
        setLoading(false);
        return;
      }

      const clean = text.replace(/```json|```/g, "").trim();
      let parsed;
      try {
        parsed = JSON.parse(clean);
      } catch {
        console.error("JSON parse failed:", clean.slice(0, 300));
        setError("Invalid response format. Please try again.");
        setLoading(false);
        return;
      }

      setResult(parsed);
    } catch (err) {
      console.error("Network error:", err);
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleNext() {
    if (step < STEP_ORDER.length - 1) {
      setStep(step + 1);
    } else {
      setStep(STEP_ORDER.length);
      generateStack();
    }
  }

  function handleBack() {
    if (step > 0) setStep(step - 1);
  }

  function handleReset() {
    setStep(-1);
    setAnswers({});
    setResult(null);
    setError(null);
    setLoading(false);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: CONFIG.BG_COLOR,
        color: "#f0f0f0",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        * { box-sizing: border-box; }
        body { margin: 0; background: ${CONFIG.BG_COLOR}; }
        button:hover { filter: brightness(1.1); }
        a:hover { filter: brightness(1.2); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>

      <div style={{ maxWidth: "520px", margin: "0 auto", padding: "40px 20px 60px" }}>
        {/* Header */}
        <div style={{ marginBottom: "40px", textAlign: step === -1 ? "center" : "left" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: step === -1 ? "center" : "flex-start", marginBottom: "4px" }}>
            <span style={{ fontSize: "11px", fontFamily: "'JetBrains Mono', monospace", color: CONFIG.ACCENT_COLOR, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600 }}>
              {CONFIG.BRAND_NAME}
            </span>
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.15)" }}>×</span>
            <span style={{ fontSize: "11px", fontFamily: "'JetBrains Mono', monospace", color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              {CONFIG.TOOL_NAME}
            </span>
          </div>
        </div>

        {/* Landing */}
        {step === -1 && (
          <div style={{ textAlign: "center", animation: "fadeIn 0.5s ease" }}>
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(200,245,71,0.15), rgba(200,245,71,0.03))",
                border: "1px solid rgba(200,245,71,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 28px",
                fontSize: "32px",
              }}
            >
              ⚗️
            </div>
            <h1 style={{ fontSize: "32px", fontWeight: 700, lineHeight: 1.15, margin: "0 0 14px 0", fontFamily: "'DM Sans', sans-serif" }}>
              Build your
              <br />
              <span style={{ color: CONFIG.ACCENT_COLOR }}>personalized stack</span>
            </h1>
            <p style={{ fontSize: "15px", color: "rgba(255,255,255,0.4)", lineHeight: 1.6, margin: "0 0 36px 0", maxWidth: "380px", marginLeft: "auto", marginRight: "auto" }}>
              Answer 5 quick questions. Get a research-backed supplement protocol tailored to your goals, body, and experience level.
            </p>
            <button
              onClick={() => setStep(0)}
              style={{
                padding: "16px 48px",
                border: "none",
                borderRadius: "10px",
                background: CONFIG.ACCENT_COLOR,
                color: "#0a0a0a",
                fontSize: "16px",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                transition: "all 0.2s ease",
              }}
            >
              Start →
            </button>
            <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.15)", marginTop: "24px", fontFamily: "'JetBrains Mono', monospace" }}>
              powered by ai · not medical advice
            </p>
          </div>
        )}

        {/* Quiz */}
        {step >= 0 && step < STEP_ORDER.length && (
          <QuizStep stepKey={STEP_ORDER[step]} answers={answers} setAnswers={setAnswers} onNext={handleNext} onBack={handleBack} stepIndex={step} />
        )}

        {/* Loading */}
        {step === STEP_ORDER.length && loading && <LoadingScreen />}

        {/* Error */}
        {error && !loading && (
          <div style={{ textAlign: "center", padding: "40px 0", animation: "fadeIn 0.3s ease" }}>
            <p style={{ color: "rgba(255,150,150,0.7)", fontFamily: "'DM Sans', sans-serif", marginBottom: "16px" }}>{error}</p>
            <button
              onClick={() => {
                setError(null);
                generateStack();
              }}
              style={{ padding: "12px 24px", border: `1px solid rgba(200,245,71,0.3)`, borderRadius: "8px", background: "transparent", color: CONFIG.ACCENT_COLOR, fontSize: "14px", fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Results */}
        {result && !loading && <ResultsScreen result={result} onReset={handleReset} />}

        {/* Footer */}
        <div style={{ marginTop: "60px", textAlign: "center", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "24px" }}>
          <a href={CONFIG.THREADS_URL} target="_blank" rel="noopener noreferrer" style={{ fontSize: "12px", color: "rgba(255,255,255,0.25)", textDecoration: "none", fontFamily: "'JetBrains Mono', monospace" }}>
            follow @uncledose
          </a>
        </div>
      </div>
    </div>
  );
}
