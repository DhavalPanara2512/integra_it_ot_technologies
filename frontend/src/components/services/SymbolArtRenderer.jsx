import { useId } from "react";

export const initialSimState = {
  pie: "donut",
  pieTick: 0,
  gauge: 84.5,
  gaugeSweep: "360",
  alarm: "all",
  manualMode: "modified",
  manualVal1: "115.25",
  manualVal2: "14.28",
  manualSyncedTs1: "",
  manualSyncedTs2: "",
  manualAutoOn: false,
  histMode: "hourly",
  histLine: true,
  histStep: 0,
  histSeries: [
    { h1: [60, 24, 51], h2: [40, 12, 32], h3: [54, 31, 43], h4: [82, 25, 35], c1: "14.08", sA: [50, 15, 35], sB: [82, 28, 48] },
    { h1: [66, 28, 49], h2: [45, 16, 36], h3: [59, 33, 47], h4: [88, 29, 39], c1: "16.42", sA: [55, 18, 38], sB: [89, 31, 52] },
    { h1: [58, 22, 54], h2: [42, 14, 30], h3: [51, 29, 41], h4: [79, 23, 33], c1: "13.25", sA: [47, 14, 33], sB: [84, 27, 46] },
  ],
  tagTab: "pitag",
  tagSaved: false,
  tagStep: 0,
  tagRows: [
    { name: "Test_PI_TAG.Dryer_Temp", desc: "Dryer Temperature", comp: "0.2", exc: "0.1", afName: "Inlet Temperature", afRef: "PI Point", afTag: "\\\\PI-SRV\\Dryer_Temp" },
    { name: "Test_PI_TAG.Dryer_Zone2_PV", desc: "Dryer Zone-2 Temp", comp: "0.35", exc: "0.15", afName: "Zone-2 Outlet Temp", afRef: "Formula", afTag: "\\\\PI-SRV\\Dryer_Z2_PV" },
    { name: "Test_PI_TAG.Kiln_Inlet_PV", desc: "Kiln Inlet Temp", comp: "0.5", exc: "0.2", afName: "Kiln Feed Temp", afRef: "PI Point", afTag: "\\\\PI-SRV\\Kiln_Inlet_PV" },
  ],
  tankGeom: "all",
  tankPct: 45.8,
  equipModel: "all",
  equipRun: true,
  reportView: "all",
  reportStep: 0,
  efView: "all",
  efStep: 0,
};

export function playAlarmBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Ignore Web Audio restrictions when blocked by browser autoplay policy
  }
}

export function formatManualNow() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dd = String(d.getDate()).padStart(2, "0");
  const mmm = months[d.getMonth()];
  const yyyy = d.getFullYear();
  let hr = d.getHours();
  const min = String(d.getMinutes()).padStart(2, "0");
  const sec = String(d.getSeconds()).padStart(2, "0");
  const ampm = hr >= 12 ? "PM" : "AM";
  hr = hr % 12 || 12;
  const hh = String(hr).padStart(2, "0");
  return `${dd}-${mmm}-${yyyy} ${hh}:${min}:${sec} ${ampm}`;
}

export default function SymbolArtRenderer({ type, simState, interactive = false }) {
  const uid = useId().replace(/:/g, "");

  // 1. PIE / DONUT / HALF-DONUT
  if (type === "pie") {
    const mode = simState.pie;
    const pTick = simState.pieTick || 0;
    const vals = [
      { v1: 82.2, v3: 18.33, v5: 55.5 },
      { v1: 94.6, v3: 21.4, v5: 48.8 },
      { v1: 76.4, v3: 24.1, v5: 61.5 },
    ][pTick % 3];
    const tot = (vals.v1 + vals.v3 + vals.v5).toFixed(2);
    const p1 = ((vals.v1 / parseFloat(tot)) * 100).toFixed(1);
    const p3 = ((vals.v3 / parseFloat(tot)) * 100).toFixed(1);
    const p5 = (100 - parseFloat(p1) - parseFloat(p3)).toFixed(1);

    if (mode === "half") {
      return (
        <svg viewBox="0 0 320 164" className="w-full h-full select-none">
          <g transform="translate(160,98)">
            <path d="M -64 0 A 64 64 0 0 1 11 -63" fill="none" stroke="#24ff00" strokeWidth="25" />
            <path d="M 11 -63 A 64 64 0 0 1 34 -54" fill="none" stroke="#f6cf46" strokeWidth="25" />
            <path d="M 34 -54 A 64 64 0 0 1 64 0" fill="none" stroke="#b654cf" strokeWidth="25" />
            <text y="-12" fill="#f7c61e" textAnchor="middle" fontSize="17" fontWeight="bold" fontFamily="monospace">
              {tot}
            </text>
            <text y="4" fill="#9ec0d8" textAnchor="middle" fontSize="7.8" fontWeight="bold">
              HALF-DONUT TOTAL
            </text>
          </g>
          <rect x="8" y="128" width="304" height="24" rx="8" fill="#14171c" stroke="#2f3540" />
          <rect x="16" y="135" width="10" height="10" rx="2.5" fill="#24ff00" />
          <text x="30" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
            ABC 1 <tspan fill="#b0bac5" fontWeight="normal">{vals.v1.toFixed(2)} ({p1}%)</tspan>
          </text>
          <rect x="115" y="135" width="10" height="10" rx="2.5" fill="#f6cf46" />
          <text x="129" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
            ABC 3 <tspan fill="#b0bac5" fontWeight="normal">{vals.v3.toFixed(2)} ({p3}%)</tspan>
          </text>
          <rect x="213" y="135" width="10" height="10" rx="2.5" fill="#b654cf" />
          <text x="227" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
            ABC 5 <tspan fill="#b0bac5" fontWeight="normal">{vals.v5.toFixed(2)} ({p5}%)</tspan>
          </text>
        </svg>
      );
    }

    const sw = mode === "pie" ? 48 : 22;
    const rad = mode === "pie" ? 24 : 36;
    const circ = 2 * Math.PI * rad;
    const s1 = circ * (parseFloat(p1) / 100);
    const s2 = circ * (parseFloat(p3) / 100);
    const s3 = circ * (parseFloat(p5) / 100);

    return (
      <svg viewBox="0 0 320 164" className="w-full h-full select-none">
        <g transform="translate(160,64)">
          <circle r={rad} fill="none" stroke="#24ff00" strokeWidth={sw} strokeDasharray={`${s1.toFixed(1)} ${circ.toFixed(1)}`} transform="rotate(-90)" />
          <circle r={rad} fill="none" stroke="#f6cf46" strokeWidth={sw} strokeDasharray={`${s2.toFixed(1)} ${circ.toFixed(1)}`} strokeDashoffset={(-s1).toFixed(1)} transform="rotate(-90)" />
          <circle r={rad} fill="none" stroke="#b654cf" strokeWidth={sw} strokeDasharray={`${s3.toFixed(1)} ${circ.toFixed(1)}`} strokeDashoffset={(-(s1 + s2)).toFixed(1)} transform="rotate(-90)" />
          {mode === "donut" && (
            <>
              <circle r="24" fill="#242424" />
              <text y="5" fill="#f7c61e" textAnchor="middle" fontSize="14.5" fontWeight="bold" fontFamily="monospace">
                {tot}
              </text>
            </>
          )}
          <text x="36" y="-4" fill="#fff" textAnchor="middle" fontSize="7.2" fontWeight="bold" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>ABC 1</text>
          <text x="36" y="4.5" fill="#fff" textAnchor="middle" fontSize="6.8" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>{vals.v1.toFixed(2)}</text>
          <text x="36" y="13" fill="#00f0ff" textAnchor="middle" fontSize="6.8" fontWeight="bold" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>{p1}%</text>
          <text x="-36" y="-7" fill="#fff" textAnchor="middle" fontSize="7.2" fontWeight="bold" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>ABC 5</text>
          <text x="-36" y="1.5" fill="#fff" textAnchor="middle" fontSize="6.8" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>{vals.v5.toFixed(2)}</text>
          <text x="-36" y="10" fill="#00f0ff" textAnchor="middle" fontSize="6.8" fontWeight="bold" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>{p5}%</text>
          <text x="-14" y="38" fill="#fff" textAnchor="middle" fontSize="6.8" fontWeight="bold" style={{ paintOrder: "stroke", stroke: "#14171c", strokeWidth: "2px" }}>{p3}%</text>
        </g>
        <rect x="8" y="128" width="304" height="24" rx="8" fill="#14171c" stroke="#2f3540" />
        <rect x="16" y="135" width="10" height="10" rx="2.5" fill="#24ff00" />
        <text x="30" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
          ABC 1 <tspan fill="#b0bac5" fontWeight="normal">{vals.v1.toFixed(2)} ({p1}%)</tspan>
        </text>
        <rect x="115" y="135" width="10" height="10" rx="2.5" fill="#f6cf46" />
        <text x="129" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
          ABC 3 <tspan fill="#b0bac5" fontWeight="normal">{vals.v3.toFixed(2)} ({p3}%)</tspan>
        </text>
        <rect x="213" y="135" width="10" height="10" rx="2.5" fill="#b654cf" />
        <text x="227" y="143" fill="#f3f6fa" fontSize="7.3" fontWeight="bold">
          ABC 5 <tspan fill="#b0bac5" fontWeight="normal">{vals.v5.toFixed(2)} ({p5}%)</tspan>
        </text>
      </svg>
    );
  }

  // 2. MULTI-ZONE RADIAL GAUGE
  if (type === "gauge") {
    const val = simState.gauge;
    const sweepMode = simState.gaugeSweep;
    const pColor = val < 30 ? "#ff3b3b" : val < 70 ? "#ffbe0b" : "#1be348";
    const toXY = (degAngle, rad) => {
      const a = (degAngle * Math.PI) / 180;
      return [(rad * Math.cos(a)).toFixed(2), (rad * Math.sin(a)).toFixed(2)];
    };

    if (sweepMode === "360") {
      const R = 71;
      const [x0, y0] = toXY(270, R);
      const [x30, y30] = toXY(378, R);
      const [x70, y70] = toXY(162, R);
      const needleRot = (val / 100) * 360;
      const dialGradId = `roundDialBg_${uid}`;

      return (
        <svg viewBox="0 0 300 196" className="w-full h-full select-none">
          <defs>
            <radialGradient id={dialGradId} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#272e3a" />
              <stop offset="82%" stopColor="#191e26" />
              <stop offset="100%" stopColor="#11151b" />
            </radialGradient>
          </defs>
          <g transform="translate(150,98)">
            <circle r="89" fill="#12161d" stroke="#3b495e" strokeWidth="2" />
            <circle r="83" fill={`url(#${dialGradId})`} stroke="#263142" strokeWidth="1" />
            <path d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x30} ${y30}`} fill="none" stroke="#ff333b" strokeWidth="11" />
            <path d={`M ${x30} ${y30} A ${R} ${R} 0 0 1 ${x70} ${y70}`} fill="none" stroke="#ffbe0b" strokeWidth="11" />
            <path d={`M ${x70} ${y70} A ${R} ${R} 0 0 1 ${x0} ${y0}`} fill="none" stroke="#1be348" strokeWidth="11" />
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => {
              const ang = 270 + (v / 100) * 360;
              const [tx1, ty1] = toXY(ang, 65.5);
              const [tx2, ty2] = toXY(ang, 76.5);
              return <line key={v} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#161a22" strokeWidth="1.8" />;
            })}
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((v) => {
              const ang = 270 + (v / 100) * 360;
              const [lx, ly] = toXY(ang, 52.5);
              return (
                <text key={v} x={lx} y={(parseFloat(ly) + 3).toFixed(1)} fill="#dbeafe" fontSize="8.6" fontWeight="600" textAnchor="middle" fontFamily="monospace">
                  {v}
                </text>
              );
            })}
            <text y="-21" fill="#8fb7d2" fontSize="7.8" fontWeight="700" textAnchor="middle" letterSpacing="1.4">
              OEE %
            </text>
            <g transform={`rotate(${needleRot.toFixed(1)})`}>
              <polygon points="0,7 -3.4,0 0,-41 3.4,0" fill={pColor} />
            </g>
            <circle r="7" fill="#1e242e" stroke="#64748b" strokeWidth="1.5" />
            <circle r="3.8" fill={pColor} />
            <text y="25" fill="#ffffff" fontSize="13.5" fontWeight="700" textAnchor="middle" fontFamily="monospace">
              {val.toFixed(1)}%
            </text>
          </g>
        </svg>
      );
    }

    if (sweepMode === "180") {
      const R = 64;
      const [x0, y0] = toXY(180, R);
      const [x30, y30] = toXY(234, R);
      const [x70, y70] = toXY(306, R);
      const [x100, y100] = toXY(360, R);
      const needleRot = -90 + (val / 100) * 180;
      return (
        <svg viewBox="0 0 300 196" className="w-full h-full select-none">
          <g transform="translate(150,126)">
            <path d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x30} ${y30}`} fill="none" stroke="#ff333b" strokeWidth="13" strokeLinecap="round" />
            <path d={`M ${x30} ${y30} A ${R} ${R} 0 0 1 ${x70} ${y70}`} fill="none" stroke="#ffbe0b" strokeWidth="13" strokeLinecap="round" />
            <path d={`M ${x70} ${y70} A ${R} ${R} 0 0 1 ${x100} ${y100}`} fill="none" stroke="#1be348" strokeWidth="13" strokeLinecap="round" />
            {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => {
              const ang = 180 + (v / 100) * 180;
              const [tx1, ty1] = toXY(ang, 59);
              const [tx2, ty2] = toXY(ang, 69);
              return <line key={v} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />;
            })}
            <text x="-76" y="4" fill="#e2e8f0" fontSize="9.5" fontWeight="600" textAnchor="end">0</text>
            <text x="0" y="-77" fill="#e2e8f0" fontSize="9.5" fontWeight="600" textAnchor="middle">50</text>
            <text x="76" y="4" fill="#e2e8f0" fontSize="9.5" fontWeight="600" textAnchor="start">100</text>
            <g transform={`rotate(${needleRot.toFixed(1)})`}>
              <polygon points="0,4 -4,0 0,-51 4,0" fill={pColor} />
              <circle r="5.5" fill={pColor} />
            </g>
            <text y="28" fill="#ffffff" fontSize="20" fontWeight="700" textAnchor="middle" fontFamily="monospace">
              {val.toFixed(1)}%
            </text>
            <text y="46" fill="#8fb7d2" fontSize="10" fontWeight="600" textAnchor="middle">
              180° Half-Dial
            </text>
          </g>
        </svg>
      );
    }

    // 270 degree dial
    const R = 60;
    const [x0, y0] = toXY(135, R);
    const [x30, y30] = toXY(216, R);
    const [x70, y70] = toXY(324, R);
    const [x100, y100] = toXY(405, R);
    const needleRot = -135 + (val / 100) * 270;
    return (
      <svg viewBox="0 0 300 196" className="w-full h-full select-none">
        <g transform="translate(150,104)">
          <path d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x30} ${y30}`} fill="none" stroke="#ff333b" strokeWidth="12" strokeLinecap="round" />
          <path d={`M ${x30} ${y30} A ${R} ${R} 0 0 1 ${x70} ${y70}`} fill="none" stroke="#ffbe0b" strokeWidth="12" strokeLinecap="round" />
          <path d={`M ${x70} ${y70} A ${R} ${R} 0 0 1 ${x100} ${y100}`} fill="none" stroke="#1be348" strokeWidth="12" strokeLinecap="round" />
          {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => {
            const ang = 135 + (v / 100) * 270;
            const [tx1, ty1] = toXY(ang, 55.5);
            const [tx2, ty2] = toXY(ang, 64.5);
            return <line key={v} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />;
          })}
          {[0, 20, 40, 50, 60, 80, 100].map((v) => {
            const ang = 135 + (v / 100) * 270;
            const norm = ((ang % 360) + 360) % 360;
            const [lx, ly] = toXY(ang, 76);
            let anchor = "middle";
            if (norm > 100 && norm < 260) anchor = "end";
            else if (norm > 280 || norm < 80) anchor = "start";
            return (
              <text key={v} x={lx} y={(parseFloat(ly) + 3).toFixed(1)} fill="#e2e8f0" fontSize="9.5" fontWeight="600" textAnchor={anchor}>
                {v}
              </text>
            );
          })}
          <g transform={`rotate(${needleRot.toFixed(1)})`}>
            <polygon points="0,5 -4,0 0,-48 4,0" fill={pColor} />
            <circle r="5.5" fill={pColor} />
          </g>
          <text y="34" fill="#ffffff" fontSize="21" fontWeight="700" textAnchor="middle" fontFamily="monospace">
            {val.toFixed(1)}%
          </text>
          <text y="64" fill="#8fb7d2" fontSize="10.5" fontWeight="600" textAnchor="middle">
            270° Dial
          </text>
        </g>
      </svg>
    );
  }

  // 3. ALERT PLUS (VISUAL & AUDIBLE ALARM)
  if (type === "alarm") {
    const mode = interactive ? simState.alarm : "all";
    if (mode !== "all") {
      const map = {
        high: { fill: "#7d1a1a", stroke: "#e03c3c", bell: "#c9963a", txt: "#c4c8cf", val: "674.14", btn: "Acknowledge", blink: true, label: "ALERT HIGH LIMIT — ACTIVE & AUDIBLE" },
        ack: { fill: "#ffffff", stroke: "#d1d5db", bell: "#ffbe3b", txt: "#1a1a1a", val: "674.14", btn: "Silenced ✓", blink: false, label: "AFTER ACKN — SILENCED IN EXCURSION" },
        normal: { fill: "#008a00", stroke: "#22d622", bell: "#ffbe3b", txt: "#ffffff", val: "103.17", btn: "", blink: false, label: "NORMAL VALUE — WITHIN SAFE LIMITS" },
        low: { fill: "#15199c", stroke: "#4f58ff", bell: "#c9963a", txt: "#c4c8cf", val: "17.13", btn: "Acknowledge", blink: true, label: "ALERT LOW LIMIT — ACTIVE & AUDIBLE" },
      };
      const cfg = map[mode] || map.high;
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <g transform="translate(160,68)">
            <circle r="46" fill={cfg.fill} stroke={cfg.stroke} strokeWidth="2.5" className={cfg.blink ? "alarm-circle-blink" : ""} />
            <path d="M-9 5 L9 5 L6 -4 C6 -9 3.5 -12 0 -12 C-3.5 -12 -6 -9 -6 -4 Z" fill={cfg.bell} />
            <circle cy="8" r="2.5" fill={cfg.bell} />
            <text y="25" fill={cfg.txt} fontSize="14" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
              {cfg.val}
            </text>
            {cfg.btn && (
              <>
                <rect x="-36" y="51" width="72" height="17" rx="4" fill="#2b2e33" stroke="#5b616b" />
                <text y="62.5" fill="#fff" fontSize="8.5" fontWeight="bold" textAnchor="middle">
                  {cfg.btn}
                </text>
              </>
            )}
          </g>
          <text x="160" y="150" fill="#9ec0d8" fontSize="8.5" fontWeight="bold" textAnchor="middle">
            {cfg.label}
          </text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <g transform="translate(44,64)">
          <circle r="28" fill="#7d1a1a" stroke="#b52b2b" strokeWidth="1.8" className="alarm-circle-blink" />
          <path d="M-6 3.5 L6 3.5 L4 -2.5 C4 -6 2.5 -8 0 -8 C-2.5 -8 -4 -6 -4 -2.5 Z" fill="#c9963a" />
          <circle cy="5.5" r="1.8" fill="#c9963a" />
          <text y="16.5" fill="#c4c8cf" fontSize="9.2" fontWeight="bold" textAnchor="middle" fontFamily="monospace">674.14</text>
          <rect x="-24" y="34" width="48" height="13.5" rx="3" fill="#2b2e33" stroke="#555" />
          <text y="43.2" fill="#fff" fontSize="6.8" fontWeight="bold" textAnchor="middle">Acknowledge</text>
          <text y="63" fill="#eceff4" fontSize="7.8" textAnchor="middle">Alert High</text>
        </g>
        <g transform="translate(121,64)">
          <circle r="28" fill="#ffffff" stroke="#d1d5db" strokeWidth="1.8" />
          <path d="M-6 3.5 L6 3.5 L4 -2.5 C4 -6 2.5 -8 0 -8 C-2.5 -8 -4 -6 -4 -2.5 Z" fill="#ffbe3b" />
          <circle cy="5.5" r="1.8" fill="#ffbe3b" />
          <text y="16.5" fill="#1a1a1a" fontSize="9.2" fontWeight="bold" textAnchor="middle" fontFamily="monospace">674.14</text>
          <rect x="-24" y="34" width="48" height="13.5" rx="3" fill="#2b2e33" stroke="#555" />
          <text y="43.2" fill="#fff" fontSize="6.8" fontWeight="bold" textAnchor="middle">Acknowledge</text>
          <text y="63" fill="#eceff4" fontSize="7.8" textAnchor="middle">After Ackn</text>
        </g>
        <g transform="translate(198,64)">
          <circle r="28" fill="#008a00" stroke="#22c55e" strokeWidth="1.8" />
          <path d="M-6 3.5 L6 3.5 L4 -2.5 C4 -6 2.5 -8 0 -8 C-2.5 -8 -4 -6 -4 -2.5 Z" fill="#ffbe3b" />
          <circle cy="5.5" r="1.8" fill="#ffbe3b" />
          <text y="16.5" fill="#ffffff" fontSize="9.2" fontWeight="bold" textAnchor="middle" fontFamily="monospace">103.17</text>
          <text y="63" fill="#eceff4" fontSize="7.8" textAnchor="middle">Normal Value</text>
        </g>
        <g transform="translate(275,64)">
          <circle r="28" fill="#15199c" stroke="#4f58ff" strokeWidth="1.8" className="alarm-circle-blink" />
          <path d="M-6 3.5 L6 3.5 L4 -2.5 C4 -6 2.5 -8 0 -8 C-2.5 -8 -4 -6 -4 -2.5 Z" fill="#c9963a" />
          <circle cy="5.5" r="1.8" fill="#c9963a" />
          <text y="16.5" fill="#c4c8cf" fontSize="9.2" fontWeight="bold" textAnchor="middle" fontFamily="monospace">17.13</text>
          <rect x="-24" y="34" width="48" height="13.5" rx="3" fill="#2b2e33" stroke="#555" />
          <text y="43.2" fill="#fff" fontSize="6.8" fontWeight="bold" textAnchor="middle">Acknowledge</text>
          <text y="63" fill="#eceff4" fontSize="7.8" textAnchor="middle">Alert Low</text>
        </g>
      </svg>
    );
  }

  // 4. MANUAL DATA ENTRY
  if (type === "manual") {
    const isSynced = simState.manualMode === "synced";
    const v1 = simState.manualVal1 || "115.25";
    const v2 = simState.manualVal2 || "14.28";
    const tsTop = isSynced ? simState.manualSyncedTs1 || "23-Nov-2026 02:28:00 PM" : "Current Time (*)";
    const tsBot = isSynced ? simState.manualSyncedTs2 || "23-Nov-2026 02:28:00 PM" : "Current Time (*)";

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <rect x="8" y="8" width="96" height="16" rx="8" fill="#146b46" stroke="#22c57e" />
        <text x="56" y="18.5" fill="#fff" fontSize="6.8" fontWeight="bold" textAnchor="middle">⚡ All Tags (Same Time)</text>
        <rect x="108" y="8" width="66" height="16" rx="8" fill="#32353b" stroke="#4c5157" />
        <text x="141" y="18.5" fill="#e2e8f0" fontSize="6.4" fontWeight="bold" textAnchor="middle">
          ABC 1 <tspan fill="#38bdf8">{v1}</tspan>
        </text>
        <rect x="178" y="8" width="64" height="16" rx="8" fill="#32353b" stroke="#4c5157" />
        <text x="210" y="18.5" fill="#e2e8f0" fontSize="6.4" fontWeight="bold" textAnchor="middle">
          ABC 2 <tspan fill="#4ade80">{v2}</tspan>
        </text>
        <rect x="254" y="8" width="58" height="16" rx="3.5" fill="#1ea358" />
        <text x="283" y="18.5" fill="#fff" fontSize="6.8" fontWeight="bold" textAnchor="middle">+ New</text>
        <text x="10" y="38" fill="#fff" fontSize="8.6" fontWeight="bold">All Tags — Same Time Entry</text>
        {isSynced && (
          <>
            <rect x="148" y="27.5" width="102" height="14" rx="3.5" fill="#153b29" stroke="#22c55e" strokeWidth="1" />
            <text x="199" y="37" fill="#58f29c" fontSize="6.1" fontWeight="bold" textAnchor="middle">Saved 2 tag(s) successfully!</text>
          </>
        )}
        <rect x="8" y="44" width="304" height="53" rx="5" fill={isSynced ? "#1e242b" : "#241e16"} stroke={isSynced ? "#4b5563" : "#f59e0b"} strokeWidth={isSynced ? "1.2" : "2"} />
        <rect x="14" y="50" width="84" height="14" rx="2.5" fill="#f1f5f9" />
        <text x="56" y="59.5" fill="#1e293b" fontSize="5.6" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{tsTop}</text>
        <rect x="14" y="72" width="84" height="14" rx="2.5" fill="#f1f5f9" />
        <text x="56" y="81.5" fill="#1e293b" fontSize="5.6" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{tsBot}</text>
        <rect x="104" y="50" width="52" height="14" rx="2.5" fill="#fff" />
        <text x="130" y="59.5" fill="#0f172a" fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{v1}</text>
        <rect x="104" y="72" width="52" height="14" rx="2.5" fill="#fff" />
        <text x="130" y="81.5" fill="#0f172a" fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{v2}</text>
        <rect x="162" y="58" width="30" height="19" rx="3" fill="#22995c" opacity="0.9" />
        <text x="177" y="70" fill="#fff" fontSize="6.4" fontWeight="bold" textAnchor="middle">Save</text>
        <rect x="195" y="58" width="34" height="19" rx="3" fill="#2563eb" opacity="0.9" />
        <text x="212" y="70" fill="#fff" fontSize="6.4" fontWeight="bold" textAnchor="middle">Rewrite</text>
        <rect x="232" y="58" width="30" height="19" rx="3" fill="#dc2626" opacity="0.9" />
        <text x="247" y="70" fill="#fff" fontSize="6.4" fontWeight="bold" textAnchor="middle">Delete</text>
        <rect x="266" y="58" width="40" height="19" rx="3" fill={isSynced ? "#2b303a" : "#452b12"} stroke={isSynced ? "#64748b" : "#f59e0b"} strokeWidth="1.1" />
        <text x="286" y="70" fill={isSynced ? "#e2e8f0" : "#fbbf24"} fontSize="6.5" fontWeight="bold" textAnchor="middle">
          {isSynced ? "Synced" : "Modified"}
        </text>
        <rect x="8" y="103" width="304" height="48" rx="5" fill="#262930" stroke="#454a54" strokeWidth="1" />
        <rect x="14" y="109" width="84" height="13" rx="2" fill="#e2e8f0" />
        <text x="56" y="117.5" fill="#1e293b" fontSize="5.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">20-Nov-2026 06:07:22 PM</text>
        <rect x="14" y="130" width="84" height="13" rx="2" fill="#e2e8f0" />
        <text x="56" y="138.5" fill="#1e293b" fontSize="5.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">20-Nov-2026 06:07:32 PM</text>
        <rect x="104" y="109" width="52" height="13" rx="2" fill="#e2e8f0" />
        <text x="130" y="117.5" fill="#0f172a" fontSize="6.6" fontWeight="bold" textAnchor="middle" fontFamily="monospace">14.125</text>
        <rect x="104" y="130" width="52" height="13" rx="2" fill="#e2e8f0" />
        <text x="130" y="138.5" fill="#0f172a" fontSize="6.6" fontWeight="bold" textAnchor="middle" fontFamily="monospace">118.125</text>
        <rect x="266" y="115" width="40" height="20" rx="3" fill="#323640" stroke="#525866" />
        <text x="286" y="127.5" fill="#cbd5e1" fontSize="6.4" fontWeight="bold" textAnchor="middle">Synced</text>
      </svg>
    );
  }

  // 5. HISTOGRAM & COMPARATIVE BAR CHART
  if (type === "histogram") {
    const mode = simState.histMode;
    const showLine = simState.histLine;
    const sIdx = simState.histStep % simState.histSeries.length;
    const d = simState.histSeries[sIdx];
    const yAxisSvg = (
      <>
        <line x1="34" y1="36" x2="34" y2="140" stroke="#64748b" strokeWidth="1" />
        <line x1="34" y1="140" x2="310" y2="140" stroke="#64748b" strokeWidth="1" />
        <line x1="31" y1="140" x2="310" y2="140" stroke="#475569" strokeWidth="0.8" />
        <text x="29" y="142" fill="#cbd5e1" fontSize="6.2" fontWeight="bold" textAnchor="end" fontFamily="monospace">0</text>
        <line x1="31" y1="105.3" x2="310" y2="105.3" stroke="#3c4048" strokeDasharray="2 2" strokeWidth="0.7" />
        <text x="29" y="107.3" fill="#cbd5e1" fontSize="6.2" fontWeight="bold" textAnchor="end" fontFamily="monospace">50</text>
        <line x1="31" y1="70.7" x2="310" y2="70.7" stroke="#3c4048" strokeDasharray="2 2" strokeWidth="0.7" />
        <text x="29" y="72.7" fill="#cbd5e1" fontSize="6.2" fontWeight="bold" textAnchor="end" fontFamily="monospace">100</text>
        <line x1="31" y1="36" x2="310" y2="36" stroke="#3c4048" strokeDasharray="2 2" strokeWidth="0.7" />
        <text x="29" y="38.5" fill="#cbd5e1" fontSize="6.2" fontWeight="bold" textAnchor="end" fontFamily="monospace">150</text>
      </>
    );

    if (mode === "shift") {
      const [a1, a2, a3] = d.sA;
      const [b1, b2, b3] = d.sB;
      const vA1 = (a1 * 1.37).toFixed(1), vA2 = (a2 * 1.31).toFixed(1), vA3 = (a3 * 1.38).toFixed(1);
      const vB1 = (b1 * 1.32).toFixed(1), vB2 = (b2 * 1.28).toFixed(1), vB3 = (b3 * 1.31).toFixed(1);
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <text x="165" y="14" fill="#fff" fontSize="9.2" fontWeight="bold" textAnchor="middle">Shift Wise Consumption</text>
          <rect x="115" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="121" cy="25" r="2.3" fill="#1890ff" /><text x="134" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 1</text>
          <rect x="149" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="155" cy="25" r="2.3" fill="#00c48c" /><text x="168" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 3</text>
          <rect x="183" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="189" cy="25" r="2.3" fill="#ff7a18" /><text x="202" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 5</text>
          {yAxisSvg}
          <rect x="52" y={140 - a1} width="20" height={a1} fill="#1890ff" /><text x="62" y={137 - a1} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vA1}</text>
          <rect x="74" y={140 - a2} width="20" height={a2} fill="#00c48c" /><text x="84" y={137 - a2} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vA2}</text>
          <rect x="96" y={140 - a3} width="20" height={a3} fill="#ff7a18" /><text x="106" y={137 - a3} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vA3}</text>
          <text x="84" y="151" fill="#cbd5e1" fontSize="7" textAnchor="middle">Shift A</text>
          <rect x="152" y={140 - b1} width="20" height={b1} fill="#1890ff" /><text x="162" y={137 - b1} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vB1}</text>
          <rect x="174" y={140 - b2} width="20" height={b2} fill="#00c48c" /><text x="184" y={137 - b2} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vB2}</text>
          <rect x="196" y={140 - b3} width="20" height={b3} fill="#ff7a18" /><text x="206" y={137 - b3} fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">{vB3}</text>
          <text x="184" y="151" fill="#cbd5e1" fontSize="7" textAnchor="middle">Shift B (Running)</text>
          {showLine && (
            <>
              <polyline points={`62,${140 - a1} 162,${140 - b1}`} fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
              <polyline points={`84,${140 - a2} 184,${140 - b2}`} fill="none" stroke="#22c55e" strokeWidth="1.2" strokeDasharray="3 2" />
              <polyline points={`106,${140 - a3} 206,${140 - b3}`} fill="none" stroke="#ff9248" strokeWidth="1.2" strokeDasharray="3 2" />
            </>
          )}
          <rect x="224" y="102" width="84" height="32" rx="4" fill="#141820" stroke="#475569" />
          <text x="230" y="112" fill="#ff9248" fontSize="5.8" fontWeight="bold">■ ABC 5 — Shift B</text>
          <text x="230" y="121" fill="#ffd43b" fontSize="5.2">Running @ Live</text>
          <text x="230" y="129.5" fill="#cbd5e1" fontSize="5.5">
            Val: <tspan fill="#fff" fontWeight="bold">{vB3}</tspan>
          </text>
        </svg>
      );
    }

    const [u1, u2, u3] = d.h1;
    const [v1, v2, v3] = d.h2;
    const [w1, w2, w3] = d.h3;
    const [z1, z2, z3] = d.h4;
    const barLbl = (x, y, val) => (
      <text x={x} y={Math.max(41, y - 2.5)} fill="#fff" fontSize="5.1" fontWeight="bold" textAnchor="middle">
        {val}
      </text>
    );
    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <text x="165" y="14" fill="#fff" fontSize="8.8" fontWeight="bold" textAnchor="middle">Today Hourly Wise Consumption (1h Interval)</text>
        <rect x="115" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="121" cy="25" r="2.3" fill="#1890ff" /><text x="134" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 1</text>
        <rect x="149" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="155" cy="25" r="2.3" fill="#00c48c" /><text x="168" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 3</text>
        <rect x="183" y="20" width="28" height="10" rx="4" fill="#31353d" /><circle cx="189" cy="25" r="2.3" fill="#ff7a18" /><text x="202" y="27.2" fill="#ddd" fontSize="5.8" textAnchor="middle">ABC 5</text>
        {yAxisSvg}
        <rect x="40" y={140 - u1} width="11" height={u1} fill="#1890ff" />{barLbl(45.5, 140 - u1, u1)}
        <rect x="52" y={140 - u2} width="11" height={u2} fill="#00c48c" />{barLbl(57.5, 140 - u2, u2)}
        <rect x="64" y={140 - u3} width="11" height={u3} fill="#ff7a18" />{barLbl(69.5, 140 - u3, u3)}
        <text x="57.5" y="151" fill="#b0bac5" fontSize="6" textAnchor="middle">1:00 AM</text>
        <rect x="108" y={140 - v1} width="11" height={v1} fill="#1890ff" />{barLbl(113.5, 140 - v1, v1)}
        <rect x="120" y={140 - v2} width="11" height={v2} fill="#00c48c" />{barLbl(125.5, 140 - v2, v2)}
        <rect x="132" y={140 - v3} width="11" height={v3} fill="#ff7a18" />{barLbl(137.5, 140 - v3, v3)}
        <text x="125.5" y="151" fill="#b0bac5" fontSize="6" textAnchor="middle">2:00 AM</text>
        <rect x="176" y={140 - w1} width="11" height={w1} fill="#1890ff" />{barLbl(181.5, 140 - w1, w1)}
        <rect x="188" y={140 - w2} width="11" height={w2} fill="#00c48c" />{barLbl(193.5, 140 - w2, w2)}
        <rect x="200" y={140 - w3} width="11" height={w3} fill="#ff7a18" />{barLbl(205.5, 140 - w3, w3)}
        <text x="193.5" y="151" fill="#b0bac5" fontSize="6" textAnchor="middle">3:00 AM</text>
        <rect x="244" y={140 - z1} width="11" height={z1} fill="#1890ff" />{barLbl(249.5, 140 - z1, z1)}
        <rect x="256" y={140 - z2} width="11" height={z2} fill="#00c48c" />{barLbl(261.5, 140 - z2, z2)}
        <rect x="268" y={140 - z3} width="11" height={z3} fill="#ff7a18" />{barLbl(273.5, 140 - z3, z3)}
        <text x="261.5" y="151" fill="#b0bac5" fontSize="6" textAnchor="middle">4:00 AM</text>
        {showLine && (
          <>
            <polyline points={`45.5,${140 - u1} 113.5,${140 - v1} 181.5,${140 - w1} 249.5,${140 - z1}`} fill="none" stroke="#38bdf8" strokeWidth="1.1" strokeDasharray="3 2" />
            <polyline points={`57.5,${140 - u2} 125.5,${140 - v2} 193.5,${140 - w2} 261.5,${140 - z2}`} fill="none" stroke="#22c55e" strokeWidth="1.2" strokeDasharray="3 2" />
            <polyline points={`69.5,${140 - u3} 137.5,${140 - v3} 205.5,${140 - w3} 273.5,${140 - z3}`} fill="none" stroke="#ff9248" strokeWidth="1.1" strokeDasharray="3 2" />
          </>
        )}
      </svg>
    );
  }

  // 6. TAG CONFIGURATION EDITOR
  if (type === "tageditor") {
    const tab = simState.tagTab;
    const saved = simState.tagSaved;
    const rIdx = simState.tagStep % simState.tagRows.length;
    const tr = simState.tagRows[rIdx];
    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <rect x="10" y="10" width="38" height="14" rx="7" fill={rIdx === 0 ? "#1877f2" : "#343840"} /><text x="29" y="19.5" fill="#fff" fontSize="6.5" fontWeight="bold" textAnchor="middle">TAG 1</text>
        <rect x="52" y="10" width="38" height="14" rx="7" fill={rIdx === 1 ? "#1877f2" : "#343840"} /><text x="71" y="19.5" fill="#ccc" fontSize="6.5" textAnchor="middle">TAG 2</text>
        <rect x="234" y="10" width="32" height="14" rx="3" fill="#1877f2" /><text x="250" y="19.5" fill="#fff" fontSize="6.3" fontWeight="bold" textAnchor="middle">Reload</text>
        <rect x="270" y="10" width="40" height="14" rx="3" fill="#1ea358" /><text x="290" y="19.5" fill="#fff" fontSize="6.3" fontWeight="bold" textAnchor="middle">{saved ? "Save All (0)" : "Save All (2)"}</text>
        <rect x="10" y="29" width="84" height="15" rx="3" fill={tab === "pitag" ? "#0ea5e9" : "#32363f"} /><text x="52" y="39" fill="#fff" fontSize="6.3" fontWeight="bold" textAnchor="middle">1. PI Tag Configuration</text>
        <rect x="98" y="29" width="96" height="15" rx="3" fill={tab === "af" ? "#0ea5e9" : "#32363f"} /><text x="146" y="39" fill="#fff" fontSize="6.3" fontWeight="bold" textAnchor="middle">2. PI AF Attribute Config</text>
        {tab === "pitag" ? (
          <>
            <rect x="10" y="49" width="300" height="23" rx="3" fill="#2d3139" stroke={saved ? "#3f4550" : "#d97706"} />
            <text x="16" y="62.5" fill="#fff" fontSize="6.5" fontWeight="bold">PI Point Name (tag)</text>
            <rect x="112" y="53" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="62.8" fill="#111" fontSize="6" fontWeight="bold">{tr.name}</text>
            <rect x="223" y="53" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="62.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Rename</text>
            <rect x="260" y="53" width="44" height="14.5" rx="2.5" fill={saved ? "#353942" : "#452b12"} stroke={saved ? "#525866" : "#f59e0b"} />
            <text x="282" y="62.8" fill={saved ? "#cbd5e1" : "#fbbf24"} fontSize="6" fontWeight="bold" textAnchor="middle">{saved ? "Synced" : "Modified"}</text>

            <rect x="10" y="76" width="300" height="23" rx="3" fill="#2d3139" stroke={saved ? "#3f4550" : "#d97706"} />
            <text x="16" y="89.5" fill="#fff" fontSize="6.5" fontWeight="bold">Descriptor</text>
            <rect x="112" y="80" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="89.8" fill="#111" fontSize="6" fontWeight="bold">{tr.desc}</text>
            <rect x="223" y="80" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="89.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Save</text>
            <rect x="260" y="80" width="44" height="14.5" rx="2.5" fill={saved ? "#353942" : "#452b12"} stroke={saved ? "#525866" : "#f59e0b"} />
            <text x="282" y="89.8" fill={saved ? "#cbd5e1" : "#fbbf24"} fontSize="6" fontWeight="bold" textAnchor="middle">{saved ? "Synced" : "Modified"}</text>

            <rect x="10" y="103" width="300" height="21" rx="3" fill="#2d3139" stroke="#3f4550" />
            <text x="16" y="116" fill="#fff" fontSize="6.5" fontWeight="bold">Compression Dev (compdev)</text>
            <rect x="112" y="106" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="115.8" fill="#111" fontSize="6.2" fontWeight="bold">{tr.comp}</text>
            <rect x="223" y="106" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="115.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Save</text>
            <rect x="260" y="106" width="44" height="14.5" rx="2.5" fill="#353942" stroke="#525866" /><text x="282" y="115.8" fill="#cbd5e1" fontSize="6" fontWeight="bold" textAnchor="middle">Synced</text>

            <rect x="10" y="128" width="300" height="21" rx="3" fill="#2d3139" stroke="#3f4550" />
            <text x="16" y="141" fill="#fff" fontSize="6.5" fontWeight="bold">Exception Dev (excdev)</text>
            <rect x="112" y="131" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="140.8" fill="#111" fontSize="6.2" fontWeight="bold">{tr.exc}</text>
            <rect x="223" y="131" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="140.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Save</text>
            <rect x="260" y="131" width="44" height="14.5" rx="2.5" fill="#353942" stroke="#525866" /><text x="282" y="140.8" fill="#cbd5e1" fontSize="6" fontWeight="bold" textAnchor="middle">Synced</text>
          </>
        ) : (
          <>
            <rect x="10" y="49" width="300" height="23" rx="3" fill="#2d3139" stroke={saved ? "#3f4550" : "#d97706"} />
            <text x="16" y="62.5" fill="#fff" fontSize="6.5" fontWeight="bold">Attribute Name</text>
            <rect x="112" y="53" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="62.8" fill="#111" fontSize="6.2" fontWeight="bold">{tr.afName}</text>
            <rect x="223" y="53" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="62.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Rename</text>
            <rect x="260" y="53" width="44" height="14.5" rx="2.5" fill={saved ? "#353942" : "#452b12"} stroke={saved ? "#525866" : "#f59e0b"} />
            <text x="282" y="62.8" fill={saved ? "#cbd5e1" : "#fbbf24"} fontSize="6" fontWeight="bold" textAnchor="middle">{saved ? "Synced" : "Modified"}</text>

            <rect x="10" y="76" width="300" height="23" rx="3" fill="#2d3139" stroke="#3f4550" />
            <text x="16" y="89.5" fill="#fff" fontSize="6.5" fontWeight="bold">Data Reference</text>
            <rect x="112" y="80" width="106" height="14.5" rx="2" fill="#fff" /><text x="116" y="89.8" fill="#111" fontSize="6.2" fontWeight="bold">{tr.afRef}</text>
            <rect x="223" y="80" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="89.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Save</text>
            <rect x="260" y="80" width="44" height="14.5" rx="2.5" fill="#353942" stroke="#525866" /><text x="282" y="89.8" fill="#cbd5e1" fontSize="6" fontWeight="bold" textAnchor="middle">Synced</text>

            <rect x="10" y="103" width="300" height="23" rx="3" fill="#2d3139" stroke="#3f4550" />
            <text x="16" y="116.5" fill="#fff" fontSize="6.5" fontWeight="bold">Mapped PI Tag</text>
            <rect x="112" y="107" width="76" height="14.5" rx="2" fill="#fff" /><text x="115" y="116.8" fill="#111" fontSize="5.6" fontWeight="bold">{tr.afTag}</text>
            <rect x="191" y="107" width="27" height="14.5" rx="2" fill="#2563eb" /><text x="204.5" y="116.8" fill="#fff" fontSize="5.8" fontWeight="bold" textAnchor="middle">Search</text>
            <rect x="223" y="107" width="32" height="14.5" rx="2.5" fill="#22995c" /><text x="239" y="116.8" fill="#fff" fontSize="6" fontWeight="bold" textAnchor="middle">Map</text>
            <rect x="260" y="107" width="44" height="14.5" rx="2.5" fill="#353942" stroke="#525866" /><text x="282" y="116.8" fill="#cbd5e1" fontSize="6" fontWeight="bold" textAnchor="middle">Synced</text>
          </>
        )}
      </svg>
    );
  }

  // 7. GLASS TANK & VESSEL LEVEL INDICATOR
  if (type === "tank") {
    const rawPct = Number(simState.tankPct);
    const pct = Number.isFinite(rawPct) ? rawPct : 45.8;
    const geom = interactive ? simState.tankGeom : "all";
    const tankGradId = `ssTankGrad_${uid}`;

    if (geom !== "all") {
      const pSingle = Math.max(5, Math.min(98, pct));
      const cSingle = pSingle < 25 ? "#ff4d4d" : pSingle > 75 ? "#fbbf24" : "#38bdf8";
      const hSingle = (pSingle / 100) * 84;
      const ySingle = 108 - hSingle;
      const labelMap = { cyl: "Cylindrical Glass Vessel", capsule: "Capsule / Bullet Pressure Vessel", ss: "Stainless Steel Hygienic Vessel" };

      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <defs>
            <linearGradient id={tankGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="35%" stopColor="#e2e8f0" />
              <stop offset="70%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <g transform="translate(160,6) scale(1.1)">
            {geom === "cyl" && (
              <>
                <rect x="-28" y="20" width="56" height="88" fill="rgba(255,255,255,0.08)" stroke="#cbd5e1" strokeWidth="1.2" />
                <ellipse cx="0" cy="20" rx="28" ry="5.5" fill="rgba(255,255,255,0.12)" stroke="#cbd5e1" strokeWidth="1.1" />
                <ellipse cx="0" cy="108" rx="28" ry="5.5" fill="rgba(255,255,255,0.06)" stroke="#cbd5e1" strokeWidth="1.1" />
                <rect x="-27" y={ySingle.toFixed(1)} width="54" height={hSingle.toFixed(1)} fill={cSingle} opacity="0.88" />
                <line x1="28" y1={ySingle.toFixed(1)} x2="36" y2={ySingle.toFixed(1)} stroke="#fbbf24" strokeWidth="1.6" />
              </>
            )}
            {geom === "capsule" && (
              <>
                <rect x="-27" y="18" width="54" height="92" rx="25" fill="rgba(255,255,255,0.08)" stroke="#cbd5e1" strokeWidth="1.2" />
                <ellipse cx="0" cy="22" rx="23" ry="4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
                <ellipse cx="0" cy="106" rx="23" ry="4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
                <rect x="-25" y={ySingle.toFixed(1)} width="50" height={hSingle.toFixed(1)} rx="14" fill={cSingle} opacity="0.9" />
                <line x1="27" y1={ySingle.toFixed(1)} x2="36" y2={ySingle.toFixed(1)} stroke="#38bdf8" strokeWidth="1.6" />
              </>
            )}
            {geom === "ss" && (
              <>
                <rect x="-28" y="16" width="56" height="92" rx="12" fill={`url(#${tankGradId})`} stroke="#cbd5e1" strokeWidth="1" />
                <rect x="-20" y="108" width="6" height="10" fill="#94a3b8" />
                <rect x="14" y="108" width="6" height="10" fill="#94a3b8" />
                <rect x="-18" y="26" width="36" height="74" rx="4" fill="#2d3138" stroke="#64748b" />
                <rect x="-17" y={(100 - (pSingle / 100) * 72).toFixed(1)} width="34" height={((pSingle / 100) * 72).toFixed(1)} rx="3" fill={cSingle} opacity="0.88" />
                <line x1="19" y1={(100 - (pSingle / 100) * 72).toFixed(1)} x2="34" y2={(100 - (pSingle / 100) * 72).toFixed(1)} stroke="#f59e0b" strokeWidth="1.6" />
              </>
            )}
            <text x="38" y="23" fill="#cbd5e1" fontSize="6">100%</text>
            <text x="38" y="67" fill="#cbd5e1" fontSize="6">50%</text>
            <text x="38" y="109" fill="#cbd5e1" fontSize="6">0%</text>
            <text y="60" fill="#fff" fontSize="11.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{(pSingle * 0.5).toFixed(2)}</text>
            <text y="74" fill="#7dd3fc" fontSize="7.8" fontWeight="bold" textAnchor="middle">{pSingle.toFixed(1)}%</text>
            <text y="84" fill="#fff" fontSize="6.4" fontWeight="bold" textAnchor="middle">LTR</text>
            <text y="132" fill="#f1f5f9" fontSize="8.2" fontWeight="600" textAnchor="middle">{labelMap[geom]}</text>
          </g>
        </svg>
      );
    }

    const p1 = Math.max(10, Math.min(95, pct));
    const p2 = Math.max(10, Math.min(95, +(pct * 0.55).toFixed(1)));
    const p3 = Math.max(10, Math.min(95, +(100 - pct * 0.85).toFixed(1)));
    const c1 = p1 < 25 ? "#ff4d4d" : p1 > 75 ? "#fbbf24" : "#38bdf8";
    const c2 = p2 < 25 ? "#ff4d4d" : p2 > 75 ? "#fbbf24" : "#4ade80";
    const c3 = p3 < 25 ? "#ff4d4d" : p3 > 75 ? "#fbbf24" : "#a3e635";
    const h1 = (p1 / 100) * 84, y1 = 108 - h1;
    const h2 = (p2 / 100) * 84, y2 = 108 - h2;
    const h3 = (p3 / 100) * 72, y3 = 99 - h3;

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <defs>
          <linearGradient id={tankGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="35%" stopColor="#e2e8f0" />
            <stop offset="70%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <g transform="translate(54,4)">
          <rect x="-25" y="20" width="50" height="88" fill="rgba(255,255,255,0.08)" stroke="#cbd5e1" strokeWidth="1.2" />
          <ellipse cx="0" cy="20" rx="25" ry="5" fill="rgba(255,255,255,0.12)" stroke="#cbd5e1" strokeWidth="1.1" />
          <ellipse cx="0" cy="108" rx="25" ry="5" fill="rgba(255,255,255,0.06)" stroke="#cbd5e1" strokeWidth="1.1" />
          <rect x="-24" y={y1.toFixed(1)} width="48" height={h1.toFixed(1)} fill={c1} opacity="0.88" />
          <line x1="25" y1={y1.toFixed(1)} x2="32" y2={y1.toFixed(1)} stroke="#fbbf24" strokeWidth="1.5" />
          <text x="34" y="23" fill="#cbd5e1" fontSize="5.6">50.0</text>
          <text x="34" y="67" fill="#cbd5e1" fontSize="5.6">25.0</text>
          <text x="34" y="109" fill="#cbd5e1" fontSize="5.6">0.0</text>
          <text y="61" fill="#fff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{(p1 * 0.5).toFixed(2)}</text>
          <text y="75" fill="#7dd3fc" fontSize="7.2" fontWeight="bold" textAnchor="middle">{p1.toFixed(1)}%</text>
          <text y="85" fill="#fff" fontSize="6.2" fontWeight="bold" textAnchor="middle">LTR</text>
          <text y="140" fill="#f1f5f9" fontSize="9" fontWeight="600" textAnchor="middle">Cylindrical</text>
        </g>
        <g transform="translate(156,4)">
          <rect x="-24" y="18" width="48" height="92" rx="23" fill="rgba(255,255,255,0.08)" stroke="#cbd5e1" strokeWidth="1.2" />
          <ellipse cx="0" cy="22" rx="21" ry="4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
          <ellipse cx="0" cy="106" rx="21" ry="4" fill="none" stroke="#94a3b8" strokeWidth="0.9" />
          <rect x="-22" y={y2.toFixed(1)} width="44" height={h2.toFixed(1)} rx="12" fill={c2} opacity="0.9" />
          <line x1="24" y1={y2.toFixed(1)} x2="31" y2={y2.toFixed(1)} stroke="#3b82f6" strokeWidth="1.5" />
          <text x="33" y="23" fill="#4ade80" fontSize="5.6">100</text>
          <text x="33" y="67" fill="#4ade80" fontSize="5.6">50</text>
          <text x="33" y="109" fill="#4ade80" fontSize="5.6">0</text>
          <text y="61" fill="#fff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{p2.toFixed(1)}</text>
          <text y="73" fill="#4ade80" fontSize="7.2" fontWeight="bold" textAnchor="middle">{p2.toFixed(1)}%</text>
          <text y="83" fill="#fff" fontSize="6.2" fontWeight="bold" textAnchor="middle">LTR</text>
          <text y="140" fill="#f1f5f9" fontSize="9" fontWeight="600" textAnchor="middle">Capsule</text>
        </g>
        <g transform="translate(258,4)">
          <rect x="-25" y="16" width="50" height="92" rx="11" fill={`url(#${tankGradId})`} stroke="#cbd5e1" strokeWidth="1" />
          <rect x="-18" y="108" width="5" height="10" fill="#94a3b8" />
          <rect x="13" y="108" width="5" height="10" fill="#94a3b8" />
          <rect x="-16" y="26" width="32" height="74" rx="4" fill="#2d3138" stroke="#64748b" />
          <rect x="-15" y={y3.toFixed(1)} width="30" height={h3.toFixed(1)} rx="3" fill={c3} opacity="0.88" />
          <line x1="17" y1={y3.toFixed(1)} x2="30" y2={y3.toFixed(1)} stroke="#f59e0b" strokeWidth="1.5" />
          <text x="32" y="23" fill="#4ade80" fontSize="5.6">40.0</text>
          <text x="32" y="67" fill="#4ade80" fontSize="5.6">20.0</text>
          <text x="32" y="109" fill="#4ade80" fontSize="5.6">0.0</text>
          <text y="56" fill="#ffffff" fontSize="10.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{(p3 * 0.4).toFixed(2)}</text>
          <text y="70" fill="#7dd3fc" fontSize="7.2" fontWeight="bold" textAnchor="middle">{p3.toFixed(1)}%</text>
          <text y="80" fill="#fff" fontSize="6.2" fontWeight="bold" textAnchor="middle">LTR</text>
          <text y="140" fill="#f1f5f9" fontSize="9" fontWeight="600" textAnchor="middle">Stainless</text>
        </g>
      </svg>
    );
  }

  // 8. AUTOMATED REPORT GENERATOR TOOL
  if (type === "reportgen") {
    const view = interactive ? simState.reportView : "all";
    const step = simState.reportStep % 3;
    const activeRow = step + 1;
    const rows = [
      { t: "23 Nov 15:00", a10: "158.0", a3: "29.0", a4: "180.0", a5: "109.0" },
      { t: "23 Nov 15:10", a10: "88.67", a3: "122.0", a4: "197.0", a5: "65.67" },
      { t: "23 Nov 15:20", a10: "166.5", a3: "16.0", a4: "103.5", a5: "96.50" },
      { t: "23 Nov 15:30", a10: "204.2", a3: "0.00", a4: "117.0", a5: "192.2" },
    ];

    if (view === "pdf") {
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <rect x="10" y="8" width="300" height="144" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
          <rect x="10" y="8" width="300" height="24" rx="6" fill="#0f294a" />
          <rect x="10" y="24" width="300" height="8" fill="#0f294a" />
          <text x="20" y="21" fill="#ffffff" fontSize="8.5" fontWeight="bold">PLANT KPI REPORT</text>
          <text x="20" y="28.5" fill="#93c5fd" fontSize="5.2">AVEVA PI System Automated Operations Report</text>
          <text x="300" y="22" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="end">PI VISION</text>
          <rect x="18" y="36" width="284" height="13" rx="3" fill="#e2e8f0" />
          <text x="24" y="44.5" fill="#1e293b" fontSize="5.6" fontWeight="bold">
            START: <tspan fontWeight="normal">23 Nov 2026, 00:00</tspan> | END: <tspan fontWeight="normal">23 Nov 2026, 23:59</tspan> | INTERVAL: <tspan fill="#0369a1">15m</tspan>
          </text>
          <text x="18" y="57" fill="#0f294a" fontSize="6.4" fontWeight="bold">REPORT SUMMARY (A4 LANDSCAPE PDF)</text>
          <rect x="18" y="60" width="284" height="13" fill="#1e3a5f" />
          <text x="24" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Element</text>
          <text x="64" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Parameter</text>
          <text x="118" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Minimum</text>
          <text x="162" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Maximum</text>
          <text x="208" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Average</text>
          <text x="252" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">End Val</text>
          <text x="286" y="68.5" fill="#fff" fontSize="5.5" fontWeight="bold">Unit</text>
          {[
            ["ABC", "ABC 1", "2.75", "80.00", "19.44", "12.29", "rpm"],
            ["ABC", "ABC 10", "58.50", "265.00", "174.50", "158.50", "rpm"],
            ["ABC", "ABC 4", "38.80", "201.00", "118.88", "136.50", "rpm"],
            ["ABC", "ABC 5", "40.83", "251.00", "152.76", "86.50", "rpm"],
            ["ABC", "ABC 6", "12.00", "100.00", "53.89", "52.00", "rpm"],
          ].map((r, idx) => {
            const y = 73 + idx * 14;
            const bg = idx === activeRow ? "#dbeafe" : idx % 2 === 0 ? "#ffffff" : "#f1f5f9";
            return (
              <g key={r[1]}>
                <rect x="18" y={y} width="284" height="14" fill={bg} stroke="#e2e8f0" strokeWidth="0.5" />
                <text x="24" y={y + 9.5} fill="#334155" fontSize="5.5">{r[0]}</text>
                <text x="64" y={y + 9.5} fill="#0f172a" fontSize="5.5" fontWeight="bold">{r[1]}</text>
                <text x="118" y={y + 9.5} fill="#334155" fontSize="5.5" fontFamily="monospace">{r[2]}</text>
                <text x="162" y={y + 9.5} fill="#334155" fontSize="5.5" fontFamily="monospace">{r[3]}</text>
                <text x="208" y={y + 9.5} fill="#0369a1" fontSize="5.5" fontWeight="bold" fontFamily="monospace">{r[4]}</text>
                <text x="252" y={y + 9.5} fill="#0f172a" fontSize="5.5" fontFamily="monospace">{r[5]}</text>
                <text x="286" y={y + 9.5} fill="#475569" fontSize="5.5">{r[6]}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    if (view === "excel") {
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <rect x="10" y="8" width="300" height="144" rx="6" fill="#ffffff" stroke="#cbd5e1" />
          <rect x="10" y="8" width="300" height="20" rx="6" fill="#14532d" />
          <rect x="10" y="20" width="300" height="8" fill="#14532d" />
          <text x="20" y="20.5" fill="#ffffff" fontSize="7.8" fontWeight="bold">PI VISION — Multi-Sheet Excel Export (.xls)</text>
          <rect x="236" y="12" width="66" height="12" rx="3" fill="#22c55e" /><text x="269" y="20" fill="#052e16" fontSize="5.6" fontWeight="bold" textAnchor="middle">Interval: 10m</text>
          <rect x="16" y="33" width="288" height="15" fill="#1e3a5f" />
          <text x="22" y="42.5" fill="#fff" fontSize="5.8" fontWeight="bold">Date/Time</text>
          <text x="96" y="42.5" fill="#fff" fontSize="5.8" fontWeight="bold">ABC 10</text>
          <text x="148" y="42.5" fill="#fff" fontSize="5.8" fontWeight="bold">ABC 3</text>
          <text x="198" y="42.5" fill="#fff" fontSize="5.8" fontWeight="bold">ABC 4</text>
          <text x="248" y="42.5" fill="#fff" fontSize="5.8" fontWeight="bold">ABC 5</text>
          {rows.map((r, idx) => {
            const y = 48 + idx * 17;
            const bg = idx === activeRow ? "#dcfce7" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
            return (
              <g key={r.t}>
                <rect x="16" y={y} width="288" height="17" fill={bg} stroke="#cbd5e1" strokeWidth="0.6" />
                <text x="22" y={y + 11} fill="#1e293b" fontSize="5.7" fontFamily="monospace">{r.t}</text>
                <text x="96" y={y + 11} fill="#0f172a" fontSize="6" fontWeight="bold" fontFamily="monospace">{r.a10}</text>
                <text x="148" y={y + 11} fill="#0f172a" fontSize="6" fontFamily="monospace">{r.a3}</text>
                <text x="198" y={y + 11} fill="#0f172a" fontSize="6" fontFamily="monospace">{r.a4}</text>
                <text x="248" y={y + 11} fill="#0f172a" fontSize="6" fontFamily="monospace">{r.a5}</text>
              </g>
            );
          })}
          <rect x="10" y="132" width="300" height="20" fill="#e2e8f0" />
          <rect x="18" y="135" width="64" height="14" rx="2.5" fill="#ffffff" stroke="#16a34a" strokeWidth="1" />
          <text x="50" y="144" fill="#15803d" fontSize="5.8" fontWeight="bold" textAnchor="middle">Report Data</text>
          <rect x="86" y="135" width="72" height="14" rx="2.5" fill="#cbd5e1" />
          <text x="122" y="144" fill="#334155" fontSize="5.8" fontWeight="bold" textAnchor="middle">Report Summary</text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <rect x="8" y="8" width="96" height="144" rx="5" fill="#f1f5f9" stroke="#94a3b8" />
        <rect x="8" y="8" width="96" height="16" rx="5" fill="#0f294a" />
        <rect x="8" y="18" width="96" height="6" fill="#0f294a" />
        <text x="14" y="18.5" fill="#fff" fontSize="5.8" fontWeight="bold">AVEVA™ PI Vision™</text>
        <text x="13" y="33" fill="#334155" fontSize="4.8" fontWeight="bold">REPORT SOURCE</text>
        <rect x="13" y="35" width="86" height="11" rx="2" fill="#fff" stroke="#cbd5e1" />
        <text x="16" y="42.5" fill="#0f172a" fontSize="5" fontWeight="bold">Manual AF Selection ▾</text>
        <text x="13" y="54" fill="#334155" fontSize="4.8" fontWeight="bold">REPORT TYPE &amp; INTERVAL</text>
        <rect x="13" y="56" width="52" height="11" rx="2" fill="#fff" stroke="#cbd5e1" />
        <text x="16" y="63.5" fill="#0f172a" fontSize="4.9">Normal Report</text>
        <rect x="68" y="56" width="31" height="11" rx="2" fill="#dcfce7" stroke="#22c55e" />
        <text x="83.5" y="63.5" fill="#15803d" fontSize="5" fontWeight="bold" textAnchor="middle">10m</text>
        <rect x="13" y="72" width="27" height="10" rx="2" fill="#1e3a8a" /><text x="26.5" y="78.8" fill="#fff" fontSize="4.4" fontWeight="bold" textAnchor="middle">SELECT ALL</text>
        <rect x="42" y="72" width="24" height="10" rx="2" fill="#64748b" /><text x="54" y="78.8" fill="#fff" fontSize="4.4" fontWeight="bold" textAnchor="middle">CLEAR</text>
        <rect x="68" y="72" width="31" height="10" rx="2" fill="#1e3a8a" /><text x="83.5" y="78.8" fill="#fff" fontSize="4.4" fontWeight="bold" textAnchor="middle">REFRESH</text>
        <rect x="13" y="85" width="86" height="44" rx="2" fill="#fff" stroke="#cbd5e1" />
        <text x="17" y="94" fill="#0f172a" fontSize="5" fontWeight="bold">▼ 🗄 TEST_1 \ ABC</text>
        <rect x="20" y="98" width="6" height="6" rx="1" fill="#2563eb" /><text x="29" y="103" fill="#1e293b" fontSize="4.9">ABC 1 [rpm]</text>
        <rect x="20" y="107" width="6" height="6" rx="1" fill="#2563eb" /><text x="29" y="112" fill="#1e293b" fontSize="4.9">ABC 10 [rpm]</text>
        <rect x="20" y="116" width="6" height="6" rx="1" fill={step === 1 ? "#2563eb" : "#fff"} stroke="#94a3b8" strokeWidth="0.6" /><text x="29" y="121" fill="#1e293b" fontSize="4.9">ABC 3 [rpm]</text>
        <rect x="13" y="133" width="41" height="14" rx="2.5" fill="#dc2626" /><text x="33.5" y="142" fill="#fff" fontSize="5.2" fontWeight="bold" textAnchor="middle">Export PDF</text>
        <rect x="58" y="133" width="41" height="14" rx="2.5" fill="#16a34a" /><text x="78.5" y="142" fill="#fff" fontSize="5.2" fontWeight="bold" textAnchor="middle">Excel (.xls)</text>
        <rect x="110" y="8" width="202" height="144" rx="5" fill="#ffffff" stroke="#cbd5e1" />
        <rect x="110" y="8" width="202" height="20" rx="5" fill="#0f294a" />
        <rect x="110" y="20" width="202" height="8" fill="#0f294a" />
        <text x="118" y="20" fill="#fff" fontSize="7.2" fontWeight="bold">PLANT KPI REPORT</text>
        <text x="304" y="20" fill="#38bdf8" fontSize="6.8" fontWeight="bold" textAnchor="end">PI VISION</text>
        <rect x="116" y="33" width="190" height="13" fill="#1e3a5f" />
        <text x="121" y="41.5" fill="#fff" fontSize="5.2" fontWeight="bold">Parameter</text>
        <text x="166" y="41.5" fill="#fff" fontSize="5.2" fontWeight="bold">Min</text>
        <text x="200" y="41.5" fill="#fff" fontSize="5.2" fontWeight="bold">Max</text>
        <text x="236" y="41.5" fill="#fff" fontSize="5.2" fontWeight="bold">Avg</text>
        <text x="274" y="41.5" fill="#fff" fontSize="5.2" fontWeight="bold">End</text>
        {[
          ["ABC 1", "2.75", "80.0", "19.44", "12.29"],
          ["ABC 10", "58.5", "265.0", "174.5", "158.5"],
          ["ABC 3", "-24.0", "124.0", "40.40", "0.00"],
          ["ABC 4", "38.8", "201.0", "118.9", "136.5"],
          ["ABC 5", "40.8", "251.0", "152.8", "86.50"],
          ["ABC 6", "12.0", "100.0", "53.89", "52.00"],
        ].map((r, idx) => {
          const y = 46 + idx * 15.5;
          const bg = idx === activeRow ? "#dbeafe" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
          return (
            <g key={r[0]}>
              <rect x="116" y={y} width="190" height="15.5" fill={bg} stroke="#e2e8f0" strokeWidth="0.5" />
              <text x="121" y={y + 10} fill="#0f172a" fontSize="5.4" fontWeight="bold">{r[0]}</text>
              <text x="166" y={y + 10} fill="#475569" fontSize="5.4" fontFamily="monospace">{r[1]}</text>
              <text x="200" y={y + 10} fill="#475569" fontSize="5.4" fontFamily="monospace">{r[2]}</text>
              <text x="236" y={y + 10} fill="#0369a1" fontSize="5.4" fontWeight="bold" fontFamily="monospace">{r[3]}</text>
              <text x="274" y={y + 10} fill="#0f172a" fontSize="5.4" fontFamily="monospace">{r[4]}</text>
            </g>
          );
        })}
        <rect x="116" y="140" width="54" height="9" rx="2" fill="#fee2e2" /><text x="143" y="146.5" fill="#b91c1c" fontSize="4.8" fontWeight="bold" textAnchor="middle">A4 Landscape PDF</text>
        <rect x="174" y="140" width="62" height="9" rx="2" fill="#dcfce7" /><text x="205" y="146.5" fill="#15803d" fontSize="4.8" fontWeight="bold" textAnchor="middle">2-Sheet Excel (.xls)</text>
        <rect x="240" y="140" width="66" height="9" rx="2" fill="#e0f2fe" /><text x="273" y="146.5" fill="#0369a1" fontSize="4.8" fontWeight="bold" textAnchor="middle">AF + Display Sync</text>
      </svg>
    );
  }

  // 9. EVENT FRAME & GOLDEN BATCH TOOL
  if (type === "efreport") {
    const view = interactive ? simState.efView : "all";
    const step = simState.efStep % 3;
    const activeRow = step;

    if (view === "golden") {
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <rect x="8" y="6" width="304" height="148" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
          <rect x="8" y="6" width="304" height="22" rx="6" fill="#0f294a" />
          <rect x="8" y="20" width="304" height="8" fill="#0f294a" />
          <text x="16" y="18.5" fill="#ffffff" fontSize="7.8" fontWeight="bold">GOLDEN BATCH COMPARISON REPORT</text>
          <text x="304" y="18.5" fill="#38bdf8" fontSize="6.4" fontWeight="bold" textAnchor="end">T + 00:00:00 ALIGNED</text>

          <rect x="14" y="32" width="96" height="28" rx="3.5" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="14" y="32" width="2.8" height="28" rx="1" fill="#16a34a" />
          <text x="20" y="40" fill="#15803d" fontSize="4.6" fontWeight="bold">GOLDEN BATCH (REF)</text>
          <text x="20" y="48.5" fill="#0f172a" fontSize="5.2" fontWeight="bold">C221126_PARA 350 MG</text>
          <text x="20" y="56" fill="#475569" fontSize="4.8">
            Duration: <tspan fontWeight="bold" fill="#0f172a">10m 0s</tspan>
          </text>

          <rect x="114" y="32" width="96" height="28" rx="3.5" fill="#ffffff" stroke="#e2e8f0" />
          <rect x="114" y="32" width="2.8" height="28" rx="1" fill="#d97706" />
          <text x="120" y="40" fill="#b45309" fontSize="4.6" fontWeight="bold">TARGET BATCH (RUN)</text>
          <text x="120" y="48.5" fill="#0f172a" fontSize="5.2" fontWeight="bold">A221126_ASPIRIN 100</text>
          <text x="120" y="56" fill="#475569" fontSize="4.8">
            Duration: <tspan fontWeight="bold" fill="#0f172a">11m 40s</tspan>
          </text>

          <rect x="214" y="32" width="92" height="28" rx="3.5" fill="#fffbeb" stroke="#fcd34d" />
          <rect x="214" y="32" width="2.8" height="28" rx="1" fill="#2563eb" />
          <text x="220" y="40" fill="#1d4ed8" fontSize="4.6" fontWeight="bold">CYCLE TIME VARIANCE</text>
          <text x="220" y="49" fill="#b45309" fontSize="6.8" fontWeight="bold" fontFamily="monospace">+1m 40s (+16.7%)</text>
          <text x="220" y="56.5" fill="#92400e" fontSize="4.6">Status: Slower / Delayed</text>

          <rect x="14" y="65" width="292" height="13" fill="#1e3a5f" />
          <text x="19" y="73.5" fill="#fff" fontSize="5.2" fontWeight="bold">Parameter</text>
          <text x="92" y="73.5" fill="#86efac" fontSize="5.2" fontWeight="bold">Golden Avg</text>
          <text x="148" y="73.5" fill="#fde68a" fontSize="5.2" fontWeight="bold">Target Avg</text>
          <text x="204" y="73.5" fill="#fff" fontSize="5.2" fontWeight="bold">Diff (Δ)</text>
          <text x="252" y="73.5" fill="#fff" fontSize="5.2" fontWeight="bold">Status / Deviation</text>

          {[
            ["Batch No", "C221126", "A221126", "Δ ID", "State Differs", true],
            ["Event Duration", "10m 0s", "11m 40s", "+16.7%", "Delayed (+1m 40s)", true],
            ["Good Tablet [tabs]", "9,438.1", "9,438.1", "0.0%", "Within Tolerance", false],
            ["OEE [%]", "74.20", "81.85", "+10.3%", "Deviation (>±10%)", true],
            ["Machine Run Time", "9.80 m", "11.20 m", "+14.3%", "Sub-Phase Lag", true],
          ].map((r, idx) => {
            const y = 78 + idx * 14.2;
            const bg = idx === activeRow ? "#e0f2fe" : idx % 2 === 0 ? "#ffffff" : "#f1f5f9";
            const pillBg = r[5] ? "#fee2e2" : "#dcfce7";
            const pillTxt = r[5] ? "#b91c1c" : "#15803d";
            return (
              <g key={r[0]}>
                <rect x="14" y={y} width="292" height="14.2" fill={bg} stroke="#e2e8f0" strokeWidth="0.5" />
                <text x="19" y={y + 9.5} fill="#0f172a" fontSize="5.2" fontWeight="bold">{r[0]}</text>
                <text x="92" y={y + 9.5} fill="#15803d" fontSize="5.2" fontFamily="monospace">{r[1]}</text>
                <text x="148" y={y + 9.5} fill="#b45309" fontSize="5.2" fontFamily="monospace">{r[2]}</text>
                <text x="204" y={y + 9.5} fill="#0f172a" fontSize="5.2" fontWeight="bold" fontFamily="monospace">{r[3]}</text>
                <rect x="246" y={y + 2.2} width="56" height="9.8" rx="2" fill={pillBg} />
                <text x="274" y={y + 8.8} fill={pillTxt} fontSize="4.6" fontWeight="bold" textAnchor="middle">{r[4]}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    if (view === "excel") {
      return (
        <svg viewBox="0 0 320 160" className="w-full h-full select-none">
          <rect x="8" y="6" width="304" height="148" rx="6" fill="#ffffff" stroke="#cbd5e1" />
          <rect x="8" y="6" width="304" height="20" rx="6" fill="#14532d" />
          <rect x="8" y="18" width="304" height="8" fill="#14532d" />
          <text x="16" y="18.5" fill="#ffffff" fontSize="7.4" fontWeight="bold">EventFrame_Batch_Report.xls — Elapsed Profile</text>
          <rect x="234" y="10" width="70" height="12" rx="3" fill="#22c55e" /><text x="269" y="18" fill="#052e16" fontSize="5.5" fontWeight="bold" textAnchor="middle">Interval: 1 Min</text>
          <rect x="14" y="31" width="292" height="15" fill="#1e3a5f" />
          <text x="19" y="40.5" fill="#fff" fontSize="5.4" fontWeight="bold">Elapsed Time</text>
          <text x="72" y="40.5" fill="#86efac" fontSize="5.4" fontWeight="bold">Golden Batch</text>
          <text x="132" y="40.5" fill="#fde68a" fontSize="5.4" fontWeight="bold">Target Batch</text>
          <text x="192" y="40.5" fill="#fff" fontSize="5.4" fontWeight="bold">Good Tablet</text>
          <text x="252" y="40.5" fill="#38bdf8" fontSize="5.4" fontWeight="bold">OEE (%)</text>
          {[
            ["T + 00:00:00", "C221126", "A221126", "9,438.05", "81.85%"],
            ["T + 00:01:00", "C221126", "A221126", "9,438.05", "81.85%"],
            ["T + 00:02:00", "C221126", "A221126", "9,438.05", "81.85%"],
            ["T + 00:03:00", "C221126", "A221126", "9,438.05", "81.85%"],
            ["T + 00:10:00", "Batch Ended", "A221126", "9,438.05", "81.50%"],
          ].map((r, idx) => {
            const y = 46 + idx * 16.8;
            const bg = idx === activeRow ? "#dcfce7" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
            return (
              <g key={r[0]}>
                <rect x="14" y={y} width="292" height="16.8" fill={bg} stroke="#cbd5e1" strokeWidth="0.6" />
                <text x="19" y={y + 11} fill="#0f172a" fontSize="5.4" fontWeight="bold" fontFamily="monospace">{r[0]}</text>
                <text x="72" y={y + 11} fill="#15803d" fontSize="5.4" fontFamily="monospace">{r[1]}</text>
                <text x="132" y={y + 11} fill="#b45309" fontSize="5.4" fontFamily="monospace">{r[2]}</text>
                <text x="192" y={y + 11} fill="#0f172a" fontSize="5.5" fontWeight="bold" fontFamily="monospace">{r[3]}</text>
                <text x="252" y={y + 11} fill="#0369a1" fontSize="5.5" fontWeight="bold" fontFamily="monospace">{r[4]}</text>
              </g>
            );
          })}
          <rect x="8" y="134" width="304" height="20" fill="#e2e8f0" />
          <rect x="16" y="137" width="88" height="14" rx="2.5" fill="#cbd5e1" />
          <text x="60" y="146" fill="#334155" fontSize="5.4" fontWeight="bold" textAnchor="middle">Comparison Summary</text>
          <rect x="108" y="137" width="88" height="14" rx="2.5" fill="#ffffff" stroke="#16a34a" strokeWidth="1" />
          <text x="152" y="146" fill="#15803d" fontSize="5.4" fontWeight="bold" textAnchor="middle">Elapsed Time Profile</text>
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <rect x="8" y="6" width="104" height="148" rx="5" fill="#f1f5f9" stroke="#94a3b8" />
        <rect x="8" y="6" width="104" height="16" rx="5" fill="#164273" />
        <rect x="8" y="16" width="104" height="6" fill="#164273" />
        <text x="13" y="16.5" fill="#fff" fontSize="5.4" fontWeight="bold">Event Frame Report Generator</text>
        <rect x="12" y="25" width="46" height="11" rx="2" fill={step === 1 ? "#e2e8f0" : "#164273"} />
        <text x="35" y="32" fill={step === 1 ? "#334155" : "#fff"} fontSize="4.4" fontWeight="bold" textAnchor="middle">Single Event</text>
        <rect x="60" y="25" width="48" height="11" rx="2" fill={step === 1 ? "#164273" : "#e2e8f0"} />
        <text x="84" y="32" fill={step === 1 ? "#fff" : "#334155"} fontSize="4.4" fontWeight="bold" textAnchor="middle">Golden Batch</text>
        <text x="13" y="44" fill="#334155" fontSize="4.4" fontWeight="bold">AF DB &amp; TEMPLATE</text>
        <rect x="13" y="46" width="94" height="10" rx="2" fill="#fff" stroke="#cbd5e1" />
        <text x="16" y="53" fill="#0f172a" fontSize="4.6">TEST_1 • Batch_Event_Tpl ▾</text>
        <text x="13" y="63" fill="#334155" fontSize="4.4" fontWeight="bold">SEARCH BATCH / EVENT</text>
        <rect x="13" y="65" width="64" height="10" rx="2" fill="#fff" stroke="#cbd5e1" />
        <text x="16" y="72" fill="#0f172a" fontSize="4.8" fontFamily="monospace">Para*</text>
        <rect x="79" y="65" width="28" height="10" rx="2" fill="#0284c7" />
        <text x="93" y="71.8" fill="#fff" fontSize="4.4" fontWeight="bold" textAnchor="middle">SEARCH</text>
        <rect x="13" y="79" width="94" height="31" rx="2" fill="#ffffff" stroke="#cbd5e1" />
        <rect x="13" y="79" width="2.2" height="31" fill="#164273" />
        <text x="18" y="87" fill="#0f172a" fontSize="4.5" fontWeight="bold">Tablet_Press_01_PARA 350</text>
        <text x="18" y="94.5" fill="#475569" fontSize="4.3">
          Status: <tspan fill="#15803d" fontWeight="bold">Completed</tspan> • 10m 0s
        </text>
        <text x="18" y="102" fill="#475569" fontSize="4.3">27 Nov 2026, 03:43 pm</text>
        <text x="18" y="108" fill="#0369a1" fontSize="4.2" fontWeight="bold">65 Event Frames Found</text>
        <rect x="17" y="114" width="6" height="6" rx="1" fill="#2563eb" /><text x="26" y="119" fill="#1e293b" fontSize="4.6">Batch No &amp; Duration</text>
        <rect x="17" y="123" width="6" height="6" rx="1" fill="#2563eb" /><text x="26" y="128" fill="#1e293b" fontSize="4.6">Good Tablet &amp; OEE [%]</text>
        <rect x="13" y="134" width="94" height="15" rx="2.5" fill="#dc2626" />
        <text x="60" y="143.5" fill="#fff" fontSize="5.2" fontWeight="bold" textAnchor="middle">GENERATE REPORT</text>

        <rect x="117" y="6" width="195" height="148" rx="5" fill="#ffffff" stroke="#cbd5e1" />
        <rect x="117" y="6" width="195" height="20" rx="5" fill="#0f294a" />
        <rect x="117" y="18" width="195" height="8" fill="#0f294a" />
        <text x="124" y="18" fill="#fff" fontSize="6.4" fontWeight="bold">GOLDEN BATCH COMPARISON</text>
        <text x="306" y="18" fill="#38bdf8" fontSize="5.8" fontWeight="bold" textAnchor="end">PI VISION</text>
        <rect x="122" y="30" width="185" height="16" rx="3" fill="#fffbeb" stroke="#fcd34d" />
        <text x="127" y="39.5" fill="#92400e" fontSize="4.8" fontWeight="bold">
          Cycle Variance: <tspan fill="#b45309" fontFamily="monospace">+1m 40s (+16.7%)</tspan> • Bottleneck Stage Detected
        </text>
        <rect x="122" y="50" width="185" height="12" fill="#1e3a5f" />
        <text x="126" y="58" fill="#fff" fontSize="4.9" fontWeight="bold">Parameter</text>
        <text x="182" y="58" fill="#86efac" fontSize="4.9" fontWeight="bold">Golden</text>
        <text x="220" y="58" fill="#fde68a" fontSize="4.9" fontWeight="bold">Target</text>
        <text x="258" y="58" fill="#fff" fontSize="4.9" fontWeight="bold">Status</text>
        {[
          ["Batch No", "C221126", "A221126", "Differs", true],
          ["Cycle Time", "10m 0s", "11m 40s", "+16.7%", true],
          ["Good Tablet", "9,438.1", "9,438.1", "Matched", false],
          ["OEE (%)", "74.20", "81.85", "+10.3%", true],
          ["Product", "PARA 350", "ASPIRIN", "Differs", true],
        ].map((r, idx) => {
          const y = 62 + idx * 14.5;
          const bg = idx === activeRow ? "#dbeafe" : idx % 2 === 0 ? "#ffffff" : "#f8fafc";
          return (
            <g key={r[0]}>
              <rect x="122" y={y} width="185" height="14.5" fill={bg} stroke="#e2e8f0" strokeWidth="0.5" />
              <text x="126" y={y + 9.5} fill="#0f172a" fontSize="5" fontWeight="bold">{r[0]}</text>
              <text x="182" y={y + 9.5} fill="#15803d" fontSize="5" fontFamily="monospace">{r[1]}</text>
              <text x="220" y={y + 9.5} fill="#b45309" fontSize="5" fontFamily="monospace">{r[2]}</text>
              <text x="258" y={y + 9.5} fill={r[4] ? "#b91c1c" : "#15803d"} fontSize="4.9" fontWeight="bold">{r[3]}</text>
            </g>
          );
        })}
        <rect x="122" y="139" width="58" height="10" rx="2" fill="#fee2e2" /><text x="151" y="146" fill="#b91c1c" fontSize="4.6" fontWeight="bold" textAnchor="middle">A4 Landscape PDF</text>
        <rect x="184" y="139" width="62" height="10" rx="2" fill="#dcfce7" /><text x="215" y="146" fill="#15803d" fontSize="4.6" fontWeight="bold" textAnchor="middle">2-Sheet Excel (.xls)</text>
        <rect x="250" y="139" width="57" height="10" rx="2" fill="#e0f2fe" /><text x="278.5" y="146" fill="#0369a1" fontSize="4.6" fontWeight="bold" textAnchor="middle">T+00:00:00</text>
      </svg>
    );
  }

  // 10. 3D ROTATING EQUIPMENT
  const model = interactive ? simState.equipModel : "all";
  const running = interactive ? simState.equipRun : true;
  const spinCls = running ? "spin-fast" : "";
  const metalSingleId = `metalBlueSingle_${uid}`;
  const metal3DId = `metalBlue3D_${uid}`;

  if (model !== "all") {
    const rpmVal = running ? (model === "pump" ? "63.20 rpm" : "35.20 rpm") : "0.00 rpm";
    const badgeColor = running ? "#22c55e" : "#ef4444";
    const badgeLabel = running ? "● RUNNING" : "● STOPPED";

    return (
      <svg viewBox="0 0 320 160" className="w-full h-full select-none">
        <defs>
          <linearGradient id={metalSingleId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7aa2c4" />
            <stop offset="45%" stopColor="#284b6e" />
            <stop offset="100%" stopColor="#0f2338" />
          </linearGradient>
        </defs>
        <g transform="translate(160,58) scale(1.36)">
          {model === "motor" && (
            <>
              <rect x="-34" y="18" width="68" height="6" rx="1.5" fill="#64748b" stroke="#94a3b8" />
              <rect x="-26" y="-14" width="52" height="32" rx="5" fill={`url(#${metalSingleId})`} stroke="#93c5fd" strokeWidth="1" />
              <rect x="-10" y="-22" width="20" height="8" rx="1.5" fill="#475569" stroke="#94a3b8" />
              <rect x="-38" y="-3" width="12" height="6" fill="#94a3b8" />
              <circle cx="24" cy="2" r="11" fill="#1e293b" stroke="#94a3b8" />
              <g transform="translate(24,2)">
                <g className={spinCls}>
                  <line x1="-8" y1="0" x2="8" y2="0" stroke="#e2e8f0" strokeWidth="2.2" />
                  <line x1="0" y1="-8" x2="0" y2="8" stroke="#e2e8f0" strokeWidth="2.2" />
                </g>
              </g>
            </>
          )}
          {model === "pump" && (
            <>
              <rect x="-38" y="18" width="76" height="6" rx="1.5" fill="#64748b" stroke="#94a3b8" />
              <rect x="-34" y="-8" width="28" height="22" rx="4" fill={`url(#${metalSingleId})`} stroke="#93c5fd" />
              <circle cx="12" cy="2" r="18" fill={`url(#${metalSingleId})`} stroke="#93c5fd" strokeWidth="1.2" />
              <rect x="6" y="-23" width="12" height="9" fill="#475569" stroke="#94a3b8" />
              <circle cx="12" cy="2" r="10" fill="#0f172a" stroke="#64748b" />
              <g transform="translate(12,2)">
                <g className={spinCls}>
                  <line x1="-8" y1="0" x2="8" y2="0" stroke="#38bdf8" strokeWidth="2.2" />
                  <line x1="0" y1="-8" x2="0" y2="8" stroke="#38bdf8" strokeWidth="2.2" />
                  <line x1="-6" y1="-6" x2="6" y2="6" stroke="#38bdf8" strokeWidth="1.5" />
                </g>
              </g>
            </>
          )}
          {model === "turbine" && (
            <>
              <rect x="-36" y="18" width="72" height="6" rx="1.5" fill="#64748b" stroke="#94a3b8" />
              <polygon points="-22,-12 18,-18 18,18 -22,12" fill={`url(#${metalSingleId})`} stroke="#93c5fd" strokeWidth="1.1" />
              <rect x="4" y="-25" width="10" height="8" fill="#475569" stroke="#94a3b8" />
              <rect x="-36" y="-2" width="14" height="4" fill="#94a3b8" />
              <line x1="18" y1="0" x2="34" y2="0" stroke="#cbd5e1" strokeWidth="2.2" />
              <g transform="translate(34,0)">
                <g className={spinCls}>
                  <line x1="0" y1="-10" x2="0" y2="10" stroke="#fbbf24" strokeWidth="2.2" />
                  <circle cy="-10" r="2.2" fill="#fbbf24" />
                  <circle cy="10" r="2.2" fill="#fbbf24" />
                </g>
              </g>
            </>
          )}
        </g>
        <text x="160" y="122" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle" fontFamily="monospace">{rpmVal}</text>
        <rect x="118" y="130" width="84" height="18" rx="9" fill="rgba(0,0,0,0.45)" stroke={badgeColor} strokeWidth="1.4" />
        <text x="160" y="142" fill={badgeColor} fontSize="8.4" fontWeight="bold" textAnchor="middle">{badgeLabel}</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 160" className="w-full h-full select-none">
      <defs>
        <linearGradient id={metal3DId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7aa2c4" />
          <stop offset="45%" stopColor="#284b6e" />
          <stop offset="100%" stopColor="#0f2338" />
        </linearGradient>
      </defs>
      <g transform="translate(54,60)">
        <rect x="-26" y="16" width="52" height="5" rx="1" fill="#64748b" stroke="#94a3b8" />
        <rect x="-20" y="-11" width="40" height="25" rx="4" fill={`url(#${metal3DId})`} stroke="#93c5fd" strokeWidth="0.9" />
        <rect x="-8" y="-17" width="16" height="6" rx="1" fill="#475569" stroke="#94a3b8" />
        <rect x="-30" y="-2" width="10" height="4.5" fill="#94a3b8" />
        <circle cx="19" cy="1.5" r="8.5" fill="#1e293b" stroke="#94a3b8" />
        <g transform="translate(19,1.5)">
          <g className="spin-med">
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#e2e8f0" strokeWidth="1.6" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#e2e8f0" strokeWidth="1.6" />
          </g>
        </g>
        <text y="47" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">35.20 rpm</text>
        <rect x="-31" y="55" width="62" height="15" rx="7.5" fill="rgba(0,0,0,0.4)" stroke="#22c55e" strokeWidth="1.2" />
        <text y="65" fill="#22c55e" fontSize="7" fontWeight="bold" textAnchor="middle">● RUNNING</text>
      </g>
      <g transform="translate(160,60)">
        <rect x="-30" y="16" width="60" height="5" rx="1" fill="#64748b" stroke="#94a3b8" />
        <rect x="-27" y="-6" width="22" height="18" rx="3" fill={`url(#${metal3DId})`} stroke="#93c5fd" strokeWidth="0.9" />
        <circle cx="10" cy="2" r="14" fill={`url(#${metal3DId})`} stroke="#93c5fd" strokeWidth="1" />
        <rect x="5" y="-18" width="10" height="7" fill="#475569" stroke="#94a3b8" />
        <circle cx="10" cy="2" r="8" fill="#0f172a" stroke="#64748b" />
        <g transform="translate(10,2)">
          <g className="spin-fast">
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#38bdf8" strokeWidth="1.6" />
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#38bdf8" strokeWidth="1.6" />
          </g>
        </g>
        <text y="47" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">63.20 rpm</text>
        <rect x="-31" y="55" width="62" height="15" rx="7.5" fill="rgba(0,0,0,0.4)" stroke="#22c55e" strokeWidth="1.2" />
        <text y="65" fill="#22c55e" fontSize="7" fontWeight="bold" textAnchor="middle">● RUNNING</text>
      </g>
      <g transform="translate(266,60)">
        <rect x="-28" y="16" width="56" height="5" rx="1" fill="#64748b" stroke="#94a3b8" />
        <polygon points="-17,-9 14,-14 14,14 -17,9" fill={`url(#${metal3DId})`} stroke="#93c5fd" strokeWidth="0.9" />
        <rect x="3" y="-20" width="8" height="6" fill="#475569" stroke="#94a3b8" />
        <rect x="-28" y="-1.5" width="11" height="3.5" fill="#94a3b8" />
        <line x1="14" y1="0" x2="26" y2="0" stroke="#cbd5e1" strokeWidth="1.8" />
        <line x1="26" y1="-8" x2="26" y2="8" stroke="#cbd5e1" strokeWidth="1.8" />
        <text y="47" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="monospace">0.00 rpm</text>
        <rect x="-31" y="55" width="62" height="15" rx="7.5" fill="rgba(0,0,0,0.4)" stroke="#ef4444" strokeWidth="1.2" />
        <text y="65" fill="#ef4444" fontSize="7" fontWeight="bold" textAnchor="middle">● STOPPED</text>
      </g>
    </svg>
  );
}
