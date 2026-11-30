import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHero from "../components/sections/PageHero";
import SectionHeading from "../components/sections/SectionHeading";
import CustomSymbolLibrary from "../components/services/CustomSymbolLibrary";
import ServiceEnquiryForm from "../components/services/ServiceEnquiryForm";
import {
  howWeWorkSteps,
  serviceDeliverySteps,
  serviceDomains,
  servicesHeroStats,
  servicesPageIntro,
} from "../data/servicesSymbolsData";

export default function ServicesPage() {
  // Default to PI Vision Custom Symbol Creation (index 1) so the 10 live symbols are immediately accessible
  const [activeDomainIdx, setActiveDomainIdx] = useState(1);
  // subView: "gallery" | "detail" | "enquiry" | "custom"
  const [symbolViewMode, setSymbolViewMode] = useState("gallery");
  const [selectedSymbolIdx, setSelectedSymbolIdx] = useState(0);
  const [formState, setFormState] = useState({ mode: null, kind: "Contact Us", target: "" });
  const [toastMsg, setToastMsg] = useState("");

  const [searchParams] = useSearchParams();

  // On mount (and when ?domain= param changes), jump to the right service domain
  useEffect(() => {
    const domainId = searchParams.get("domain");
    if (domainId) {
      const idx = serviceDomains.findIndex((d) => d.id === domainId);
      if (idx !== -1) {
        setActiveDomainIdx(idx);
        setFormState({ mode: null, kind: "Contact Us", target: "" });
        if (serviceDomains[idx]?.isSymbolLibrary) setSymbolViewMode("gallery");
        // Scroll to workspace after short delay to allow paint
        setTimeout(() => {
          const el = document.getElementById("services-workspace");
          if (el) {
            const header = document.querySelector("header");
            const offset = header ? Math.ceil(header.getBoundingClientRect().height) + 18 : 96;
            const top = el.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
          }
        }, 100);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const workspaceRef = useRef(null);
  const workspaceGridRef = useRef(null);
  const viewportRef = useRef(null);
  const serviceScrollRef = useRef(null);
  const toastTimerRef = useRef(null);

  const activeDomain = serviceDomains[activeDomainIdx] || serviceDomains[0];

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 4500);
  };

  const scrollToTarget = (targetRef, { alwaysAlign = false } = {}) => {
    const el = targetRef?.current || workspaceGridRef.current || workspaceRef.current;
    if (!el) return;
    const header = document.querySelector("header");
    const headerOffset = header ? Math.ceil(header.getBoundingClientRect().height) + 18 : 96;
    const rect = el.getBoundingClientRect();
    if (!alwaysAlign && rect.top >= headerOffset - 4 && rect.top <= headerOffset + 48) {
      return;
    }
    const targetTop = Math.max(0, rect.top + window.scrollY - headerOffset);
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  const scrollToWorkspace = () => {
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    window.requestAnimationFrame(() => {
      scrollToTarget(isDesktop ? workspaceGridRef : viewportRef, { alwaysAlign: true });
    });
  };

  const handleSelectDomain = (idx) => {
    setActiveDomainIdx(idx);
    setFormState({ mode: null, kind: "Contact Us", target: "" });
    if (serviceDomains[idx]?.isSymbolLibrary) {
      setSymbolViewMode("gallery");
    }
    if (serviceScrollRef.current) {
      serviceScrollRef.current.scrollTop = 0;
    }
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    window.requestAnimationFrame(() => {
      scrollToTarget(isDesktop ? workspaceGridRef : viewportRef, { alwaysAlign: !isDesktop });
    });
  };

  const handleOpenEnquiry = (kind, targetName) => {
    setFormState({ mode: "enquiry", kind, target: targetName });
    scrollToWorkspace();
  };

  const handleOpenCustomRequest = () => {
    setFormState({ mode: "custom", kind: "Custom Symbol Request", target: "Custom PI Vision Symbol" });
    scrollToWorkspace();
  };

  const handleBackToLibrary = () => {
    setFormState({ mode: null, kind: "Contact Us", target: "" });
    setActiveDomainIdx(1);
    setSymbolViewMode("gallery");
    scrollToWorkspace();
  };

  return (
    <>
      {/* 1. HERO SECTION IN EXISTING WEBSITE THEME */}
      <PageHero
        eyebrow="Services"
        title={servicesPageIntro.heroTitle}
        body={servicesPageIntro.heroBody}
        tags={servicesPageIntro.heroTags}
        bgImage="/legacy-assets/images/pi-system.jpg"
      />

      {/* 2. EXECUTIVE METRICS STRIP */}
      <section className="border-b border-white/10 bg-[#060c17]/90 py-5 sm:py-6 overflow-x-clip">
        <div className="shell">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {servicesHeroStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-[#0e1726]/80 px-4 py-3.5 sm:px-5 sm:py-4 flex items-center gap-3.5 shadow-lg"
              >
                <span className="font-display text-xl sm:text-2xl font-bold text-sky-400">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-sm font-medium text-slate-300 leading-tight">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. MAIN INTERACTIVE WORKSPACE: 07 SERVICE DOMAINS + LIVE SYMBOL LIBRARY */}
      <section id="services-workspace" ref={workspaceRef} className="section-space">
        <div className="shell space-y-8 sm:space-y-10">
          <SectionHeading
            eyebrow={servicesPageIntro.eyebrow}
            title={servicesPageIntro.title}
            body={servicesPageIntro.body}
          />

          <div
            ref={workspaceGridRef}
            className="grid gap-6 lg:gap-8 lg:grid-cols-[310px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] lg:items-stretch scroll-mt-28"
          >
            {/* LEFT SIDEBAR: 07 SERVICE DOMAINS */}
            <aside className="panel-static p-3.5 sm:p-4 border border-white/15 bg-[#0e1726]/90 min-w-0 lg:h-[clamp(560px,calc(100vh-128px),760px)] flex flex-col">
              <div className="mb-3 px-2 flex items-center justify-between border-b border-white/10 pb-3 flex-shrink-0">
                <span className="font-display text-sm font-bold text-white uppercase tracking-wider">
                  Our Services
                </span>
                <span className="font-mono text-[10px] font-bold text-sky-400 uppercase tracking-widest">
                  07 DOMAINS
                </span>
              </div>

              <div className="flex flex-col gap-2 lg:flex-1 lg:justify-between lg:min-h-0 lg:overflow-y-auto custom-scrollbar lg:pr-0.5">
                {serviceDomains.map((svc, idx) => {
                  const isSelected = activeDomainIdx === idx && !formState.mode;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleSelectDomain(idx)}
                      className={`w-full text-left p-3 sm:p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-2.5 group ${
                        isSelected
                          ? "bg-gradient-to-r from-sky-950/90 via-slate-900 to-slate-900/95 border-sky-400/60 text-white shadow-lg shadow-sky-500/10"
                          : "bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/[0.06] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`mt-0.5 font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border flex-shrink-0 ${
                            isSelected
                              ? "bg-sky-500/20 text-sky-300 border-sky-400/40"
                              : "bg-white/5 text-slate-400 border-white/10"
                          }`}
                        >
                          {svc.num}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-bold leading-snug">
                            {svc.title}
                          </div>
                          {svc.subtitle && (
                            <div className="mt-0.5 text-[11px] text-sky-300/80 leading-tight">
                              {svc.subtitle}
                            </div>
                          )}
                        </div>
                      </div>

                      {svc.badge ? (
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300 flex-shrink-0">
                          10 LIVE
                        </span>
                      ) : (
                        <span
                          className={`h-2 w-2 rounded-full flex-shrink-0 transition-all ${
                            isSelected ? "bg-sky-400 shadow-[0_0_10px_#38bdf8]" : "bg-white/15 group-hover:bg-white/40"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* RIGHT MAIN VIEWPORT */}
            <div
              ref={viewportRef}
              className="min-w-0 scroll-mt-28 lg:h-[clamp(560px,calc(100vh-128px),760px)]"
            >
              {formState.mode ? (
                <ServiceEnquiryForm
                  mode={formState.mode}
                  targetName={formState.target}
                  enquiryKind={formState.kind}
                  onBack={handleBackToLibrary}
                  onSuccessToast={showToast}
                />
              ) : activeDomain.isSymbolLibrary ? (
                <CustomSymbolLibrary
                  viewMode={symbolViewMode}
                  selectedIdx={selectedSymbolIdx}
                  onSelectSymbol={(idx) => {
                    setSelectedSymbolIdx(idx);
                    setSymbolViewMode("detail");
                    scrollToWorkspace();
                  }}
                  onBackToGallery={() => {
                    setSymbolViewMode("gallery");
                    scrollToWorkspace();
                  }}
                  onOpenEnquiry={handleOpenEnquiry}
                  onOpenCustomRequest={handleOpenCustomRequest}
                />
              ) : (
                /* CORE SERVICE DETAIL VIEW (Domains 01, 03–07) */
                <div
                  ref={serviceScrollRef}
                  className="panel-static overflow-hidden lg:overflow-y-auto custom-scrollbar lg:h-full border border-white/15 bg-[#0e1726] shadow-2xl"
                >
                  {/* IMAGE HERO HEADER */}
                  <div className="relative h-48 sm:h-56 lg:h-56 overflow-hidden">
                    <img
                      src={activeDomain.image}
                      alt={activeDomain.title}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0e1726] via-[#0e1726]/55 to-transparent" />

                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                      <span className="rounded-full bg-sky-500/20 border border-sky-400/40 px-3 py-1 font-mono text-[10px] sm:text-[11px] font-bold text-sky-300 backdrop-blur-md">
                        SERVICE {activeDomain.num}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 space-y-2">
                      <h2 className="font-display text-xl sm:text-3xl font-bold text-white drop-shadow-md">
                        {activeDomain.title}
                      </h2>
                      <p className="max-w-3xl text-xs sm:text-sm leading-6 text-slate-200">
                        {activeDomain.desc}
                      </p>
                    </div>
                  </div>

                  {/* BODY: WHAT WE DELIVER + KEY OUTCOMES + HOW WE DELIVER */}
                  <div className="p-4 sm:p-6 lg:p-8 space-y-8">
                    {/* TECH CHIPS + QUICK LINK TO SYMBOLS IF PI ENGINEERING */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {activeDomain.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-sky-300"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                      {activeDomain.id === "pi-engineering" && (
                        <button
                          type="button"
                          onClick={() => handleSelectDomain(1)}
                          className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition-all"
                        >
                          View 10 Live Custom PI Vision Symbols →
                        </button>
                      )}
                    </div>

                    <div className="grid gap-6 xl:grid-cols-2">
                      {/* WHAT WE DELIVER */}
                      <div className="space-y-3">
                        <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">
                          What We Deliver
                        </div>
                        <div className="space-y-2.5">
                          {activeDomain.bullets.map((bullet, idx) => (
                            <div
                              key={bullet}
                              className="flex gap-3 items-start rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                            >
                              <span className="font-mono text-[11px] font-bold text-integra-orange flex-shrink-0 mt-0.5">
                                0{idx + 1}
                              </span>
                              <span className="text-xs sm:text-sm leading-6 text-slate-200">{bullet}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* KEY OUTCOMES */}
                      <div className="space-y-3">
                        <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">
                          Key Outcomes
                        </div>
                        <div className="space-y-2.5">
                          {activeDomain.outcomes.map((out) => (
                            <div
                              key={out.title}
                              className="flex gap-3.5 items-start rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                            >
                              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-300 font-bold flex-shrink-0">
                                {out.icon}
                              </span>
                              <div className="min-w-0">
                                <div className="font-display text-sm font-bold text-white">{out.title}</div>
                                <div className="text-xs leading-5 text-slate-300 mt-0.5">{out.subtitle}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* HOW WE DELIVER (4-STEP INLINE BAR) */}
                    <div className="border-t border-white/10 pt-6 space-y-4">
                      <div className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400">
                        How We Deliver
                      </div>
                      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
                        {serviceDeliverySteps.map((step) => (
                          <div
                            key={step.num}
                            className="rounded-xl border border-white/10 bg-[#08101d]/70 p-3.5 space-y-1.5"
                          >
                            <span className="inline-block font-mono text-[11px] font-bold text-sky-400">
                              STEP {step.num}
                            </span>
                            <div className="font-display text-sm font-bold text-white">{step.title}</div>
                            <p className="text-xs leading-5 text-slate-300">{step.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ENQUIRE CTA */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleOpenEnquiry("Contact Us", activeDomain.title)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 transition-all"
                      >
                        ✉ Enquire About This Service
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW WE WORK — CONNECTED WORKFLOW PIPELINE */}
      <section className="section-space border-t border-white/10 bg-[#060c17]/70">
        <div className="shell">
          <SectionHeading
            eyebrow="How We Work"
            title="From Plant Floor to Dashboard"
            body="A structured four-phase delivery framework ensuring reliable OT integration, security, and long-term plant uptime."
          />

          <div className="mt-10 sm:mt-12 relative">
            <div className="absolute top-7 left-8 right-8 hidden lg:block h-1 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full w-full bg-gradient-to-r from-sky-500 via-emerald-400 to-integra-orange opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent h-full w-1/3 animate-flow-pulse" />
            </div>

            <div className="grid gap-5 sm:gap-8 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
              {howWeWorkSteps.map((step) => (
                <div
                  key={step.num}
                  className="group relative min-w-0 flex flex-col items-start bg-[#0e1726] border border-white/10 rounded-2xl p-5 sm:p-6 lg:bg-transparent lg:p-0 lg:border-none"
                >
                  <div className="mb-4 sm:mb-5 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border-2 border-sky-400 bg-[#08101d] text-white font-display text-base sm:text-lg font-bold shadow-lg shadow-sky-500/20 transition-transform duration-300 group-hover:scale-110 group-hover:bg-sky-500">
                    {step.num}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white group-hover:text-sky-300 transition-colors duration-200">
                    {step.title}
                  </h3>
                  <p className="mt-2 sm:mt-3 text-xs sm:text-sm leading-6 text-slate-300">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CONSULTATION CTA */}
      <section className="section-space border-t border-white/10 bg-[#060c17] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.15),transparent_60%)]" />
        <div className="shell relative flex flex-col lg:flex-row lg:items-center justify-between gap-6 py-4">
          <div className="space-y-3 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to modernize your plant visualization?
            </h2>
            <p className="text-sm sm:text-base leading-6 sm:leading-7 text-slate-300">
              Talk to our engineers about a custom symbol, an AMC, or a full IT/OT project tailored to your operational constraints.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCustomRequest}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-integra-orange px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-orange-500 shadow-lg shadow-orange-500/25 transition-all flex-shrink-0"
          >
            ＋ Request a Consultation →
          </button>
        </div>
      </section>

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-emerald-400/40 bg-[#08101d]/95 px-5 py-3.5 text-xs sm:text-sm font-semibold text-emerald-300 shadow-2xl backdrop-blur-md">
          ✅ {toastMsg}
        </div>
      )}
    </>
  );
}
