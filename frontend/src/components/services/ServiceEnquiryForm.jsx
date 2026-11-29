import { useState, useEffect } from "react";
import { submitContactForm } from "../../services/api";

export default function ServiceEnquiryForm({
  mode = "enquiry", // "enquiry" | "custom"
  targetName = "",
  enquiryKind = "Contact Us",
  onBack,
  onSuccessToast,
}) {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState(enquiryKind || "Contact Us");
  const [message, setMessage] = useState("");

  // Custom symbol fields
  const [industry, setIndustry] = useState("");
  const [piVersion, setPiVersion] = useState("");
  const [dataSource, setDataSource] = useState("PI Data Archive Tags");
  const [symbolReqName, setSymbolReqName] = useState("");
  const [functionality, setFunctionality] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");

  const [status, setStatus] = useState({ loading: false, error: "", success: "" });

  useEffect(() => {
    setType(enquiryKind || "Contact Us");
    if (mode === "enquiry") {
      setMessage(
        enquiryKind === "Buy This Symbol"
          ? `I am interested in licensing ${targetName} for our AVEVA PI Vision environment. Please share pricing, deployment guide, and support details.`
          : `I would like more information regarding ${targetName}.`
      );
    }
    setStatus({ loading: false, error: "", success: "" });
  }, [mode, targetName, enquiryKind]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ loading: true, error: "", success: "" });

    let compiledMessage = "";
    if (mode === "custom") {
      compiledMessage = [
        `[Custom PI Vision Symbol Request]`,
        `Industry: ${industry}`,
        `PI Vision Version: ${piVersion}`,
        `Data Source: ${dataSource}`,
        symbolReqName ? `Symbol Name: ${symbolReqName}` : null,
        `Required Functionality: ${functionality}`,
        additionalDetails ? `Additional Details: ${additionalDetails}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      compiledMessage = `[${type}] Target: ${targetName}\n\n${message}`.trim();
    }

    try {
      const res = await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        message: compiledMessage,
      });

      const okMsg = res.message || "Enquiry submitted successfully. Our engineering team will reach out shortly.";
      setStatus({ loading: false, error: "", success: okMsg });
      if (onSuccessToast) onSuccessToast(okMsg);

      // Reset user inputs
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      if (mode === "custom") {
        setIndustry("");
        setPiVersion("");
        setSymbolReqName("");
        setFunctionality("");
        setAdditionalDetails("");
      }
    } catch (err) {
      setStatus({ loading: false, error: err.message || "Unable to submit enquiry.", success: "" });
    }
  }

  return (
    <div className="space-y-4 lg:h-full lg:overflow-y-auto custom-scrollbar lg:pr-1">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono font-bold text-sky-300 hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-white transition-all"
      >
        ← Back to Symbol Library
      </button>

      <div className="panel-static p-5 sm:p-8 border border-white/15 bg-[#0e1726]/95 space-y-6">
        <div className="space-y-2">
          <span className="eyebrow text-[10px]">
            {mode === "custom" ? "CUSTOM DEVELOPMENT ENQUIRY" : "SYMBOL LICENSING & SERVICE ENQUIRY"}
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
            {mode === "custom"
              ? "Request a Completely New Custom Symbol"
              : `${type} — ${targetName}`}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            {mode === "custom"
              ? "Tell us what operational KPI, table, or interactive control you want to build inside AVEVA PI Vision."
              : "Your selected symbol or engineering service is pre-filled below."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
            <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
              <span>Full Name *</span>
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
            <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
              <span>Company Name *</span>
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Enter company name"
                className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
            <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
              <span>Business Email *</span>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
            <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
              <span>Phone Number *</span>
              <input
                required
                minLength={7}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
              />
            </label>
          </div>

          {mode === "enquiry" ? (
            <>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>Selected Symbol / Service</span>
                  <input
                    readOnly
                    value={targetName}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs sm:text-sm text-sky-300 outline-none cursor-default"
                  />
                </label>
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>Enquiry Type</span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none focus:border-sky-400"
                  >
                    <option value="Contact Us">Contact Us</option>
                    <option value="Buy This Symbol">Buy This Symbol</option>
                  </select>
                </label>
              </div>
              <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                <span>Message *</span>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
                />
              </label>
            </>
          ) : (
            <>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>Industry *</span>
                  <select
                    required
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none focus:border-sky-400"
                  >
                    <option value="">Select industry</option>
                    <option>Chemicals &amp; Specialty</option>
                    <option>Oil &amp; Gas / LNG</option>
                    <option>Pharma &amp; Life Sciences</option>
                    <option>Power &amp; Utilities</option>
                    <option>Petrochemical &amp; Refining</option>
                    <option>Water &amp; Wastewater</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>PI Vision Version *</span>
                  <input
                    required
                    value={piVersion}
                    onChange={(e) => setPiVersion(e.target.value)}
                    placeholder="e.g. PI Vision 2023 / 2025"
                    className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
                  />
                </label>
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>Data Source</span>
                  <select
                    value={dataSource}
                    onChange={(e) => setDataSource(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white outline-none focus:border-sky-400"
                  >
                    <option>PI Data Archive Tags</option>
                    <option>PI AF Attributes</option>
                    <option>PI Web API (Read/Write)</option>
                    <option>SQL / External REST</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                  <span>Symbol Name / Requirement</span>
                  <input
                    value={symbolReqName}
                    onChange={(e) => setSymbolReqName(e.target.value)}
                    placeholder="e.g. Batch Comparison Matrix"
                    className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
                  />
                </label>
              </div>
              <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                <span>Required Functionality / Description *</span>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={functionality}
                  onChange={(e) => setFunctionality(e.target.value)}
                  placeholder="Describe calculations, display format, interactions, time ranges, and configuration options..."
                  className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
                />
              </label>
              <label className="space-y-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 block">
                <span>Additional Details</span>
                <textarea
                  rows={2}
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  placeholder="Any specific plant display resolution, color theme, or security notes..."
                  className="w-full rounded-xl border border-white/15 bg-[#08101d] px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400"
                />
              </label>
            </>
          )}

          {status.error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-400">
              {status.error}
            </p>
          )}
          {status.success && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-400">
              {status.success}
            </p>
          )}

          <button
            type="submit"
            disabled={status.loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-wider text-white transition-all hover:bg-sky-400 shadow-lg shadow-sky-500/25 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {status.loading
              ? "Submitting..."
              : mode === "custom"
              ? "➤ Submit Custom Symbol Request"
              : "➤ Submit Enquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}
