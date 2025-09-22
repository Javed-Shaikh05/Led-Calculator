"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { cabinetData } from "@/lib/cabinetData";
import { smartFit } from "@/lib/utils";

// ---- Types ----
interface WallDims {
  wMM: string;
  hMM: string;
}
interface Errors {
  wallW?: string;
  wallH?: string;
  rate?: string;
  tax?: string;
}
interface Quote {
  id: string;
  timestamp: number;
  clientName: string;
  clientAddress: string;
  logoURL: string | null;
  signatureURL: string | null;
  preparedBy: string;
  revisionNo: string;
  wall: WallDims;
  costing: { rate: number; tax: number };
  brand: keyof typeof cabinetData;
  model: string;
  ctrlPrice: number;
  ctrlGst: number;
  mediaPlayerCost: number;
  dongleCost: number;
  wiringCost: number;
}

// ---- Constants ----
const psuRatedWatt = 200;
const DEFAULT_RATE = 7000;
const DEFAULT_TAX = 18;
const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Lazy-loaded PDF export helper
async function exportPDF(element: HTMLElement, filename = "quote.pdf") {
  const html2pdf = (await import("html2pdf.js")).default;
  return html2pdf()
    .from(element)
    .set({
      margin: 0.5,
      filename,
      html2canvas: { scale: 2, useCORS: true, allowTaint: true },
      jsPDF: { unit: "in", format: "a4", hotfixes: ["px_scaling"] },
      pagebreak: { mode: ["css", "legacy"] },
    })
    .save();
}

// ---- Subcomponents ----
function CabinetGridPreview({ cols, rows }: { cols: number; rows: number }) {
  if (cols <= 0 || rows <= 0) return null;
  return (
    <div>
      <h3 className="text-md font-semibold mb-2">Cabinet Grid Preview</h3>
      <div className="border rounded overflow-x-auto max-w-full p-2 bg-white">
        <div
          className="inline-grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${cols}, 24px)`,
            gridTemplateRows: `repeat(${rows}, 24px)`,
          }}
        >
          {Array.from({ length: cols * rows }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center text-[10px] sm:text-xs bg-purple-200 border border-purple-400 rounded"
            >
              {idx + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WiringEstimator({
  areaM2,
  powerTypical,
  powerMax,
}: {
  areaM2: number;
  powerTypical: number;
  powerMax: number;
}) {
  if (areaM2 <= 0) return null;

  const avgWatt = areaM2 * powerTypical;
  const peakWatt = areaM2 * powerMax;
  const psuCount = Math.ceil(peakWatt / psuRatedWatt);
  const totalCurrent = psuCount * 40;
  const breaker = Math.ceil(totalCurrent / 10) * 10;
  const cableGauge =
    totalCurrent > 60 ? "AWG 4" : totalCurrent > 40 ? "AWG 6" : "AWG 8";

  return (
    <div>
      <h3 className="text-md font-semibold mb-2">Power & Cabling Estimation</h3>
      <div className="text-sm space-y-1 bg-amber-50 p-4 rounded border border-amber-300 leading-relaxed">
        <p>
          ⚡ <strong>Avg Power:</strong> {avgWatt.toFixed(0)} W
        </p>
        <p>
          🔋 <strong>Peak Power:</strong> {peakWatt.toFixed(0)} W
        </p>
        <p>
          🔌 <strong>PSUs Needed:</strong> {psuCount} × {psuRatedWatt} W
        </p>
        <p>
          🔥 <strong>Total Current:</strong> {totalCurrent} A
        </p>
        <p>
          🛡️ <strong>Breaker:</strong> {breaker} A
        </p>
        <p>
          🧵 <strong>Cable Gauge:</strong> {cableGauge}
        </p>
      </div>
    </div>
  );
}

// ---- Main Component ----
export default function CabinetFitter() {
  // Client info
  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const client = { name: clientName, address: clientAddress };

  // Branding
  const [logoURL, setLogoURL] = useState<string | null>(null);
  const [signatureURL, setSignatureURL] = useState<string | null>(null);
  const [preparedBy, setPreparedBy] = useState("");
  const [revisionNo, setRevisionNo] = useState("");

  // Wall & costing
  const [wall, setWall] = useState<WallDims>({ wMM: "", hMM: "" });
  const [costing, setCosting] = useState({
    rate: DEFAULT_RATE,
    tax: DEFAULT_TAX,
  });

  // Cabinet selection
  const [brand, setBrand] = useState<keyof typeof cabinetData>("Unilumin");
  const [model, setModel] = useState(Object.keys(cabinetData["Unilumin"])[0]);

  // Controller & Add-ons
  const [ctrlPrice, setCtrlPrice] = useState<number>(0);
  const [ctrlGst, setCtrlGst] = useState<number>(0);
  const [mediaPlayerCost, setMediaPlayerCost] = useState<number>(0);
  const [dongleCost, setDongleCost] = useState<number>(0);
  const [wiringCost, setWiringCost] = useState<number>(0);

  // Validation errors
  const [errors, setErrors] = useState<Errors>({});

  const quoteTemplates = {
    blank: {
      label: "🆕 Blank Template",
      data: {
        preparedBy: "",
        revisionNo: "",
        costing: { rate: 7000, tax: 18 },
        brand: "Unilumin",
        model: "UDA II 2.5",
        logoURL: null,
        signatureURL: null,
      },
    },
    default: {
      label: "🏢 My Company Template",
      data: {
        preparedBy: "Your Name",
        revisionNo: "01",
        costing: { rate: 7500, tax: 18 },
        brand: "Unilumin",
        model: "UDA II 2.5",
        logoURL: null,
        signatureURL: null,
      },
    },
    clientabc: {
      label: "📄 Client ABC",
      data: {
        preparedBy: "Sales Team",
        revisionNo: "A",
        costing: { rate: 8000, tax: 12 },
        brand: "Absen",
        model: "KL Series P2.5",
        logoURL: null,
        signatureURL: null,
      },
    },
  };

  useEffect(() => {
    const e: Errors = {};
    const w = parseFloat(wall.wMM),
      h = parseFloat(wall.hMM);
    if (!wall.wMM) e.wallW = "Required";
    else if (isNaN(w) || w <= 0) e.wallW = "Must be > 0";
    if (!wall.hMM) e.wallH = "Required";
    else if (isNaN(h) || h <= 0) e.wallH = "Must be > 0";
    if (isNaN(costing.rate) || costing.rate <= 0) e.rate = "Must be > 0";
    if (isNaN(costing.tax) || costing.tax < 0) e.tax = "Must be ≥ 0";
    setErrors(e);
  }, [wall.wMM, wall.hMM, costing.rate, costing.tax]);

  // Cabinet specs
  const cabinet = useMemo(() => cabinetData[brand][model], [brand, model]);
  const pixelPitch = cabinet.pixelPitch!;
  const powerTypical = cabinet.powerTypical!;
  const powerMax = cabinet.powerMax!;
  const moduleWeight = cabinet.weightKG!;

  // Calculations
  const calc = useMemo(() => {
    const w = parseFloat(wall.wMM) || 0;
    const h = parseFloat(wall.hMM) || 0;
    const hasValidDims = w > 0 && h > 0;

    const cols = hasValidDims ? Math.max(1, smartFit(w, cabinet.widthMM)) : 0;
    const rows = hasValidDims ? Math.max(1, smartFit(h, cabinet.heightMM)) : 0;

    const activeW = cols * cabinet.widthMM;
    const activeH = rows * cabinet.heightMM;
    const areaM2 = hasValidDims ? (activeW * activeH) / 1_000_000 : 0;
    const areaFT2 = areaM2 * 10.7639;

    const baseCost = areaFT2 * costing.rate;
    const screenGST = baseCost * (costing.tax / 100);
    const screenTotal = baseCost + screenGST;
    const controllerTax = (ctrlPrice || 0) * ((ctrlGst || 0) / 100);

    const grandTotal = screenTotal + ctrlPrice + controllerTax;

    const resX = Math.floor(activeW / pixelPitch);
    const resY = Math.floor(activeH / pixelPitch);

    const totalModules = cols * rows;
    const totalWeightKG = parseFloat((totalModules * moduleWeight).toFixed(2));

    return {
      cols,
      rows,
      activeW,
      activeH,
      areaM2,
      areaFT2,
      baseCost,
      screenGST,
      screenTotal,
      controllerTax,
      grandTotal,
      resX,
      resY,
      totalWeightKG,
    };
  }, [wall, cabinet, costing, ctrlPrice, ctrlGst, pixelPitch]);

  const [showAddOnInputs, setShowAddOnInputs] = useState(false);

  const fabCost = calc.areaFT2 * 300;
  const installCost = calc.areaFT2 * 500;
  const claddingCost = calc.areaFT2 * 200;
  const addOnsTotal =
    fabCost +
    installCost +
    claddingCost +
    (mediaPlayerCost || 0) +
    (dongleCost || 0) +
    (wiringCost || 0);

  const finalGrandTotal = calc.grandTotal + addOnsTotal;

  // Quotes (save/load/share)
  const [quotes, setQuotes] = useState<Quote[]>([]);
  useEffect(() => {
    const stored = localStorage.getItem("led_quotes");
    if (stored) setQuotes(JSON.parse(stored));
  }, []);
  const saveCurrent = () => {
    if (Object.keys(errors).length > 0) return;
    const q: Quote = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      clientName,
      clientAddress,
      logoURL,
      signatureURL,
      preparedBy,
      revisionNo,
      wall,
      costing,
      brand,
      model,
      ctrlPrice,
      ctrlGst,
      mediaPlayerCost,
      dongleCost,
      wiringCost,
    };
    const next = [q, ...quotes];
    setQuotes(next);
    localStorage.setItem("led_quotes", JSON.stringify(next));
  };
  const loadQuote = (q: Quote) => {
    setClientName(q.clientName);
    setClientAddress(q.clientAddress);
    setLogoURL(q.logoURL);
    setSignatureURL(q.signatureURL);
    setPreparedBy(q.preparedBy);
    setRevisionNo(q.revisionNo);
    setWall(q.wall);
    setCosting(q.costing);
    setBrand(q.brand);
    setModel(q.model);
    setCtrlPrice(q.ctrlPrice);
    setCtrlGst(q.ctrlGst);
    setMediaPlayerCost(q.mediaPlayerCost);
    setDongleCost(q.dongleCost);
    setWiringCost(q.wiringCost);
  };
  const deleteQuote = (id: string) => {
    const next = quotes.filter((q) => q.id !== id);
    setQuotes(next);
    localStorage.setItem("led_quotes", JSON.stringify(next));
  };
  const shareQuote = (q: Quote) => {
    const subject = encodeURIComponent(`LED Quote for ${q.clientName}`);
    const body = encodeURIComponent(
      `Client: ${q.clientName}\n` +
        `Address: ${q.clientAddress}\n` +
        `Saved on: ${new Date(q.timestamp).toLocaleString()}`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  // Export logic
  const coreHasErrors =
    Object.keys(errors).length > 0 ||
    !clientName.trim() ||
    !clientAddress.trim();

  const handleExport = useCallback(async () => {
    const el = document.getElementById("quote-pdf");
    if (!el) return;
    el.style.backgroundColor = "#fff";
    await exportPDF(el, `${clientName}-quote.pdf`);
  }, [clientName]);

  // Logo & Signature upload
  const onLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setLogoURL(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSignatureURL(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const saveTemplate = () => {
    const name = prompt("Enter a name for this template:");
    if (!name) return;

    const stored = localStorage.getItem("led_templates");
    const templates = stored ? JSON.parse(stored) : {};

    templates[name] = {
      label: `📌 ${name}`,
      data: {
        preparedBy,
        revisionNo,
        costing,
        brand,
        model,
        logoURL,
        signatureURL,
      },
    };

    localStorage.setItem("led_templates", JSON.stringify(templates));
    alert(`Template "${name}" saved! Reload the page to use it.`);
  };

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6 md:p-8 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-xl sm:text-2xl font-bold text-purple-800">
          LED Wall Quotation Builder
        </h1>
        <span className="text-sm text-gray-600 hidden sm:block">
          📱 Mobile Optimized
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* LEFT SIDE: INPUT FORM */}
        <section
          className="bg-white shadow-lg rounded-xl p-4 sm:p-6 space-y-6 border"
          aria-labelledby="calculator-form"
        >
          <h2
            id="calculator-form"
            className="text-lg font-semibold text-purple-700"
          >
            LED Wall Calculator Inputs
          </h2>

          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-2">
            <label
              htmlFor="template-select"
              className="text-sm font-medium text-gray-700"
            >
              🎯 Quote Template
            </label>
            <select
              id="template-select"
              className="w-full sm:w-auto p-2 border rounded"
              onChange={(e) => {
                const selected =
                  quoteTemplates[e.target.value as keyof typeof quoteTemplates];
                if (!selected) return;
                const t = selected.data;
                setPreparedBy(t.preparedBy);
                setRevisionNo(t.revisionNo);
                setCosting(t.costing);
                setBrand(t.brand as keyof typeof cabinetData);
                setModel(t.model);
                setLogoURL(t.logoURL);
                setSignatureURL(t.signatureURL);
              }}
            >
              {Object.entries(quoteTemplates).map(([key, template]) => (
                <option key={key} value={key}>
                  {template.label}
                </option>
              ))}
            </select>
          </div>

          {/* Client Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="client-name"
                className="block text-sm font-medium"
              >
                Client Name
              </label>
              <input
                id="client-name"
                aria-label="Client Name"
                type="text"
                className="w-full p-2 border rounded"
                placeholder="e.g. Aditya Traders"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="client-address"
                className="block text-sm font-medium"
              >
                Client Address
              </label>
              <input
                id="client-address"
                aria-label="Client Address"
                type="text"
                className="w-full p-2 border rounded"
                placeholder="City or Location"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
              />
            </div>
          </div>

          {/* Logo and Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Upload Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={onLogoChange}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">
                Upload Signature
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={onSignatureChange}
                className="w-full"
              />
            </div>
          </div>

          {/* Prepared By and Revision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Prepared By</label>
              <input
                type="text"
                className="w-full p-2 border rounded"
                placeholder="e.g. Rahul S."
                value={preparedBy}
                onChange={(e) => setPreparedBy(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Revision No.</label>
              <input
                type="text"
                className="w-full p-2 border rounded"
                placeholder="e.g. 01"
                value={revisionNo}
                onChange={(e) => setRevisionNo(e.target.value)}
              />
            </div>
          </div>

          {/* Brand & Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Brand</label>
              <select
                className="w-full p-2 border rounded"
                value={brand}
                onChange={(e) => {
                  const b = e.target.value as keyof typeof cabinetData;
                  setBrand(b);
                  setModel(Object.keys(cabinetData[b])[0]);
                }}
              >
                {Object.keys(cabinetData).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Model</label>
              <select
                className="w-full p-2 border rounded"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                {Object.keys(cabinetData[brand]).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dimensions + Pixel Pitch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="width-mm" className="block text-sm font-medium">
                Width (mm)
              </label>
              <input
                id="width-mm"
                type="number"
                className={`w-full p-2 border rounded ${
                  errors.wallW ? "border-red-500" : ""
                }`}
                value={wall.wMM}
                onChange={(e) =>
                  setWall((prev) => ({ ...prev, wMM: e.target.value }))
                }
              />
              {errors.wallW && (
                <p className="text-red-600 text-xs mt-1">{errors.wallW}</p>
              )}
            </div>
            <div>
              <label htmlFor="height-mm" className="block text-sm font-medium">
                Height (mm)
              </label>
              <input
                id="height-mm"
                type="number"
                className={`w-full p-2 border rounded ${
                  errors.wallH ? "border-red-500" : ""
                }`}
                value={wall.hMM}
                onChange={(e) =>
                  setWall((prev) => ({ ...prev, hMM: e.target.value }))
                }
              />
              {errors.wallH && (
                <p className="text-red-600 text-xs mt-1">{errors.wallH}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium">
                Pixel Pitch (mm)
              </label>
              <input
                readOnly
                value={pixelPitch}
                className="w-full p-2 border rounded bg-gray-100 text-gray-700 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Cost & Controller Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium">Rate ₹/sqft</label>
              <input
                type="number"
                className={`w-full p-2 border rounded ${
                  errors.rate ? "border-red-500" : ""
                }`}
                value={costing.rate}
                onChange={(e) =>
                  setCosting((prev) => ({ ...prev, rate: +e.target.value }))
                }
              />
              {errors.rate && (
                <p className="text-red-600 text-xs mt-1">{errors.rate}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium">Tax %</label>
              <input
                type="number"
                className={`w-full p-2 border rounded ${
                  errors.tax ? "border-red-500" : ""
                }`}
                value={costing.tax}
                onChange={(e) =>
                  setCosting((prev) => ({ ...prev, tax: +e.target.value }))
                }
              />
              {errors.tax && (
                <p className="text-red-600 text-xs mt-1">{errors.tax}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium">
                Controller Price ₹
              </label>
              <input
                type="number"
                className="w-full p-2 border rounded"
                value={ctrlPrice}
                onChange={(e) => setCtrlPrice(Number(e.target.value) || 0)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium">
                Controller GST %
              </label>
              <input
                type="number"
                className="w-full p-2 border rounded"
                value={ctrlGst}
                onChange={(e) => setCtrlGst(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="toggle-addons"
              className="text-sm font-medium text-gray-700"
            >
              ➕ Add Custom Costs (Media Player, Dongle, Wiring)
            </label>
            <input
              id="toggle-addons"
              type="checkbox"
              checked={showAddOnInputs}
              onChange={(e) => {
                setShowAddOnInputs(e.target.checked);
                if (!e.target.checked) {
                  setMediaPlayerCost(0);
                  setDongleCost(0);
                  setWiringCost(0);
                }
              }}
              className="accent-purple-600 w-4 h-4"
            />
          </div>
          {showAddOnInputs && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium">
                  Media Player ₹
                </label>
                <input
                  type="number"
                  className="w-full p-2 border rounded"
                  value={mediaPlayerCost}
                  onChange={(e) =>
                    setMediaPlayerCost(Number(e.target.value) || 0)
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium">4G Dongle ₹</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded"
                  value={dongleCost}
                  onChange={(e) => setDongleCost(Number(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Wiring ₹</label>
                <input
                  type="number"
                  className="w-full p-2 border rounded"
                  value={wiringCost}
                  onChange={(e) => setWiringCost(Number(e.target.value) || 0)}
                />
              </div>
            </div>
          )}

          {/* Action Buttons (Save, Export, Save Template) */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-4">
            <button
              onClick={saveCurrent}
              disabled={coreHasErrors}
              className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg text-white transition ${
                coreHasErrors
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              Save Quote
            </button>

            <button
              onClick={handleExport}
              disabled={coreHasErrors}
              className={`flex-1 px-4 py-2 text-sm font-semibold rounded-lg text-white transition ${
                coreHasErrors
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-purple-700 hover:bg-purple-800"
              }`}
            >
              Download PDF
            </button>

            <button
              type="button"
              onClick={saveTemplate}
              className="flex-1 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Save as Template
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN – Quote Summary and Add-ons */}
        <section
          id="quote-pdf"
          className="bg-white p-6 sm:p-8 border rounded-xl shadow-sm space-y-6 print:max-w-a4 print:mx-auto print:text-black"
          aria-label="Printable LED Quote"
        >
          {/* Letterhead Header */}
          <div className="text-center border-b pb-4">
            {logoURL && (
              <img
                src={logoURL}
                alt="Company Logo"
                className="mx-auto h-16 mb-2 object-contain"
                loading="lazy"
              />
            )}
            <h1 className="text-2xl font-bold uppercase tracking-wide text-gray-900">
              LED Quotation
            </h1>
          </div>

          {/* Metadata & Client Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-base">
            <div className="space-y-1">
              <p>
                <strong>Client Name:</strong> {clientName}
              </p>
              <p>
                <strong>Address:</strong> {clientAddress}
              </p>
            </div>
            <div className="space-y-1 text-right">
              <p>
                <strong>Date:</strong> {new Date().toLocaleDateString()}
              </p>
              <p>
                <strong>Prepared By:</strong> {preparedBy || "-"}
              </p>
              <p>
                <strong>Revision:</strong> {revisionNo || "01"}
              </p>
            </div>
          </div>

          {/* Quotation Summary */}
          <div className="space-y-2 mt-4 text-sm sm:text-base">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-1">
              Quotation Details
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              <dt className="text-gray-600">Cabinet Grid</dt>
              <dd>
                {calc.cols} × {calc.rows}
              </dd>

              <dt className="text-gray-600">Active Area</dt>
              <dd>{calc.areaFT2.toFixed(2)} ft²</dd>

              <dt className="text-gray-600">Resolution</dt>
              <dd>
                {calc.resX} × {calc.resY} px
              </dd>

              <dt className="text-gray-600">Weight</dt>
              <dd>{calc.totalWeightKG} kg</dd>

              <dt className="text-gray-600">Screen Base Price</dt>
              <dd>{formatter.format(calc.baseCost)}</dd>

              <dt className="text-gray-600">Screen GST ({costing.tax}%)</dt>
              <dd>{formatter.format(calc.screenGST)}</dd>

              <dt className="font-medium text-gray-800">Screen Total</dt>
              <dd className="font-semibold text-green-700">
                {formatter.format(calc.screenTotal)}
              </dd>

              <dt className="text-gray-600">Controller Price</dt>
              <dd>{formatter.format(ctrlPrice)}</dd>

              <dt className="text-gray-600">Controller GST</dt>
              <dd>{formatter.format(calc.controllerTax)}</dd>

              <dt className="font-medium text-gray-800">Grand Total</dt>
              <dd className="font-bold text-indigo-800 text-lg">
                {formatter.format(calc.grandTotal)}
              </dd>
            </dl>
          </div>

          {/* Add-on Totals */}
          <div className="space-y-2 text-sm sm:text-base mt-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-1">
              Add-on Components
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              <dt className="text-gray-600">Fabrication (₹300/ft²)</dt>
              <dd>{formatter.format(calc.areaFT2 * 300)}</dd>

              <dt className="text-gray-600">Installation (₹500/ft²)</dt>
              <dd>{formatter.format(calc.areaFT2 * 500)}</dd>

              <dt className="text-gray-600">ACP Cladding (₹200/ft²)</dt>
              <dd>{formatter.format(calc.areaFT2 * 200)}</dd>

              <dt className="text-gray-600">Media Player</dt>
              <dd>{formatter.format(mediaPlayerCost)}</dd>

              <dt className="text-gray-600">4G Dongle</dt>
              <dd>{formatter.format(dongleCost)}</dd>

              <dt className="text-gray-600">Wiring</dt>
              <dd>{formatter.format(wiringCost)}</dd>
            </dl>

            <div className="flex justify-between mt-2 font-medium">
              <span>Total Add-ons</span>
              <span>{formatter.format(addOnsTotal)}</span>
            </div>

            <div className="flex justify-between items-center bg-indigo-100 p-2 rounded mt-2">
              <span className="font-semibold">Final Grand Total</span>
              <span className="text-xl font-bold text-indigo-800">
                {formatter.format(finalGrandTotal)}
              </span>
            </div>
          </div>

          {/* Grid Layout & Power Estimation */}
          <div className="space-y-6 pt-6 border-t border-dashed">
            <CabinetGridPreview cols={calc.cols} rows={calc.rows} />
            <WiringEstimator
              areaM2={calc.areaM2}
              powerTypical={powerTypical}
              powerMax={powerMax}
            />
          </div>

          {/* Signature */}
          {signatureURL && (
            <div className="pt-6 text-sm">
              <p>
                <strong>Authorized Signature:</strong>
              </p>
              <img
                src={signatureURL}
                alt="Signature"
                className="h-12 mt-2"
                loading="lazy"
              />
            </div>
          )}
        </section>
      </div>

      {/* MY QUOTES SAVED LIST */}
      {quotes.length > 0 && (
        <section
          className="col-span-full bg-white shadow-inner rounded-xl p-4 sm:p-6 space-y-4 border"
          aria-label="Saved Quotes"
        >
          <h3 className="text-lg font-semibold text-gray-800">
            📂 My Saved Quotes
          </h3>
          <ul className="space-y-3 text-sm sm:text-base">
            {quotes.map((q) => (
              <li
                key={q.id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 p-3 rounded border border-gray-200"
              >
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-gray-700">
                    {q.clientName || "Unnamed Client"}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {new Date(q.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 mt-2 sm:mt-0 sm:ml-auto">
                  <button
                    onClick={() => loadQuote(q)}
                    className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs"
                  >
                    Load
                  </button>
                  <button
                    onClick={() => shareQuote(q)}
                    className="px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                  >
                    Share
                  </button>
                  <button
                    onClick={() => deleteQuote(q.id)}
                    className="px-3 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
