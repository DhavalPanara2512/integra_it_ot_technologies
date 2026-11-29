import { useEffect, useRef, useState } from "react";
import { customSymbols, symbolCategories } from "../../data/servicesSymbolsData";
import SymbolArtRenderer, {
  formatManualNow,
  initialSimState,
  playAlarmBeep,
} from "./SymbolArtRenderer";

export default function CustomSymbolLibrary({
  viewMode, // "gallery" | "detail"
  selectedIdx,
  onSelectSymbol,
  onBackToGallery,
  onOpenEnquiry,
  onOpenCustomRequest,
}) {
  const [filterCat, setFilterCat] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [simState, setSimState] = useState(initialSimState);
  const [isStreaming, setIsStreaming] = useState(false);
  const [liveTs, setLiveTs] = useState(() => new Date().toLocaleTimeString());
  const detailTopRef = useRef(null);
  const galleryScrollRef = useRef(null);

  const selected = customSymbols[selectedIdx] || customSymbols[0];
  const filteredSymbols = customSymbols
    .map((sym, idx) => ({ ...sym, idx }))
    .filter((sym) => filterCat === "all" || sym.cat === filterCat);

  // Keyboard shortcuts when Detail View is open
  useEffect(() => {
    if (viewMode !== "detail") return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        onBackToGallery();
      } else if (e.key === "ArrowRight") {
        onSelectSymbol((selectedIdx + 1) % customSymbols.length);
      } else if (e.key === "ArrowLeft") {
        onSelectSymbol((selectedIdx - 1 + customSymbols.length) % customSymbols.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, selectedIdx, onBackToGallery, onSelectSymbol]);

  // Reset detail simulator tab, streaming, and scroll position when symbol changes
  useEffect(() => {
    setActiveTab("overview");
    setIsStreaming(false);
    setSimState((prev) => ({
      ...prev,
      manualAutoOn: false,
      manualMode: "modified",
    }));
    setLiveTs(new Date().toLocaleTimeString());
    if (detailTopRef.current) {
      detailTopRef.current.scrollTop = 0;
    }
  }, [selectedIdx, viewMode]);

  // Reset gallery scroll position when switching category filters or returning to gallery
  useEffect(() => {
    if (viewMode === "gallery" && galleryScrollRef.current) {
      galleryScrollRef.current.scrollTop = 0;
    }
  }, [filterCat, viewMode]);

  // Gallery Live Auto-Simulation Loop (matches original HTML intervals)
  useEffect(() => {
    if (viewMode !== "gallery") return;

    const galleryTimer = setInterval(() => {
      if (document.hidden) return;
      setSimState((prev) => {
        const pieModes = ["donut", "pie", "half"];
        const nextPie = pieModes[(pieModes.indexOf(prev.pie) + 1) % pieModes.length];
        return {
          ...prev,
          gauge: Math.max(15, Math.min(96, +(prev.gauge + (Math.random() * 16 - 8)).toFixed(1))),
          tankPct: Math.max(12, Math.min(92, +(prev.tankPct + (Math.random() * 18 - 9)).toFixed(1))),
          histStep: (prev.histStep + 1) % prev.histSeries.length,
          tagSaved: !prev.tagSaved,
          reportStep: (prev.reportStep + 1) % 3,
          efStep: (prev.efStep + 1) % 3,
          pieTick: (prev.pieTick || 0) + 1,
          pie: nextPie,
        };
      });
    }, 1700);

    const manualTimer = setInterval(() => {
      if (document.hidden) return;
      setSimState((prev) => {
        if (prev.manualMode === "modified") {
          const ts = formatManualNow();
          return { ...prev, manualMode: "synced", manualSyncedTs1: ts, manualSyncedTs2: ts };
        }
        return {
          ...prev,
          manualMode: "modified",
          manualVal1: (110 + Math.random() * 12).toFixed(2),
          manualVal2: (12 + Math.random() * 5).toFixed(2),
        };
      });
    }, 1400);

    return () => {
      clearInterval(galleryTimer);
      clearInterval(manualTimer);
    };
  }, [viewMode]);

  // Detail View Auto-Stream Simulator Loop
  useEffect(() => {
    if (viewMode !== "detail") return;
    const isManualAuto = selected.type === "manual" && simState.manualAutoOn;
    if (!isStreaming && !isManualAuto) return;

    const intervalMs = selected.type === "manual" ? 1400 : 1700;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setLiveTs(new Date().toLocaleTimeString());

      setSimState((prev) => {
        if (selected.type === "manual") {
          if (prev.manualMode === "modified") {
            const ts = formatManualNow();
            return { ...prev, manualMode: "synced", manualSyncedTs1: ts, manualSyncedTs2: ts };
          }
          return {
            ...prev,
            manualMode: "modified",
            manualVal1: (110 + Math.random() * 12).toFixed(2),
            manualVal2: (12 + Math.random() * 5).toFixed(2),
          };
        }

        if (selected.type === "gauge") {
          return { ...prev, gauge: Math.max(12, Math.min(98, +(prev.gauge + (Math.random() * 14 - 7)).toFixed(1))) };
        }
        if (selected.type === "tank") {
          return {
            ...prev,
            tankGeom: prev.tankGeom === "all" ? "ss" : prev.tankGeom,
            tankPct: Math.max(10, Math.min(95, +(prev.tankPct + (Math.random() * 12 - 6)).toFixed(1))),
          };
        }
        if (selected.type === "alarm") {
          const states = ["normal", "high", "ack", "low"];
          return { ...prev, alarm: states[(states.indexOf(prev.alarm) + 1) % states.length] };
        }
        if (selected.type === "equip3d") {
          return {
            ...prev,
            equipModel: prev.equipModel === "all" ? "pump" : prev.equipModel,
            equipRun: !prev.equipRun,
          };
        }
        if (selected.type === "pie") {
          const modes = ["donut", "pie", "half"];
          return {
            ...prev,
            pieTick: (prev.pieTick || 0) + 1,
            pie: modes[(modes.indexOf(prev.pie) + 1) % modes.length],
          };
        }
        if (selected.type === "histogram") {
          return { ...prev, histStep: (prev.histStep + 1) % prev.histSeries.length };
        }
        if (selected.type === "tageditor") {
          return {
            ...prev,
            tagStep: (prev.tagStep + 1) % prev.tagRows.length,
            tagSaved: !prev.tagSaved,
          };
        }
        if (selected.type === "reportgen") {
          const views = ["all", "pdf", "excel"];
          return {
            ...prev,
            reportStep: (prev.reportStep + 1) % 3,
            reportView: views[(views.indexOf(prev.reportView) + 1) % views.length],
          };
        }
        if (selected.type === "efreport") {
          const views = ["all", "golden", "excel"];
          return {
            ...prev,
            efStep: (prev.efStep + 1) % 3,
            efView: views[(views.indexOf(prev.efView) + 1) % views.length],
          };
        }
        return prev;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [viewMode, selected.type, isStreaming, simState.manualAutoOn]);

  const updateSim = (patch) => {
    setSimState((prev) => ({ ...prev, ...patch }));
  };

  const simBtnClass = (active) =>
    `rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-bold border transition-all ${
      active
        ? "bg-sky-500 border-sky-400 text-white shadow-md shadow-sky-500/25"
        : "bg-white/5 border-white/10 text-slate-300 hover:border-sky-400/40 hover:text-white"
    }`;

  function renderSimControls(type) {
    if (type === "pie") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Interactive Layout:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.pie === "donut")} onClick={() => updateSim({ pie: "donut" })}>Donut</button>
            <button type="button" className={simBtnClass(simState.pie === "pie")} onClick={() => updateSim({ pie: "pie" })}>Classic Pie</button>
            <button type="button" className={simBtnClass(simState.pie === "half")} onClick={() => updateSim({ pie: "half" })}>Half-Donut</button>
          </div>
        </div>
      );
    }

    if (type === "gauge") {
      return (
        <div className="space-y-3 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sweep Angle:</span>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={simBtnClass(simState.gaugeSweep === "360")} onClick={() => updateSim({ gaugeSweep: "360" })}>360° Round</button>
              <button type="button" className={simBtnClass(simState.gaugeSweep === "270")} onClick={() => updateSim({ gaugeSweep: "270" })}>270° Dial</button>
              <button type="button" className={simBtnClass(simState.gaugeSweep === "180")} onClick={() => updateSim({ gaugeSweep: "180" })}>180° Half</button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">OEE Value:</span>
            <div className="flex flex-wrap gap-1.5">
              {[22, 54, 84.5, 96].map((v) => (
                <button key={v} type="button" className={simBtnClass(simState.gauge === v)} onClick={() => updateSim({ gauge: v })}>
                  {v}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="0.5"
            aria-label="Gauge value slider"
            value={simState.gauge}
            onChange={(e) => updateSim({ gauge: parseFloat(e.target.value) })}
            className="sim-slider"
          />
        </div>
      );
    }

    if (type === "alarm") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Simulate State:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.alarm === "all")} onClick={() => updateSim({ alarm: "all" })}>4-State</button>
            <button type="button" className={simBtnClass(simState.alarm === "high")} onClick={() => { updateSim({ alarm: "high" }); playAlarmBeep(); }}>High</button>
            <button type="button" className={simBtnClass(simState.alarm === "ack")} onClick={() => updateSim({ alarm: "ack" })}>Ackn</button>
            <button type="button" className={simBtnClass(simState.alarm === "normal")} onClick={() => updateSim({ alarm: "normal" })}>Normal</button>
            <button type="button" className={simBtnClass(simState.alarm === "low")} onClick={() => { updateSim({ alarm: "low" }); playAlarmBeep(); }}>Low</button>
          </div>
        </div>
      );
    }

    if (type === "manual") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Archive Entry State:</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={simBtnClass(simState.manualMode === "modified")}
              onClick={() => updateSim({
                manualMode: "modified",
                manualVal1: (110 + Math.random() * 12).toFixed(2),
                manualVal2: (12 + Math.random() * 5).toFixed(2),
              })}
            >
              Simulate Edit
            </button>
            <button
              type="button"
              className={simBtnClass(simState.manualMode === "synced")}
              onClick={() => {
                const ts = formatManualNow();
                updateSim({ manualMode: "synced", manualSyncedTs1: ts, manualSyncedTs2: ts });
              }}
            >
              Save to Archive ✓
            </button>
          </div>
        </div>
      );
    }

    if (type === "histogram") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Comparison Mode:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.histMode === "hourly")} onClick={() => updateSim({ histMode: "hourly" })}>Hourly (1h)</button>
            <button type="button" className={simBtnClass(simState.histMode === "shift")} onClick={() => updateSim({ histMode: "shift" })}>Shift-Wise (A/B)</button>
            <button type="button" className={simBtnClass(simState.histLine)} onClick={() => updateSim({ histLine: !simState.histLine })}>Line Overlay</button>
          </div>
        </div>
      );
    }

    if (type === "tageditor") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Editor Mode &amp; Batch:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.tagTab === "pitag")} onClick={() => updateSim({ tagTab: "pitag" })}>PI Tag Tab</button>
            <button type="button" className={simBtnClass(simState.tagTab === "af")} onClick={() => updateSim({ tagTab: "af" })}>PI AF Tab</button>
            <button type="button" className={simBtnClass(simState.tagSaved)} onClick={() => updateSim({ tagSaved: !simState.tagSaved })}>
              {simState.tagSaved ? "Simulate Edit" : "Save All ✓"}
            </button>
          </div>
        </div>
      );
    }

    if (type === "tank") {
      return (
        <div className="space-y-3 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Vessel Geometry:</span>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className={simBtnClass(simState.tankGeom === "all")} onClick={() => updateSim({ tankGeom: "all" })}>3-Vessels</button>
              <button type="button" className={simBtnClass(simState.tankGeom === "cyl")} onClick={() => updateSim({ tankGeom: "cyl" })}>Cylindrical</button>
              <button type="button" className={simBtnClass(simState.tankGeom === "capsule")} onClick={() => updateSim({ tankGeom: "capsule" })}>Capsule</button>
              <button type="button" className={simBtnClass(simState.tankGeom === "ss")} onClick={() => updateSim({ tankGeom: "ss" })}>Stainless</button>
            </div>
          </div>
          {simState.tankGeom !== "all" && (
            <input
              type="range"
              min="5"
              max="98"
              step="0.5"
              aria-label="Tank level percentage slider"
              value={simState.tankPct}
              onChange={(e) => updateSim({ tankPct: parseFloat(e.target.value) })}
              className="sim-slider"
            />
          )}
        </div>
      );
    }

    if (type === "efreport") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Event Frame Output:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.efView === "all")} onClick={() => updateSim({ efView: "all" })}>Side Panel + Batch</button>
            <button type="button" className={simBtnClass(simState.efView === "golden")} onClick={() => updateSim({ efView: "golden" })}>Golden Batch PDF</button>
            <button type="button" className={simBtnClass(simState.efView === "excel")} onClick={() => updateSim({ efView: "excel" })}>Excel (T+00:00)</button>
          </div>
        </div>
      );
    }

    if (type === "reportgen") {
      return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">Report Output Preview:</span>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={simBtnClass(simState.reportView === "all")} onClick={() => updateSim({ reportView: "all" })}>Side Panel + KPI</button>
            <button type="button" className={simBtnClass(simState.reportView === "pdf")} onClick={() => updateSim({ reportView: "pdf" })}>A4 PDF Summary</button>
            <button type="button" className={simBtnClass(simState.reportView === "excel")} onClick={() => updateSim({ reportView: "excel" })}>Excel (.xls) Data</button>
          </div>
        </div>
      );
    }

    // equip3d
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 w-full">
        <span className="font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">3D Model &amp; Rotor:</span>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={simBtnClass(simState.equipModel === "all")} onClick={() => updateSim({ equipModel: "all" })}>3-Lineup</button>
          <button type="button" className={simBtnClass(simState.equipModel === "motor")} onClick={() => updateSim({ equipModel: "motor" })}>Motor</button>
          <button type="button" className={simBtnClass(simState.equipModel === "pump")} onClick={() => updateSim({ equipModel: "pump" })}>Pump</button>
          <button type="button" className={simBtnClass(simState.equipModel === "turbine")} onClick={() => updateSim({ equipModel: "turbine" })}>Turbine</button>
          {simState.equipModel !== "all" && (
            <button type="button" className={simBtnClass(simState.equipRun)} onClick={() => updateSim({ equipRun: !simState.equipRun })}>
              {simState.equipRun ? "Stop" : "Run"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // DETAIL VIEW
  // =========================================================================
  if (viewMode === "detail") {
    const isManualAuto = selected.type === "manual" && simState.manualAutoOn;
    const streamActive = selected.type === "manual" ? isManualAuto : isStreaming;

    const handleToggleStream = () => {
      if (selected.type === "manual") {
        updateSim({ manualAutoOn: !simState.manualAutoOn });
      } else {
        setIsStreaming((s) => !s);
      }
    };

    const handleJump = (val) => {
      if (val === "") return;
      const idx = parseInt(val, 10);
      if (!Number.isNaN(idx) && customSymbols[idx]) {
        onSelectSymbol(idx);
      }
    };

    return (
      <div ref={detailTopRef} className="space-y-5 lg:h-full lg:overflow-y-auto custom-scrollbar lg:pr-1">
        {/* TOP NAVIGATION BAR */}
        <div className="panel-static p-4 border border-white/15 bg-[#0e1726]/90 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToGallery}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-mono font-bold text-sky-300 hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-white transition-all"
          >
            ← Back to Symbol Library
          </button>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
            <select
              aria-label="Switch Symbol"
              value={String(selectedIdx)}
              onChange={(e) => handleJump(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#08101d] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-sky-400 max-w-[230px] flex-1 sm:flex-initial"
            >
              {customSymbols.map((s, idx) => (
                <option key={s.name} value={String(idx)}>
                  {s.jumpLabel}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#08101d] overflow-hidden">
              <button
                type="button"
                onClick={() => onSelectSymbol((selectedIdx - 1 + customSymbols.length) % customSymbols.length)}
                className="px-3 py-2 text-xs font-mono font-bold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                ‹ Prev
              </button>
              <span className="px-2.5 py-2 text-xs font-mono font-bold text-sky-400 border-x border-white/10">
                {String(selectedIdx + 1).padStart(2, "0")} / {customSymbols.length}
              </span>
              <button
                type="button"
                onClick={() => onSelectSymbol((selectedIdx + 1) % customSymbols.length)}
                className="px-3 py-2 text-xs font-mono font-bold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                Next ›
              </button>
            </div>
          </div>
        </div>

        {/* SIMULATOR + DETAIL GRID */}
        <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr] lg:items-start">
          {/* LEFT: INTERACTIVE SIMULATOR CANVAS */}
          <div className="panel-static p-4 sm:p-5 border border-white/15 bg-[#0e1726] space-y-4 min-w-0">
            <div className="rounded-xl border border-white/10 bg-[#060c17] p-3 sm:p-4 h-56 sm:h-64 flex items-center justify-center overflow-hidden">
              <SymbolArtRenderer type={selected.type} simState={simState} interactive={true} />
            </div>

            {/* SIMULATOR CONTROLS BAR */}
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              {renderSimControls(selected.type)}
            </div>

            {/* PI VISION LIVE STREAM CARD */}
            <div className="rounded-xl border border-sky-400/20 bg-sky-500/5 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${streamActive ? "bg-emerald-400 animate-ping" : "bg-slate-500"}`} />
                  PI Vision Live Stream
                </span>
                <button
                  type="button"
                  onClick={handleToggleStream}
                  className={`rounded-lg px-3 py-1.5 font-mono text-[11px] font-bold border transition-all ${
                    streamActive
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                      : "bg-sky-500/15 border-sky-400/40 text-sky-300 hover:bg-sky-500/25 hover:text-white"
                  }`}
                >
                  {selected.type === "manual"
                    ? streamActive
                      ? "● AUTO SIMULATOR ON"
                      : "▶ START AUTO SIMULATOR"
                    : streamActive
                    ? "● LIVE STREAMING"
                    : "▶ AUTO-SIMULATE"}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 border-t border-white/10 pt-2">
                <code className="text-sky-300 break-all">{selected.piTagPath}</code>
                <span className="text-slate-300">{liveTs}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: INFORMATION & SPECS TABS */}
          <div className="panel-static p-5 sm:p-6 border border-white/15 bg-[#0e1726]/90 space-y-5 min-w-0">
            <div className="space-y-2">
              <span className="eyebrow text-[10px]">CUSTOM PI VISION SYMBOL</span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white">{selected.name}</h3>
              <p className="text-xs sm:text-sm leading-6 text-slate-300">{selected.desc}</p>
            </div>

            {/* TABS */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
              {[
                { id: "overview", label: "Overview" },
                { id: "features", label: "Key Features" },
                { id: "specs", label: "Technical Details" },
                { id: "apps", label: "Applications" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                    activeTab === t.id
                      ? "bg-sky-500 text-white shadow-md shadow-sky-500/25"
                      : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB PANELS */}
            {activeTab === "overview" && (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm leading-6 text-slate-300">{selected.overview}</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {selected.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-slate-200"
                    >
                      <span className="text-emerald-400 font-bold flex-shrink-0">✓</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "features" && (
              <div className="space-y-3">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">Core Capabilities</div>
                <ul className="space-y-2.5">
                  {selected.fullFeatures.map((item) => (
                    <li key={item} className="flex gap-2.5 items-start text-xs sm:text-sm leading-6 text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-400 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="space-y-3">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">
                  Configuration &amp; Technical Notes
                </div>
                <ul className="space-y-2.5">
                  {selected.specs.map((item) => (
                    <li key={item} className="flex gap-2.5 items-start text-xs sm:text-sm leading-6 text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-integra-orange flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "apps" && (
              <div className="space-y-3">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">
                  Industrial Use Cases
                </div>
                <ul className="space-y-2.5">
                  {selected.apps.map((item) => (
                    <li key={item} className="flex gap-2.5 items-start text-xs sm:text-sm leading-6 text-slate-300">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* ACTION CTAS */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenEnquiry("Contact Us", selected.name)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/10 px-4 py-2.5 text-xs font-mono font-bold text-sky-300 hover:bg-sky-500 hover:text-white transition-all"
              >
                ✉ Request Demo / Contact
              </button>
              <button
                type="button"
                onClick={() => onOpenEnquiry("Buy This Symbol", selected.name)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-mono font-bold text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 transition-all"
              >
                🛒 License This Symbol
              </button>
            </div>
          </div>
        </div>

        {/* REQUEST CUSTOM SYMBOL BANNER */}
        <div className="panel-static p-5 sm:p-6 border border-sky-400/25 bg-gradient-to-r from-[#0e1726] via-[#0e1726] to-sky-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display text-lg font-bold text-white">Need a Completely New Custom Symbol?</h4>
            <p className="text-xs sm:text-sm text-slate-300">
              Share your requirement and request a custom PI Vision development.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCustomRequest}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-integra-orange px-5 py-3 text-xs font-mono font-bold text-white hover:bg-orange-500 shadow-lg shadow-orange-500/25 transition-all flex-shrink-0"
          >
            ＋ Request Custom Symbol →
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // GALLERY VIEW
  // =========================================================================
  return (
    <div className="panel-static p-4 sm:p-5 border border-white/15 bg-[#0e1726]/90 flex flex-col gap-4 lg:h-full">
      {/* HEADER + FILTERS + JUMP MENU */}
      <div className="space-y-3.5 pb-4 border-b border-white/10 flex-shrink-0">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Custom PI Vision Symbol Library
            </h3>
            <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-bold text-sky-300">
              {filteredSymbols.length} / {customSymbols.length} Symbols
            </span>
          </div>

          <select
            aria-label="Jump to Symbol"
            value=""
            onChange={(e) => {
              if (e.target.value !== "") {
                onSelectSymbol(parseInt(e.target.value, 10));
              }
            }}
            className="rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2 text-xs font-semibold text-white outline-none focus:border-sky-400 w-full lg:w-auto"
          >
            <option value="">▾ Jump to Symbol...</option>
            {customSymbols.map((s, idx) => (
              <option key={s.name} value={String(idx)}>
                {s.jumpLabel}
              </option>
            ))}
          </select>
        </div>

        {/* FILTER PILLS */}
        <div className="flex flex-wrap gap-2">
          {symbolCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCat(cat.id)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-bold border transition-all ${
                filterCat === cat.id
                  ? "bg-sky-500 border-sky-400 text-white shadow-md shadow-sky-500/20"
                  : "bg-white/5 border-white/10 text-slate-300 hover:border-sky-400/40 hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-slate-300">
          Click any custom symbol card to test its live interactive simulator, core capabilities, configuration notes, and industrial use cases.
        </p>
      </div>

      {/* SCROLLABLE GALLERY BODY: CARDS GRID + REQUEST BANNER */}
      <div
        ref={galleryScrollRef}
        className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto custom-scrollbar lg:pr-2 space-y-5"
      >
        {/* LIVE 10-SYMBOL CARDS GRID */}
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2">
        {filteredSymbols.map((sym) => (
          <article
            key={sym.name}
            onClick={() => onSelectSymbol(sym.idx)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectSymbol(sym.idx);
              }
            }}
            className="panel group cursor-pointer min-w-0 p-4 sm:p-5 border border-white/10 bg-[#0e1726]/85 hover:border-sky-400/50 hover:bg-[#121e33] flex flex-col justify-between gap-4 transition-all duration-300"
          >
            <div className="space-y-4">
              {/* LIVE AUTO-ANIMATED SVG STAGE */}
              <div className="rounded-xl border border-white/10 bg-[#060c17] p-2.5 h-44 sm:h-48 flex items-center justify-center overflow-hidden">
                <SymbolArtRenderer type={sym.type} simState={simState} interactive={false} />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-integra-orange">
                  SYMBOL {String(sym.idx + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                  {sym.badge}
                </span>
              </div>

              <div>
                <h4 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-sky-300 transition-colors">
                  {sym.name}
                </h4>
                <p className="mt-1.5 text-xs leading-5 text-slate-300">{sym.desc}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {sym.tags.map((tg) => (
                  <span
                    key={tg}
                    className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                  >
                    {tg}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-sky-400 group-hover:text-sky-300">
              <span>Explore Capabilities &amp; Live Simulator</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
          </article>
        ))}
        </div>

        {/* REQUEST CUSTOM SYMBOL BANNER */}
        <div className="panel-static p-5 sm:p-6 border border-sky-400/25 bg-gradient-to-r from-[#0e1726] via-[#0e1726] to-sky-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-display text-lg font-bold text-white">Need a Completely New Custom Symbol?</h4>
            <p className="text-xs sm:text-sm text-slate-300">
              Share your plant KPI or operator workflow requirement for custom PI Vision development.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCustomRequest}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-integra-orange px-5 py-3 text-xs font-mono font-bold text-white hover:bg-orange-500 shadow-lg shadow-orange-500/25 transition-all flex-shrink-0"
          >
            ＋ Request Custom Symbol →
          </button>
        </div>
      </div>
    </div>
  );
}
