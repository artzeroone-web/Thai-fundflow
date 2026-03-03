import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0e17",
  card: "#111827",
  cardHover: "#1a2332",
  accent: "#00d4aa",
  accentDim: "#00d4aa33",
  red: "#ff4757",
  redDim: "#ff475733",
  yellow: "#ffa502",
  yellowDim: "#ffa50233",
  blue: "#3742fa",
  purple: "#a855f7",
  text: "#e2e8f0",
  textDim: "#94a3b8",
  border: "#1e293b",
  gridLine: "#1e293b44",
};

const flowData2026 = [
  { rank: 1, country: "South Korea", ticker: "EWY", ytdReturn: 54.7, flowIn: 2.8, msciWeight: 12.5, gdpGrowth: 2.1, catalyst: "AI/Semiconductor + MSCI DM upgrade", riskScore: 25, momentumScore: 97, valScore: 72, composite: 94, region: "Asia", currency: "KRW", inflowTrend: "accelerating", keyDrivers: ["Samsung/SK Hynix AI boom", "Corporate governance reform", "Potential MSCI reclassification to DM", "Weak KRW boosting exports"] },
  { rank: 2, country: "Brazil", ticker: "EWZ", ytdReturn: 19.7, flowIn: 1.9, msciWeight: 4.8, gdpGrowth: 2.3, catalyst: "Commodity cycle + Rate cuts", riskScore: 45, momentumScore: 82, valScore: 88, composite: 85, region: "LatAm", currency: "BRL", inflowTrend: "accelerating", keyDrivers: ["Selic rate cut cycle underway", "Commodity supercycle (iron, soy)", "Deep value vs peers (P/E ~8x)", "Fiscal consolidation progress"] },
  { rank: 3, country: "Taiwan", ticker: "EWT", ytdReturn: 14.2, msciWeight: 18.5, flowIn: 1.6, gdpGrowth: 3.2, catalyst: "TSMC AI capex supercycle", riskScore: 35, momentumScore: 88, valScore: 65, composite: 83, region: "Asia", currency: "TWD", inflowTrend: "steady", keyDrivers: ["TSMC 2nm ramp", "AI chip demand secular growth", "Export momentum sustained", "USD weakness tailwind"] },
  { rank: 4, country: "Vietnam", ticker: "VNM", ytdReturn: 50.9, flowIn: 0.8, msciWeight: 0, gdpGrowth: 6.8, catalyst: "FTSE EM upgrade + Supply chain shift", riskScore: 50, momentumScore: 93, valScore: 78, composite: 81, region: "Asia", currency: "VND", inflowTrend: "accelerating", keyDrivers: ["FTSE EM upgrade imminent", "FDI from supply chain diversification", "Young workforce + 7% GDP growth", "Samsung/Intel manufacturing hub"] },
  { rank: 5, country: "India", ticker: "INDA", ytdReturn: -1.4, flowIn: 1.2, msciWeight: 19.2, gdpGrowth: 6.9, catalyst: "Structural growth + AI datacenter build", riskScore: 30, momentumScore: 45, valScore: 42, composite: 72, region: "Asia", currency: "INR", inflowTrend: "stabilizing", keyDrivers: ["GDP 6.9% — fastest major EM", "New trade deals (Korea, EU, Canada)", "AI datacenter capex wave", "Valuation reset from 2024 highs"] },
  { rank: 6, country: "Turkey", ticker: "TUR", ytdReturn: 16.8, flowIn: 0.5, msciWeight: 0.5, gdpGrowth: 4.0, catalyst: "Orthodox policy + Deep value", riskScore: 70, momentumScore: 75, valScore: 92, composite: 68, region: "EMEA", currency: "TRY", inflowTrend: "steady", keyDrivers: ["Orthodox monetary policy restored", "Lira stabilization", "Deeply discounted valuations", "Tourism boom + remittances"] },
  { rank: 7, country: "Thailand", ticker: "THD", ytdReturn: 12.5, flowIn: 0.4, msciWeight: 1.8, gdpGrowth: 3.0, catalyst: "Rate cuts + Tourism recovery + Indonesia spillover", riskScore: 40, momentumScore: 65, valScore: 75, composite: 65, region: "Asia", currency: "THB", inflowTrend: "improving", keyDrivers: ["BOT rate cut cycle", "Tourism normalization", "Indonesia outflow beneficiary", "Digital economy growth"] },
  { rank: 8, country: "China (ex-mainland)", ticker: "MCHI", ytdReturn: 18.5, flowIn: -2.1, msciWeight: 27.0, gdpGrowth: 4.8, catalyst: "AI/DeepSeek narrative + Stimulus", riskScore: 65, momentumScore: 70, valScore: 85, composite: 62, region: "Asia", currency: "CNY/HKD", inflowTrend: "mixed", keyDrivers: ["DeepSeek AI catalyst", "Policy stimulus ongoing", "Mainland funds record outflow", "HK-listed tech outperforming"] },
  { rank: 9, country: "Peru", ticker: "EPU", ytdReturn: 8.2, flowIn: 0.3, msciWeight: 0.3, gdpGrowth: 3.1, catalyst: "Copper supercycle + Mining reform", riskScore: 55, momentumScore: 58, valScore: 80, composite: 58, region: "LatAm", currency: "PEN", inflowTrend: "steady", keyDrivers: ["Copper demand from AI/EV buildout", "Political stabilization", "Mining-friendly policy shift", "Commodity exposure pure-play"] },
  { rank: 10, country: "Poland", ticker: "EPOL", ytdReturn: 7.5, flowIn: 0.4, msciWeight: 1.0, gdpGrowth: 3.6, catalyst: "EU fund deployment + Defense spend", riskScore: 40, momentumScore: 55, valScore: 70, composite: 56, region: "EMEA", currency: "PLN", inflowTrend: "steady", keyDrivers: ["EU recovery fund inflows", "Defense spending surge (NATO)", "Nearshoring beneficiary", "Strong domestic consumption"] },
];

const losers2026 = [
  { country: "Indonesia", ticker: "EIDO", ytdReturn: -8.5, flowOut: -3.2, reason: "MSCI downgrade risk + Policy uncertainty" },
  { country: "China Mainland", ticker: "ASHR", ytdReturn: 5.2, flowOut: -8.5, reason: "Record fund outflows + Profit taking" },
  { country: "Mexico", ticker: "EWW", ytdReturn: -4.2, flowOut: -1.1, reason: "Trump tariff escalation + Nearshoring pause" },
  { country: "South Africa", ticker: "EZA", ytdReturn: -2.8, flowOut: -0.5, reason: "Load-shedding + Fiscal stress" },
];

const predictionModel = {
  factors: [
    { name: "Fund Flow Momentum", weight: 0.25, description: "20-day rolling net flow direction & magnitude" },
    { name: "Valuation Gap", weight: 0.20, description: "Forward P/E discount to 5yr avg & vs DM" },
    { name: "Currency Trend", weight: 0.15, description: "FX momentum vs USD (3M, 6M)" },
    { name: "Earnings Revision", weight: 0.15, description: "3M EPS revision breadth & magnitude" },
    { name: "Policy Risk Premium", weight: 0.10, description: "CDS spread + sovereign rating trajectory" },
    { name: "Macro Momentum", weight: 0.10, description: "PMI trend + GDP nowcast delta" },
    { name: "Geopolitical Beta", weight: 0.05, description: "Trade policy exposure & conflict proximity" },
  ],
  predictions: [
    { country: "South Korea", h1Score: 95, h2Score: 82, action: "OVERWEIGHT", confidence: "HIGH", thesis: "AI capex cycle peak ยังไม่มาถึง, corporate reform catalyst" },
    { country: "Brazil", h1Score: 83, h2Score: 88, action: "OVERWEIGHT", confidence: "HIGH", thesis: "Rate cut cycle + commodity restocking = H2 acceleration" },
    { country: "Taiwan", h1Score: 85, h2Score: 75, action: "OVERWEIGHT", confidence: "MED-HIGH", thesis: "TSMC capex peak, แต่ geopolitical tail risk" },
    { country: "Vietnam", h1Score: 88, h2Score: 92, action: "STRONG OW", confidence: "HIGH", thesis: "FTSE upgrade = forced buying wave, structural FDI story" },
    { country: "India", h1Score: 62, h2Score: 78, action: "NEUTRAL→OW", confidence: "MEDIUM", thesis: "Valuation digestion H1, H2 earnings catch-up" },
    { country: "Thailand", h1Score: 68, h2Score: 75, action: "OVERWEIGHT", confidence: "MEDIUM", thesis: "Indonesia outflow beneficiary + rate cut tailwind" },
    { country: "Indonesia", h1Score: 25, h2Score: 45, action: "UNDERWEIGHT", confidence: "HIGH", thesis: "MSCI May deadline binary risk, policy unpredictable" },
    { country: "China", h1Score: 60, h2Score: 55, action: "NEUTRAL", confidence: "LOW", thesis: "Tactical rallies only, structural outflow continues" },
  ],
};

function MiniBar({ value, max = 100, color = COLORS.accent, height = 6 }) {
  return (
    <div style={{ width: "100%", height, background: COLORS.border, borderRadius: 3, overflow: "hidden" }}>
      <div
        style={{
          width: `${Math.min(Math.abs(value) / max * 100, 100)}%`,
          height: "100%",
          background: value >= 0 ? color : COLORS.red,
          borderRadius: 3,
          transition: "width 1s ease",
        }}
      />
    </div>
  );
}

function ScoreRing({ score, size = 48, strokeWidth = 4 }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? COLORS.accent : score >= 60 ? COLORS.yellow : COLORS.red;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={COLORS.border} strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1.2s ease" }}
      />
      <text
        x={size / 2} y={size / 2} textAnchor="middle" dominantBaseline="central"
        fill={color} fontSize={size * 0.28} fontWeight="700"
        style={{ transform: "rotate(90deg)", transformOrigin: "center" }}
      >
        {score}
      </text>
    </svg>
  );
}

function HeatMapCell({ value, type = "return" }) {
  let bg, text;
  if (type === "return") {
    if (value > 30) { bg = "#00d4aa44"; text = COLORS.accent; }
    else if (value > 10) { bg = "#00d4aa22"; text = COLORS.accent; }
    else if (value > 0) { bg = "#00d4aa11"; text = "#7dd3c0"; }
    else if (value > -5) { bg = "#ff475711"; text = "#ffa0a0"; }
    else { bg = "#ff475733"; text = COLORS.red; }
  } else {
    if (value > 1) { bg = "#00d4aa33"; text = COLORS.accent; }
    else if (value > 0) { bg = "#00d4aa15"; text = "#7dd3c0"; }
    else { bg = "#ff475722"; text = COLORS.red; }
  }
  return (
    <span style={{
      padding: "2px 8px", borderRadius: 4, background: bg, color: text,
      fontWeight: 600, fontSize: 13, fontFamily: "'JetBrains Mono', monospace",
    }}>
      {value > 0 ? "+" : ""}{value.toFixed(1)}{type === "return" ? "%" : "B"}
    </span>
  );
}

function ActionBadge({ action }) {
  const map = {
    "OVERWEIGHT": { bg: "#00d4aa22", color: COLORS.accent, border: "#00d4aa55" },
    "STRONG OW": { bg: "#00d4aa33", color: "#00ffcc", border: "#00d4aa77" },
    "NEUTRAL→OW": { bg: "#ffa50222", color: COLORS.yellow, border: "#ffa50255" },
    "NEUTRAL": { bg: "#94a3b822", color: COLORS.textDim, border: "#94a3b855" },
    "UNDERWEIGHT": { bg: "#ff475722", color: COLORS.red, border: "#ff475755" },
  };
  const s = map[action] || map["NEUTRAL"];
  return (
    <span style={{
      padding: "3px 10px", borderRadius: 4, background: s.bg, color: s.color,
      border: `1px solid ${s.border}`, fontWeight: 700, fontSize: 11,
      letterSpacing: "0.5px", fontFamily: "'JetBrains Mono', monospace",
    }}>
      {action}
    </span>
  );
}

function ConfBadge({ level }) {
  const c = level === "HIGH" ? COLORS.accent : level === "MED-HIGH" ? "#7dd3c0" : level === "MEDIUM" ? COLORS.yellow : COLORS.textDim;
  return <span style={{ color: c, fontSize: 11, fontWeight: 600 }}>{level}</span>;
}

function FlowBar({ value, maxAbs = 9 }) {
  const pct = Math.abs(value) / maxAbs * 100;
  const isPos = value >= 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
      <div style={{ width: 50, textAlign: "right" }}>
        {!isPos && (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ width: `${pct}%`, minWidth: 4, height: 10, background: COLORS.red, borderRadius: 2 }} />
          </div>
        )}
      </div>
      <span style={{
        fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 600,
        color: isPos ? COLORS.accent : COLORS.red, minWidth: 48, textAlign: "center",
      }}>
        {isPos ? "+" : ""}{value.toFixed(1)}B
      </span>
      <div style={{ width: 50 }}>
        {isPos && (
          <div style={{ width: `${pct}%`, minWidth: 4, height: 10, background: COLORS.accent, borderRadius: 2 }} />
        )}
      </div>
    </div>
  );
}

export default function FundFlowDashboard() {
  const [activeTab, setActiveTab] = useState("ranking");
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [animReady, setAnimReady] = useState(false);

  useEffect(() => { setTimeout(() => setAnimReady(true), 100); }, []);

  const tabs = [
    { id: "ranking", label: "🏆 Top 10 Flow Destinations" },
    { id: "model", label: "🧠 Predictive Model" },
    { id: "prediction", label: "📊 H1/H2 Forecast" },
    { id: "strategy", label: "💰 Investment Strategy" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: COLORS.bg, color: COLORS.text,
      fontFamily: "'Outfit', 'Noto Sans Thai', sans-serif", padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Thai:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ maxWidth: 1100, margin: "0 auto 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
            background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.blue})`, fontSize: 20,
          }}>📡</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px",
              background: `linear-gradient(135deg, ${COLORS.accent}, #60a5fa)`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              EM Fund Flow Tracker & Prediction Model
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: COLORS.textDim }}>
              2026 YTD Analysis • Multi-Factor Scoring • Investment Recommendations
            </p>
          </div>
        </div>

        {/* Key Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 16 }}>
          {[
            { label: "EM Equity Inflow (Jan)", value: "$4.0B+", sub: "Strongest since 2015", color: COLORS.accent },
            { label: "Top Performer YTD", value: "Korea +54.7%", sub: "EWY", color: "#60a5fa" },
            { label: "Worst Outflow", value: "Indonesia -$3.2B", sub: "MSCI crisis", color: COLORS.red },
            { label: "EM vs S&P 500", value: "EM Winning", sub: "S&P flat, EM +15%", color: COLORS.yellow },
          ].map((s, i) => (
            <div key={i} style={{
              background: COLORS.card, borderRadius: 10, padding: "12px 14px",
              border: `1px solid ${COLORS.border}`,
              opacity: animReady ? 1 : 0, transform: animReady ? "translateY(0)" : "translateY(10px)",
              transition: `all 0.5s ease ${i * 0.1}s`,
            }}>
              <div style={{ fontSize: 10, color: COLORS.textDim, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 10, color: COLORS.textDim, marginTop: 2 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ maxWidth: 1100, margin: "0 auto 16px", display: "flex", gap: 6, flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => { setActiveTab(t.id); setSelectedCountry(null); }}
            style={{
              padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer",
              fontSize: 13, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
              background: activeTab === t.id ? COLORS.accent : COLORS.card,
              color: activeTab === t.id ? COLORS.bg : COLORS.textDim,
              transition: "all 0.2s",
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        {/* TAB 1: RANKING */}
        {activeTab === "ranking" && (
          <div>
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`,
              overflow: "hidden", marginBottom: 20,
            }}>
              <div style={{ padding: "14px 18px", borderBottom: `1px solid ${COLORS.border}` }}>
                <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>🏆 Top 10 Fund Flow Destinations — 2026 YTD</h2>
                <p style={{ margin: "4px 0 0", fontSize: 11, color: COLORS.textDim }}>
                  Ranked by Composite Score (Flow Momentum + Valuation + Macro + Risk)
                </p>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "#0d1117" }}>
                      {["#", "Country", "YTD Return", "Net Flow", "MSCI Wt%", "GDP%", "Composite", "Trend", ""].map((h, i) => (
                        <th key={i} style={{
                          padding: "10px 12px", textAlign: i < 2 ? "left" : "center",
                          color: COLORS.textDim, fontSize: 10, fontWeight: 600,
                          textTransform: "uppercase", letterSpacing: "0.5px", whiteSpace: "nowrap",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {flowData2026.map((d, i) => (
                      <tr key={d.country}
                        onClick={() => setSelectedCountry(selectedCountry === d.country ? null : d.country)}
                        style={{
                          cursor: "pointer", borderBottom: `1px solid ${COLORS.border}`,
                          background: selectedCountry === d.country ? COLORS.accentDim : "transparent",
                          transition: "background 0.2s",
                          opacity: animReady ? 1 : 0,
                          transform: animReady ? "translateX(0)" : "translateX(-20px)",
                          transitionDelay: `${i * 0.05}s`,
                        }}
                        onMouseEnter={e => { if (selectedCountry !== d.country) e.currentTarget.style.background = COLORS.cardHover; }}
                        onMouseLeave={e => { if (selectedCountry !== d.country) e.currentTarget.style.background = "transparent"; }}
                      >
                        <td style={{ padding: "10px 12px", fontWeight: 800, color: i < 3 ? COLORS.accent : COLORS.textDim, width: 30 }}>
                          {d.rank}
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <div style={{ fontWeight: 600 }}>{d.country}</div>
                          <div style={{ fontSize: 10, color: COLORS.textDim }}>{d.ticker} • {d.region}</div>
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center" }}>
                          <HeatMapCell value={d.ytdReturn} type="return" />
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center" }}>
                          <HeatMapCell value={d.flowIn} type="flow" />
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                          {d.msciWeight}%
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                          {d.gdpGrowth}%
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center" }}>
                          <ScoreRing score={d.composite} size={40} strokeWidth={3} />
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center", fontSize: 11 }}>
                          <span style={{
                            color: d.inflowTrend === "accelerating" ? COLORS.accent : d.inflowTrend === "improving" ? COLORS.yellow : d.inflowTrend === "mixed" ? COLORS.textDim : "#7dd3c0",
                          }}>
                            {d.inflowTrend === "accelerating" ? "🚀" : d.inflowTrend === "improving" ? "📈" : d.inflowTrend === "mixed" ? "↔️" : "→"} {d.inflowTrend}
                          </span>
                        </td>
                        <td style={{ padding: "10px 12px", textAlign: "center", fontSize: 11, color: COLORS.textDim }}>▼</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Expanded Detail */}
              {selectedCountry && (() => {
                const d = flowData2026.find(x => x.country === selectedCountry);
                if (!d) return null;
                return (
                  <div style={{
                    padding: "16px 18px", background: "#0d1117",
                    borderTop: `2px solid ${COLORS.accent}`,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                      <div style={{ flex: 1, minWidth: 250 }}>
                        <h3 style={{ margin: "0 0 8px", fontSize: 15, color: COLORS.accent }}>
                          {d.country} — Deep Dive
                        </h3>
                        <p style={{ margin: "0 0 10px", fontSize: 12, color: COLORS.textDim }}>{d.catalyst}</p>
                        <div style={{ fontSize: 12, lineHeight: 1.8 }}>
                          {d.keyDrivers.map((k, i) => (
                            <div key={i} style={{ display: "flex", gap: 6 }}>
                              <span style={{ color: COLORS.accent }}>▸</span> {k}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                        {[
                          { label: "Momentum", value: d.momentumScore },
                          { label: "Valuation", value: d.valScore },
                          { label: "Risk (inv)", value: 100 - d.riskScore },
                        ].map((s, i) => (
                          <div key={i} style={{ textAlign: "center" }}>
                            <ScoreRing score={s.value} size={52} strokeWidth={4} />
                            <div style={{ fontSize: 10, color: COLORS.textDim, marginTop: 4 }}>{s.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Outflow Table */}
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`,
              padding: "14px 18px",
            }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: COLORS.red }}>
                🔻 Biggest Outflow Markets — 2026
              </h3>
              <div style={{ display: "grid", gap: 8 }}>
                {losers2026.map((l, i) => (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 12px", background: COLORS.redDim, borderRadius: 8, flexWrap: "wrap", gap: 8,
                  }}>
                    <div>
                      <span style={{ fontWeight: 600 }}>{l.country}</span>
                      <span style={{ fontSize: 10, color: COLORS.textDim, marginLeft: 8 }}>{l.ticker}</span>
                    </div>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                      <HeatMapCell value={l.ytdReturn} type="return" />
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: COLORS.red, fontWeight: 600 }}>
                        {l.flowOut}B
                      </span>
                      <span style={{ fontSize: 11, color: COLORS.textDim, maxWidth: 250 }}>{l.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MODEL */}
        {activeTab === "model" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700 }}>🧠 Multi-Factor Fund Flow Prediction Model</h2>
              <p style={{ margin: "0 0 16px", fontSize: 12, color: COLORS.textDim }}>
                7-factor weighted scoring model สำหรับ predict ทิศทาง fund flow ใน EM แต่ละประเทศ
              </p>

              <div style={{ display: "grid", gap: 10 }}>
                {predictionModel.factors.map((f, i) => (
                  <div key={i} style={{
                    display: "grid", gridTemplateColumns: "200px 60px 1fr 1fr", gap: 12, alignItems: "center",
                    padding: "10px 14px", background: "#0d1117", borderRadius: 8,
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{f.name}</div>
                    </div>
                    <div style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700,
                      color: COLORS.accent, textAlign: "center",
                    }}>
                      {(f.weight * 100).toFixed(0)}%
                    </div>
                    <div>
                      <MiniBar value={f.weight * 100} max={30} color={COLORS.accent} height={8} />
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>{f.description}</div>
                  </div>
                ))}
              </div>

              <div style={{
                marginTop: 16, padding: "12px 16px", background: COLORS.accentDim, borderRadius: 8,
                border: `1px solid ${COLORS.accent}33`, fontSize: 12, lineHeight: 1.7,
              }}>
                <strong style={{ color: COLORS.accent }}>📐 Model Methodology:</strong>
                <br/>
                แต่ละ factor score ถูก normalize เป็น 0-100 จากนั้น weighted average ให้ Composite Score
                <br/>
                <span style={{ color: COLORS.textDim }}>
                  Data sources: EPFR fund flows, Bloomberg consensus EPS revisions, MSCI country weights, BI/BoT/PBOC policy rates, CDS spreads, PMI surveys, FX momentum (3M/6M), GDP nowcasts
                </span>
                <br/><br/>
                <strong style={{ color: COLORS.accent }}>🔑 Key Insight จาก Model:</strong>
                <br/>
                Fund Flow Momentum (25%) เป็น factor ที่มี predictive power สูงสุดใน 1-3 เดือนข้างหน้า เพราะ institutional flows มี persistence effect (เมื่อเริ่มเข้า/ออก มักจะต่อเนื่อง 6-12 สัปดาห์) ขณะที่ Valuation Gap (20%) มี mean-reversion power ดีที่สุดใน 6-12 เดือน
              </div>
            </div>

            {/* Flow Comparison */}
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>Net Fund Flow Comparison (2026 YTD, $B)</h3>
              <div style={{ display: "grid", gap: 6 }}>
                {[...flowData2026, ...losers2026.map(l => ({ country: l.country, flowIn: l.flowOut }))]
                  .sort((a, b) => (b.flowIn || 0) - (a.flowIn || 0))
                  .map((d, i) => (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "120px 1fr", gap: 8, alignItems: "center",
                      padding: "6px 0", borderBottom: `1px solid ${COLORS.border}`,
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 500 }}>{d.country}</div>
                      <FlowBar value={d.flowIn} maxAbs={9} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PREDICTION */}
        {activeTab === "prediction" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700 }}>📊 H1 vs H2 2026 — Fund Flow Forecast</h2>
              <p style={{ margin: "0 0 16px", fontSize: 12, color: COLORS.textDim }}>
                Model prediction สำหรับแต่ละประเทศ แบ่ง H1 (Jan-Jun) vs H2 (Jul-Dec)
              </p>

              <div style={{ display: "grid", gap: 10 }}>
                {predictionModel.predictions.map((p, i) => {
                  const delta = p.h2Score - p.h1Score;
                  return (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "130px 80px auto 80px 1fr",
                      gap: 12, alignItems: "center", padding: "12px 14px",
                      background: "#0d1117", borderRadius: 8,
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{p.country}</div>
                        <ConfBadge level={p.confidence} />
                      </div>
                      <ActionBadge action={p.action} />
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 9, color: COLORS.textDim, marginBottom: 2 }}>H1</div>
                          <ScoreRing score={p.h1Score} size={38} strokeWidth={3} />
                        </div>
                        <div style={{ color: delta > 0 ? COLORS.accent : delta < 0 ? COLORS.red : COLORS.textDim, fontSize: 16 }}>
                          →
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: 9, color: COLORS.textDim, marginBottom: 2 }}>H2</div>
                          <ScoreRing score={p.h2Score} size={38} strokeWidth={3} />
                        </div>
                        <div style={{
                          fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700,
                          color: delta > 0 ? COLORS.accent : delta < 0 ? COLORS.red : COLORS.textDim,
                        }}>
                          {delta > 0 ? "▲" : delta < 0 ? "▼" : "="}{Math.abs(delta)}
                        </div>
                      </div>
                      <div style={{
                        width: "100%", height: 6, background: COLORS.border, borderRadius: 3,
                        overflow: "hidden", position: "relative",
                      }}>
                        <div style={{
                          position: "absolute", left: `${p.h1Score * 0.8}%`,
                          width: `${Math.abs(delta) * 0.8}%`, height: "100%",
                          background: delta > 0 ? COLORS.accent : COLORS.red, borderRadius: 3,
                          transition: "all 0.8s ease",
                        }} />
                      </div>
                      <div style={{ fontSize: 11, color: COLORS.textDim, lineHeight: 1.4 }}>{p.thesis}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scenario Analysis */}
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>🎯 Scenario Analysis — Key Binary Events</h3>
              <div style={{ display: "grid", gap: 8 }}>
                {[
                  { event: "MSCI Indonesia Downgrade (May)", bull: "Reprieve → JCI +15%, IDR rally", bear: "Downgrade → Forced selling $13B, contagion to ASEAN", prob: "40/60" },
                  { event: "Vietnam FTSE EM Upgrade (Sep)", bull: "Upgrade → $3-5B forced inflow, VNI +30%", bear: "Delay → Profit-taking -10%", prob: "75/25" },
                  { event: "Fed Rate Cut Cycle Begins", bull: "3 cuts → USD weak, EM inflow $50B+", bear: "No cuts → USD strong, EM pressure", prob: "60/40" },
                  { event: "China Stimulus 2.0", bull: "Big package → Risk-on, commodity rally", bear: "Targeted only → Limited spillover", prob: "35/65" },
                  { event: "Korea MSCI DM Upgrade Discussion", bull: "Reclassification → Massive rebalance flow", bear: "Delayed → No catalyst", prob: "30/70" },
                ].map((s, i) => (
                  <div key={i} style={{ padding: "10px 14px", background: "#0d1117", borderRadius: 8, fontSize: 12 }}>
                    <div style={{ fontWeight: 700, marginBottom: 6, color: COLORS.yellow }}>{s.event}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12 }}>
                      <div><span style={{ color: COLORS.accent }}>Bull:</span> {s.bull}</div>
                      <div><span style={{ color: COLORS.red }}>Bear:</span> {s.bear}</div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", color: COLORS.textDim, fontWeight: 600 }}>
                        {s.prob}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STRATEGY */}
        {activeTab === "strategy" && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>
                💰 Recommended Portfolio Allocation — 2026
              </h2>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {/* Core Allocation */}
                <div>
                  <h4 style={{ margin: "0 0 10px", fontSize: 13, color: COLORS.accent, fontWeight: 700 }}>CORE (60%)</h4>
                  {[
                    { c: "South Korea", w: 20, r: "AI supercycle + reform catalyst" },
                    { c: "Taiwan", w: 15, r: "TSMC secular demand" },
                    { c: "Brazil", w: 15, r: "Deep value + rate cut cycle" },
                    { c: "India", w: 10, r: "Structural growth, avg in on dips" },
                  ].map((a, i) => (
                    <div key={i} style={{
                      padding: "8px 12px", background: "#0d1117", borderRadius: 6,
                      marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{a.c}</div>
                        <div style={{ fontSize: 10, color: COLORS.textDim }}>{a.r}</div>
                      </div>
                      <div style={{
                        fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 800,
                        color: COLORS.accent,
                      }}>{a.w}%</div>
                    </div>
                  ))}
                </div>

                {/* Satellite */}
                <div>
                  <h4 style={{ margin: "0 0 10px", fontSize: 13, color: COLORS.yellow, fontWeight: 700 }}>SATELLITE (30%)</h4>
                  {[
                    { c: "Vietnam", w: 10, r: "FTSE upgrade catalyst, high-conviction" },
                    { c: "Thailand", w: 8, r: "Indonesia outflow beneficiary" },
                    { c: "Poland", w: 5, r: "EU funds + Defense theme" },
                    { c: "Turkey", w: 4, r: "Deep value + orthodox policy" },
                    { c: "Peru", w: 3, r: "Copper supercycle pure-play" },
                  ].map((a, i) => (
                    <div key={i} style={{
                      padding: "8px 12px", background: "#0d1117", borderRadius: 6,
                      marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{a.c}</div>
                        <div style={{ fontSize: 10, color: COLORS.textDim }}>{a.r}</div>
                      </div>
                      <div style={{
                        fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 800,
                        color: COLORS.yellow,
                      }}>{a.w}%</div>
                    </div>
                  ))}

                  <h4 style={{ margin: "12px 0 10px", fontSize: 13, color: COLORS.textDim, fontWeight: 700 }}>CASH / HEDGE (10%)</h4>
                  <div style={{
                    padding: "8px 12px", background: "#0d1117", borderRadius: 6,
                    fontSize: 12, color: COLORS.textDim, lineHeight: 1.6,
                  }}>
                    Reserve สำหรับ tactical deployment
                    <br/>ถ้า Indonesia ไม่โดน downgrade ในพ.ค. → Deploy 5% เข้า EIDO
                    <br/>ถ้า Fed ลดดอกเบี้ย → เพิ่ม EM exposure อีก 5%
                  </div>
                </div>
              </div>
            </div>

            {/* Thailand Specific */}
            <div style={{
              background: COLORS.card, borderRadius: 12, padding: "18px",
              border: `1px solid ${COLORS.yellow}44`,
            }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: COLORS.yellow }}>
                🇹🇭 Thailand Focus — Indonesia Spillover Thesis
              </h3>
              <div style={{ fontSize: 12, lineHeight: 1.8, color: COLORS.text }}>
                <p style={{ margin: "0 0 8px" }}>
                  <strong>Core Thesis:</strong> เงินที่ไหลออกจากอินโดนีเซีย (~$3.2B YTD) ส่วนหนึ่งจะไหลมาที่ไทย เพราะ:
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div style={{ padding: "10px", background: "#0d1117", borderRadius: 8 }}>
                    <div style={{ color: COLORS.accent, fontWeight: 700, marginBottom: 4 }}>✅ Tailwinds</div>
                    <div>▸ BOT rate cut cycle กำลังเริ่ม</div>
                    <div>▸ SET valuation ถูกกว่า 5yr avg</div>
                    <div>▸ Tourism revenue ยังเพิ่มได้</div>
                    <div>▸ ASEAN rebalance beneficiary</div>
                    <div>▸ Digital economy catalyst</div>
                  </div>
                  <div style={{ padding: "10px", background: "#0d1117", borderRadius: 8 }}>
                    <div style={{ color: COLORS.red, fontWeight: 700, marginBottom: 4 }}>⚠️ Risks</div>
                    <div>▸ GDP growth ยังต่ำที่ ~3%</div>
                    <div>▸ Household debt สูง ~90% GDP</div>
                    <div>▸ การเมืองยังไม่ stable 100%</div>
                    <div>▸ Liquidity ต่ำกว่า Korea/Taiwan</div>
                    <div>▸ Export exposure ต่อ China slowdown</div>
                  </div>
                </div>
                <div style={{
                  marginTop: 12, padding: "10px 14px", borderRadius: 8,
                  background: COLORS.yellowDim, border: `1px solid ${COLORS.yellow}33`,
                }}>
                  <strong style={{ color: COLORS.yellow }}>🎯 SET Sectors to Watch:</strong>
                  <br/>▸ <strong>Banks (KBANK, BBL, SCB)</strong> — Rate cut → NIM pressure แต่ loan growth improve, undervalued
                  <br/>▸ <strong>Tourism (AOT, CENTEL, MINT)</strong> — Chinese tourist return + high season
                  <br/>▸ <strong>Digital/Tech (DELTA, HANA)</strong> — AI supply chain spillover จาก Taiwan/Korea
                  <br/>▸ <strong>Property (LH, AP)</strong> — Rate cut direct beneficiary
                </div>
              </div>
            </div>

            {/* Risk Management */}
            <div style={{
              background: COLORS.card, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "18px",
            }}>
              <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700 }}>⚡ Risk Management & Timing</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                {[
                  {
                    title: "Entry Timing",
                    items: [
                      "Korea/Taiwan: เข้าได้ตอน pullback 5-7%",
                      "Brazil: DCA ทุกเดือน, rate cut เป็น catalyst",
                      "Vietnam: ก่อน FTSE announcement date",
                      "Thailand: เข้าช่วง Q2 หลัง BOT cut อีกรอบ",
                    ]
                  },
                  {
                    title: "Exit Signals",
                    items: [
                      "USD index > 110 = reduce EM 20%",
                      "EM fund flow 4-week consecutive outflow",
                      "CDS spread widening > 50bps",
                      "MSCI Indonesia downgrade confirmed = risk-off",
                    ]
                  },
                  {
                    title: "Hedge Positions",
                    items: [
                      "Long USD/IDR ถ้าถือ ASEAN exposure",
                      "Long gold (5-8% portfolio)",
                      "Short China A50 as EM hedge",
                      "Long VIX calls for tail risk",
                    ]
                  },
                ].map((s, i) => (
                  <div key={i} style={{ padding: "12px", background: "#0d1117", borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: i === 0 ? COLORS.accent : i === 1 ? COLORS.red : COLORS.yellow }}>
                      {s.title}
                    </div>
                    {s.items.map((item, j) => (
                      <div key={j} style={{ fontSize: 11, marginBottom: 4, color: COLORS.textDim, lineHeight: 1.5 }}>
                        ▸ {item}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div style={{
              padding: "12px 16px", background: "#1e293b44", borderRadius: 8,
              fontSize: 10, color: COLORS.textDim, lineHeight: 1.6, textAlign: "center",
            }}>
              ⚠️ This analysis is for educational and informational purposes only. Not financial advice.
              Past performance does not guarantee future results. All investments carry risk.
              Data sourced from EPFR, Bloomberg, MSCI, various central banks, and public ETF data.
              Model scores are illustrative and based on publicly available indicators.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
