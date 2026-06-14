import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "./supabaseClient";
import Fuse from "fuse.js";
import SignatureCanvas from "react-signature-canvas";
import jsPDF from "jspdf";

// ─── CoreVork Logo ────────────────────────────────────────────────────────────
function CoreVorkLogo({ size = "md" }) {
  const s = size === "sm" ? { box: "px-2 py-1", core: "text-xs", vork: "text-xs", gap: "gap-0" }
           : size === "lg" ? { box: "px-4 py-2", core: "text-lg", vork: "text-lg", gap: "gap-0.5" }
           : { box: "px-3 py-1.5", core: "text-sm", vork: "text-sm", gap: "gap-0" };
  return (
    <div className={`inline-flex flex-col items-center border border-black ${s.box} ${s.gap} leading-tight`}>
      <span className={`font-bold tracking-widest uppercase ${s.core}`}>Core</span>
      <span className={`font-bold tracking-widest uppercase ${s.vork}`}>Vork</span>
    </div>
  );
}

// ─── Autocomplete Input ───────────────────────────────────────────────────────
function AutocompleteInput({ value, onChange, suggestions, placeholder, disabled }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value || "");
  const fuse = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (suggestions?.length) {
      fuse.current = new Fuse(suggestions, { keys: ["name"], threshold: 0.4 });
    }
  }, [suggestions]);

  useEffect(() => { setQuery(value || ""); }, [value]);

  useEffect(() => {
    function handleClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const results = query && fuse.current
    ? fuse.current.search(query).slice(0, 6).map((r) => r.item)
    : (suggestions || []).slice(0, 6);

  function handleChange(e) {
    setQuery(e.target.value);
    onChange(e.target.value);
    setOpen(true);
  }

  function select(name) {
    setQuery(name);
    onChange(name);
    setOpen(false);
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <input
        value={query}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full border border-black px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 top-full left-0 right-0 border border-black bg-white shadow-lg max-h-48 overflow-auto">
          {results.map((r, i) => (
            <li
              key={i}
              onMouseDown={() => select(r.name)}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-black hover:text-white transition-colors"
            >
              {r.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Step Row ─────────────────────────────────────────────────────────────────
function StepRow({ step, index, hazards, controls, onChange, onRemove, isOnly }) {
  return (
    <div className="border border-black">
      {/* Step header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-black bg-black text-white">
        <span className="text-xs font-bold tracking-widest uppercase">Step {index + 1}</span>
        {!isOnly && (
          <button
            onClick={() => onRemove(step.id)}
            className="text-white hover:text-gray-300 text-xs tracking-wider uppercase"
          >
            Remove
          </button>
        )}
      </div>
      {/* Step fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black">
        <div className="p-3">
          <label className="block text-xs font-bold tracking-widest uppercase mb-1 text-gray-500">
            Task / Activity
          </label>
          <textarea
            value={step.description}
            onChange={(e) => onChange(step.id, "description", e.target.value)}
            placeholder="Describe what is being done…"
            rows={3}
            className="w-full border border-black px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black resize-none"
          />
        </div>
        <div className="p-3">
          <label className="block text-xs font-bold tracking-widest uppercase mb-1 text-gray-500">
            Hazard
          </label>
          <AutocompleteInput
            value={step.hazard}
            onChange={(v) => onChange(step.id, "hazard", v)}
            suggestions={hazards}
            placeholder="Type to search hazards…"
          />
          <p className="text-xs text-gray-400 mt-1">Start typing or select from library</p>
        </div>
        <div className="p-3">
          <label className="block text-xs font-bold tracking-widest uppercase mb-1 text-gray-500">
            Control Measure
          </label>
          <AutocompleteInput
            value={step.control}
            onChange={(v) => onChange(step.id, "control", v)}
            suggestions={controls}
            placeholder="Type to search controls…"
          />
          <p className="text-xs text-gray-400 mt-1">Start typing or select from library</p>
        </div>
      </div>
    </div>
  );
}

// ─── Signature Pad ────────────────────────────────────────────────────────────
function SignaturePad({ label, sigRef }) {
  const [signed, setSigned] = useState(false);

  function clear() {
    sigRef.current?.clear();
    setSigned(false);
  }

  return (
    <div className="border border-black">
      <div className="px-4 py-2 border-b border-black bg-black text-white flex items-center justify-between">
        <span className="text-xs font-bold tracking-widest uppercase">{label}</span>
        {signed && (
          <button onClick={clear} className="text-xs text-gray-300 hover:text-white tracking-wider uppercase">
            Clear
          </button>
        )}
      </div>
      <div className="p-2 bg-white">
        <SignatureCanvas
          ref={sigRef}
          onEnd={() => setSigned(true)}
          penColor="black"
          canvasProps={{
            className: "w-full border border-dashed border-gray-300",
            style: { height: 100, touchAction: "none" },
          }}
        />
        {!signed && (
          <p className="text-xs text-gray-400 text-center mt-1">Sign above</p>
        )}
      </div>
    </div>
  );
}

// ─── PDF Generator ────────────────────────────────────────────────────────────
async function generatePDF({ jobTitle, steps, sigDataURL, workerName, date }) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const margin = 15;
  const pw = 210 - margin * 2;
  let y = margin;

  // Helper: box logo
  function drawLogo(x, y, w = 28) {
    doc.setDrawColor(0);
    doc.setLineWidth(0.4);
    doc.rect(x, y, w, 10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(0);
    doc.text("CORE", x + w / 2, y + 3.5, { align: "center" });
    doc.text("VORK", x + w / 2, y + 7.5, { align: "center" });
  }

  // Header block
  doc.setFillColor(0);
  doc.rect(margin, y, pw, 18, "F");
  drawLogo(margin + 3, y + 4, 24);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(255);
  doc.text("JOB HAZARD ANALYSIS", margin + 32, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(180);
  doc.text("CoreVork EHS Platform", margin + 32, y + 13.5);

  y += 22;

  // Meta row
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, pw, 14);
  doc.line(margin + pw / 2, y, margin + pw / 2, y + 14);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100);
  doc.text("JOB TITLE", margin + 3, y + 4.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.text(jobTitle || "—", margin + 3, y + 10.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100);
  doc.text("DATE", margin + pw / 2 + 3, y + 4.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.text(date || new Date().toLocaleDateString(), margin + pw / 2 + 3, y + 10.5);

  y += 18;

  // Steps table header
  const colW = [8, pw * 0.38, pw * 0.31, pw * 0.31 - 8];
  const colX = [margin, margin + colW[0], margin + colW[0] + colW[1], margin + colW[0] + colW[1] + colW[2]];

  doc.setFillColor(0);
  doc.rect(margin, y, pw, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(255);
  const headers = ["#", "TASK / ACTIVITY", "HAZARD IDENTIFIED", "CONTROL MEASURE"];
  headers.forEach((h, i) => doc.text(h, colX[i] + 2, y + 5.2));
  y += 8;

  // Steps rows
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(0);

  steps.forEach((step, idx) => {
    const rowLines = [
      doc.splitTextToSize(step.description || "—", colW[1] - 4),
      doc.splitTextToSize(step.hazard || "—", colW[2] - 4),
      doc.splitTextToSize(step.control || "—", colW[3] - 4),
    ];
    const maxLines = Math.max(...rowLines.map((l) => l.length));
    const rowH = Math.max(10, maxLines * 4.5 + 4);

    if (y + rowH > 270) {
      doc.addPage();
      y = margin;
    }

    if (idx % 2 === 0) {
      doc.setFillColor(245, 245, 245);
      doc.rect(margin, y, pw, rowH, "F");
    }
    doc.setDrawColor(0);
    doc.setLineWidth(0.2);
    doc.rect(margin, y, pw, rowH);
    colX.forEach((x, i) => { if (i > 0) doc.line(x, y, x, y + rowH); });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(`${idx + 1}`, colX[0] + colW[0] / 2, y + rowH / 2, { align: "center", baseline: "middle" });

    doc.setFont("helvetica", "normal");
    rowLines.forEach((lines, ci) => {
      doc.text(lines, colX[ci + 1] + 2, y + 4.5);
    });

    y += rowH;
  });

  y += 10;

  // Signature block
  if (y + 40 > 270) { doc.addPage(); y = margin; }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(0);
  doc.text("SIGN-OFF", margin, y);
  y += 4;

  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, pw, 35);
  doc.line(margin, y + 15, margin + pw, y + 15);
  doc.line(margin + pw / 2, y, margin + pw / 2, y + 35);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100);
  doc.text("WORKER NAME", margin + 3, y + 4.5);
  doc.text("WORKER SIGNATURE", margin + pw / 2 + 3, y + 4.5);
  doc.text("SUPERVISOR NAME", margin + 3, y + 19.5);
  doc.text("SUPERVISOR SIGNATURE", margin + pw / 2 + 3, y + 19.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(0);
  if (workerName) doc.text(workerName, margin + 3, y + 10);

  if (sigDataURL) {
    try {
      doc.addImage(sigDataURL, "PNG", margin + pw / 2 + 3, y + 5, 60, 8);
    } catch {}
  }

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(150);
  doc.text(
    `Generated by CoreVork EHS Platform · ${new Date().toLocaleString()}`,
    210 / 2,
    295,
    { align: "center" }
  );

  doc.save(`JHA_${(jobTitle || "document").replace(/\s+/g, "_")}_${Date.now()}.pdf`);
}

// ─── Main App ─────────────────────────────────────────────────────────────────
let stepCounter = 0;
const newStep = () => ({ id: ++stepCounter, description: "", hazard: "", control: "" });

export default function App() {
  const [jobTitle, setJobTitle] = useState("");
  const [workerName, setWorkerName] = useState("");
  const [steps, setSteps] = useState([newStep()]);
  const [hazards, setHazards] = useState([]);
  const [controls, setControls] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const sigRef = useRef(null);

  // Load hazard & control library from Supabase
  useEffect(() => {
    supabase.from("hazards").select("id, name, category").then(({ data }) => {
      if (data) setHazards(data);
    });
    supabase.from("controls").select("id, name").then(({ data }) => {
      if (data) setControls(data);
    });
  }, []);

  const addStep = useCallback(() => setSteps((s) => [...s, newStep()]), []);

  const removeStep = useCallback((id) =>
    setSteps((s) => s.filter((st) => st.id !== id)), []);

  const updateStep = useCallback((id, field, value) =>
    setSteps((s) => s.map((st) => st.id === id ? { ...st, [field]: value } : st)), []);

  async function handleSave() {
    if (!jobTitle.trim()) { setError("Please enter a job title."); return; }
    setSaving(true);
    setError("");
    const { error: err } = await supabase.from("jhas").insert({
      job_title: jobTitle.trim(),
      created_by: workerName || "Unknown",
      steps: steps.map((s, i) => ({
        step: i + 1,
        description: s.description,
        hazard: s.hazard,
        control: s.control,
      })),
    });
    setSaving(false);
    if (err) { setError("Save failed: " + err.message); return; }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  async function handleExport() {
    if (!jobTitle.trim()) { setError("Please enter a job title before exporting."); return; }
    setExporting(true);
    setError("");
    let sigDataURL = null;
    if (sigRef.current && !sigRef.current.isEmpty()) {
      sigDataURL = sigRef.current.getTrimmedCanvas().toDataURL("image/png");
    }
    await generatePDF({
      jobTitle,
      steps,
      sigDataURL,
      workerName,
      date: new Date().toLocaleDateString(),
    });
    setExporting(false);
  }

  function handleReset() {
    if (!window.confirm("Clear this JHA and start a new one?")) return;
    setJobTitle("");
    setWorkerName("");
    setSteps([newStep()]);
    sigRef.current?.clear();
    setSaved(false);
    setError("");
  }

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      {/* Top Bar */}
      <header className="border-b border-black sticky top-0 bg-white z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <CoreVorkLogo size="sm" />
          <div className="text-center">
            <p className="text-xs font-bold tracking-widest uppercase">Job Hazard Analysis</p>
            <p className="text-xs text-gray-400 tracking-wider">EHS Platform</p>
          </div>
          <button
            onClick={handleReset}
            className="text-xs tracking-widest uppercase border border-black px-3 py-1.5 hover:bg-black hover:text-white transition-colors"
          >
            New JHA
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Section: Job Details */}
        <section className="mb-8">
          <div className="border border-black">
            <div className="px-4 py-2 border-b border-black bg-black text-white">
              <span className="text-xs font-bold tracking-widest uppercase">Job Details</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-black">
              <div className="p-4">
                <label className="block text-xs font-bold tracking-widest uppercase mb-1 text-gray-500">
                  Job Title *
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Scaffold Erection, Hot Work, Confined Space Entry…"
                  className="w-full border border-black px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>
              <div className="p-4">
                <label className="block text-xs font-bold tracking-widest uppercase mb-1 text-gray-500">
                  Prepared By
                </label>
                <input
                  type="text"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="Name of supervisor / safety officer…"
                  className="w-full border border-black px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section: Steps */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold tracking-widest uppercase">
              Job Steps ({steps.length})
            </h2>
            <button
              onClick={addStep}
              className="flex items-center gap-2 text-xs tracking-widest uppercase border border-black px-4 py-2 hover:bg-black hover:text-white transition-colors font-bold"
            >
              <span>＋</span> Add Step
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {steps.map((step, idx) => (
              <StepRow
                key={step.id}
                step={step}
                index={idx}
                hazards={hazards}
                controls={controls}
                onChange={updateStep}
                onRemove={removeStep}
                isOnly={steps.length === 1}
              />
            ))}
          </div>

          <button
            onClick={addStep}
            className="mt-3 w-full border border-dashed border-black py-3 text-xs tracking-widest uppercase hover:bg-gray-50 transition-colors text-gray-500 hover:text-black"
          >
            ＋ Add another step
          </button>
        </section>

        {/* Section: Sign-off */}
        <section className="mb-8">
          <h2 className="text-xs font-bold tracking-widest uppercase mb-3">Digital Sign-off</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SignaturePad label="Worker Signature" sigRef={sigRef} />
            <div className="border border-black">
              <div className="px-4 py-2 border-b border-black bg-black text-white">
                <span className="text-xs font-bold tracking-widest uppercase">Date & Time</span>
              </div>
              <div className="p-4">
                <p className="text-2xl font-bold tracking-tight">
                  {new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="text-xs text-gray-400 mt-3 leading-relaxed">
                  By signing, the worker acknowledges they have read and understood all hazards and controls listed in this JHA.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-4 border border-black px-4 py-3 text-sm bg-black text-white">
            ⚠ {error}
          </div>
        )}

        {/* Action Bar */}
        <div className="border-t border-black pt-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="text-xs font-bold tracking-widest uppercase border border-black px-5 py-3 hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving…" : saved ? "✓ Saved" : "Save JHA"}
            </button>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="text-xs font-bold tracking-widest uppercase bg-black text-white px-5 py-3 hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exporting ? "Generating PDF…" : "Export PDF ↓"}
            </button>
          </div>

          <p className="text-xs text-gray-400 tracking-wide">
            {steps.length} step{steps.length !== 1 ? "s" : ""} · {steps.filter(s => s.hazard).length} hazard{steps.filter(s => s.hazard).length !== 1 ? "s" : ""} identified
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-black mt-16 py-6">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <CoreVorkLogo size="sm" />
          <p className="text-xs text-gray-400 tracking-wider">
            Job Hazard Analysis Module · CoreVork EHS
          </p>
        </div>
      </footer>
    </div>
  );
}
