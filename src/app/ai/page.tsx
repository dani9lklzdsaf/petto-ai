"use client";

import { useState, useRef } from "react";
import PettoPageLayout from "@/components/layout/PettoPageLayout";
import {
  Upload, Camera, X, AlertTriangle, CheckCircle, Info,
  Loader2, Brain, Eye, Heart, Ear, Zap
} from "lucide-react";

type RiskLevel = "low" | "medium" | "high" | "critical";
type Category = "skin_coat" | "eyes" | "ears" | "mouth" | "paws" | "wounds" | "food_safety" | "plants" | "stool" | "vomiting";

interface AnalysisResult {
  category: Category;
  detected: string;
  riskLevel: RiskLevel;
  confidence: number;
  possibleConcerns: string[];
  speciesCompatibility: string;
  explanation: string;
  nextStep: string;
}

const CATEGORY_CONFIG: Record<Category, { label: string; icon: React.ElementType; emoji: string; description: string }> = {
  skin_coat: { label: "Skin & Coat", icon: Eye, emoji: "🐾", description: "Redness, rashes, hair loss, lumps" },
  eyes: { label: "Eyes", icon: Eye, emoji: "👁️", description: "Discharge, cloudiness, swelling" },
  ears: { label: "Ears", icon: Ear, emoji: "👂", description: "Wax, odor, scratching behavior" },
  mouth: { label: "Mouth & Teeth", icon: Heart, emoji: "🦷", description: "Gum color, dental buildup, breath" },
  paws: { label: "Paws & Nails", icon: Zap, emoji: "🐾", description: "Cracks, swelling, nail condition" },
  wounds: { label: "Wounds", icon: AlertTriangle, emoji: "🩹", description: "Cuts, lacerations, bite marks" },
  food_safety: { label: "Food Safety", icon: CheckCircle, emoji: "🍎", description: "Is this food safe for my pet?" },
  plants: { label: "Plants", icon: Zap, emoji: "🌿", description: "Is this plant toxic to my pet?" },
  stool: { label: "Stool Analysis", icon: Info, emoji: "💩", description: "Consistency, color, parasites" },
  vomiting: { label: "Vomiting", icon: AlertTriangle, emoji: "🤢", description: "Vomit appearance, frequency" },
};

const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bg: string; badge: string }> = {
  low: { label: "Low Risk", color: "#16A34A", bg: "#F0FDF4", badge: "status-good" },
  medium: { label: "Medium Risk", color: "#D97706", bg: "#FFFBEB", badge: "status-warn" },
  high: { label: "High Risk", color: "#EA580C", bg: "#FFF7ED", badge: "status-warn" },
  critical: { label: "Critical", color: "#DC2626", bg: "#FEF2F2", badge: "status-alert" },
};

// Mock analysis results keyed by category
const MOCK_RESULTS: Record<Category, AnalysisResult> = {
  skin_coat: { category: "skin_coat", detected: "Possible hot spot (acute moist dermatitis)", riskLevel: "medium", confidence: 78, possibleConcerns: ["Bacterial infection", "Allergic reaction", "Flea allergy dermatitis"], speciesCompatibility: "Dogs and cats — common in humid areas", explanation: "The image shows a reddened, moist skin lesion consistent with a hot spot. These develop quickly and can spread if not treated. Common triggers include allergies, insect bites, or moisture trapped under dense fur.", nextStep: "Trim fur around the area, keep it dry and clean. Schedule a vet visit within 24–48 hours for antibiotic treatment if the lesion is spreading." },
  eyes: { category: "eyes", detected: "Conjunctival discharge — mild", riskLevel: "low", confidence: 82, possibleConcerns: ["Conjunctivitis", "Allergic reaction", "Minor irritation"], speciesCompatibility: "Common in both dogs and cats", explanation: "Clear to slightly yellow ocular discharge detected. This is frequently caused by mild conjunctivitis or environmental irritants. If discharge is thick, green or the eye is kept shut, veterinary attention is needed.", nextStep: "Gently clean with warm water and cotton. Monitor for 24–48 hours. Seek vet care if discharge increases, changes color or the eye becomes red and swollen." },
  ears: { category: "ears", detected: "Dark earwax buildup — possible otitis", riskLevel: "medium", confidence: 75, possibleConcerns: ["Otitis externa", "Yeast infection", "Ear mites"], speciesCompatibility: "Very common in floppy-eared dogs", explanation: "The image shows dark, coffee-ground like debris in the ear canal, which is typical of yeast or mite infection. A strong odor combined with this pattern usually indicates otitis externa.", nextStep: "Do not attempt to deep-clean at home. Schedule a vet consultation to identify the specific cause (bacterial, fungal, or mites) and receive the appropriate ear drops." },
  mouth: { category: "mouth", detected: "Grade 2 dental tartar with mild gingivitis", riskLevel: "medium", confidence: 85, possibleConcerns: ["Periodontal disease progression", "Oral bacteria entering bloodstream", "Pain while eating"], speciesCompatibility: "Common in cats over 3 years and dogs over 4 years", explanation: "Yellowish-brown tartar is present on the upper premolars with mild gum redness. Grade 2 dental disease benefits from professional cleaning before it progresses to bone loss.", nextStep: "Schedule a professional dental cleaning under anesthesia. Start daily dental brushing or dental gel as preventive care going forward." },
  paws: { category: "paws", detected: "Mild paw pad hyperkeratosis", riskLevel: "low", confidence: 71, possibleConcerns: ["Dry cracked pads", "Contact dermatitis", "Zinc deficiency (in some breeds)"], speciesCompatibility: "Common in older dogs; some breeds predisposed", explanation: "The pad surface appears rough and thickened. Mild hyperkeratosis is common with age and dry environments. Severe forms can cause painful cracking.", nextStep: "Apply pet-safe paw balm daily. Avoid hot pavement walks. Consult a vet if cracks deepen or the pet shows lameness." },
  wounds: { category: "wounds", detected: "Superficial laceration — 2–3 cm", riskLevel: "high", confidence: 88, possibleConcerns: ["Infection risk", "Needs sutures if gaping", "Possible deeper tissue damage"], speciesCompatibility: "All species — wounds require assessment", explanation: "A clean-edged laceration is visible. The wound appears superficial but is long enough that sutures or staples may be needed to prevent dehiscence and infection.", nextStep: "Apply gentle pressure with clean cloth to control bleeding. Keep the area clean and do not let the pet lick it. Visit a vet or emergency clinic today for wound assessment and possible closure." },
  food_safety: { category: "food_safety", detected: "Grapes identified", riskLevel: "critical", confidence: 93, possibleConcerns: ["Acute kidney failure", "Toxicity can occur with even small amounts", "No safe dose established for dogs"], speciesCompatibility: "Toxic to dogs. Mechanism unknown. Do not feed.", explanation: "Grapes and raisins are among the most dangerous foods for dogs. Even small amounts can trigger irreversible kidney failure. The toxic compound is not yet identified, meaning no dose is considered safe.", nextStep: "If your dog consumed grapes, call your vet or animal poison control immediately. Do not wait for symptoms. Induced vomiting may be recommended within 2 hours of ingestion." },
  plants: { category: "plants", detected: "Pothos (Epipremnum aureum) identified", riskLevel: "high", confidence: 86, possibleConcerns: ["Oral irritation", "Excessive drooling", "Vomiting", "Difficulty swallowing"], speciesCompatibility: "Toxic to both dogs and cats. Common houseplant.", explanation: "Pothos contains insoluble calcium oxalates that cause intense oral burning and irritation if chewed. While rarely fatal, symptoms can be severe and distressing for the animal.", nextStep: "Keep pothos out of reach of pets. If ingestion is suspected, rinse mouth with water and contact your vet. Symptoms typically include pawing at the mouth, drooling and vomiting." },
  stool: { category: "stool", detected: "Loose stool with mucus — possible mild enteritis", riskLevel: "medium", confidence: 69, possibleConcerns: ["Dietary indiscretion", "Intestinal parasites", "Mild inflammatory bowel response"], speciesCompatibility: "Common in both dogs and cats", explanation: "Soft stool with visible mucus coating suggests intestinal inflammation. This is often caused by a sudden diet change, stress or mild infection. The presence of mucus without blood is usually not an emergency.", nextStep: "Withhold food for 12 hours (adults only). Offer bland diet (boiled chicken + rice). If diarrhea persists beyond 48 hours or blood appears, schedule vet appointment and bring a stool sample." },
  vomiting: { category: "vomiting", detected: "Yellow foamy vomit — possible bilious vomiting syndrome", riskLevel: "medium", confidence: 72, possibleConcerns: ["Bilious vomiting syndrome (empty stomach)", "Acid reflux", "Gastritis", "Obstruction if repeated"], speciesCompatibility: "Very common in dogs, especially in the morning", explanation: "Yellow foam vomit typically indicates bile reflux when the stomach is empty for too long. Usually benign, but repeated episodes warrant investigation to rule out obstruction or systemic disease.", nextStep: "Feed smaller meals more frequently to prevent empty-stomach bile buildup. If vomiting is frequent, contains blood, or the pet is lethargic and refusing food, seek veterinary attention promptly." },
};

export default function AIPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [selectedPet, setSelectedPet] = useState("Luna");
  const fileRef = useRef<HTMLInputElement>(null);

  const PETS = ["Luna", "Thor", "Mel", "Simba"];

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFile(file);
  };

  const analyze = () => {
    if (!selectedCategory) return;
    setIsAnalyzing(true);
    setResult(null);
    setTimeout(() => {
      setResult(MOCK_RESULTS[selectedCategory]);
      setIsAnalyzing(false);
    }, 2200);
  };

  const reset = () => { setResult(null); setImagePreview(null); setSelectedCategory(null); };

  const riskCfg = result ? RISK_CONFIG[result.riskLevel] : null;

  return (
    <PettoPageLayout>
      <div className="px-4 md:px-8 py-10 max-w-5xl mx-auto" style={{  }}>
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-heading italic text-white" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.05, letterSpacing: "-0.02em", color: "#ffffff" }}>AI Health Assistant</h1>
          <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.36)" }}>Visual health triage, food safety analysis and symptom guidance</p>
        </div>

        {/* Disclaimer */}
        <div className="dash-card p-4 mb-6 flex items-start gap-3" style={{ background: "#FFFBEB", border: "1px solid rgba(217,119,6,0.2)" }}>
          <AlertTriangle size={16} style={{ color: "#D97706", flexShrink: 0, marginTop: 1 }} />
          <p className="text-xs leading-relaxed" style={{ color: "#92400E" }}>
            <strong>This tool provides informational guidance only and does not replace a veterinary evaluation.</strong> Always consult a licensed veterinarian for diagnosis and treatment. In emergencies, contact your vet immediately.
          </p>
        </div>

        {!result ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left — Setup */}
            <div className="space-y-5">
              {/* Pet selector */}
              <div className="dash-card p-5">
                <h3 className="text-sm font-semibold mb-3" style={{ color: "#ffffff" }}>Which pet?</h3>
                <div className="flex gap-2 flex-wrap">
                  {PETS.map(p => (
                    <button key={p} onClick={() => setSelectedPet(p)} className="px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                      style={{ background: selectedPet === p ? "#111" : "var(--bg-app)", color: selectedPet === p ? "#fff" : "var(--text-secondary)", border: `1px solid ${selectedPet === p ? "transparent" : "var(--border-card)"}` }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="dash-card p-5">
                <h3 className="text-sm font-semibold mb-3" style={{ color: "#ffffff" }}>What are you analyzing?</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.entries(CATEGORY_CONFIG) as [Category, typeof CATEGORY_CONFIG[Category]][]).map(([key, cfg]) => (
                    <button key={key} onClick={() => setSelectedCategory(key)}
                      className="flex items-center gap-2 p-3 rounded-xl text-left transition-all"
                      style={{
                        background: selectedCategory === key ? "#111" : "var(--bg-app)",
                        color: selectedCategory === key ? "#fff" : "var(--text-secondary)",
                        border: `1px solid ${selectedCategory === key ? "transparent" : "var(--border-subtle)"}`,
                      }}>
                      <span className="text-base">{cfg.emoji}</span>
                      <div>
                        <div className="text-xs font-semibold">{cfg.label}</div>
                        <div className="text-[10px] opacity-60 hidden sm:block">{cfg.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right — Upload */}
            <div className="space-y-5">
              <div className="dash-card p-5">
                <h3 className="text-sm font-semibold mb-3" style={{ color: "#ffffff" }}>Upload Image</h3>

                {imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                    <button onClick={() => setImagePreview(null)} className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center">
                      <X size={13} className="text-white" />
                    </button>
                  </div>
                ) : (
                  <div
                    className="border-2 border-dashed rounded-xl h-48 flex flex-col items-center justify-center cursor-pointer hover:bg-black/[0.02] transition-colors mb-3"
                    style={{ borderColor: "rgba(0,0,0,0.1)" }}
                    onDrop={handleDrop}
                    onDragOver={e => e.preventDefault()}
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload size={28} style={{ color: "rgba(255,255,255,0.36)" }} className="mb-2" />
                    <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>Drop image here or click to upload</p>
                    <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.36)" }}>PNG, JPG up to 10MB</p>
                  </div>
                )}

                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

                <div className="flex gap-2">
                  <button onClick={() => fileRef.current?.click()} className="dash-btn dash-btn-secondary flex-1 text-xs">
                    <Upload size={13} /> Upload Photo
                  </button>
                  <button onClick={() => fileRef.current?.click()} className="dash-btn dash-btn-secondary flex-1 text-xs">
                    <Camera size={13} /> Take Photo
                  </button>
                </div>
              </div>

              <button
                onClick={analyze}
                disabled={!selectedCategory || isAnalyzing}
                className="dash-btn dash-btn-primary w-full justify-center py-3"
                style={{ opacity: !selectedCategory ? 0.5 : 1 }}
              >
                {isAnalyzing ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Brain size={16} /> Analyze</>}
              </button>

              {!selectedCategory && (
                <p className="text-xs text-center" style={{ color: "rgba(255,255,255,0.36)" }}>Select a category to enable analysis</p>
              )}
            </div>
          </div>
        ) : (
          /* Result */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold" style={{ color: "#ffffff" }}>Analysis Result — {selectedPet}</h2>
              <button onClick={reset} className="dash-btn dash-btn-secondary text-xs">New Analysis</button>
            </div>

            {/* Risk banner */}
            <div className="dash-card p-5 flex items-start gap-4" style={{ background: riskCfg?.bg, border: `1px solid ${riskCfg?.color}25` }}>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `${riskCfg?.color}20` }}>
                {result.riskLevel === "low" ? <CheckCircle size={22} style={{ color: riskCfg?.color }} /> : <AlertTriangle size={22} style={{ color: riskCfg?.color }} />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h3 className="font-bold text-base" style={{ color: "#ffffff" }}>{result.detected}</h3>
                  <span className={`status-badge ${riskCfg?.badge}`}>{riskCfg?.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.36)" }}>Category: {CATEGORY_CONFIG[result.category].label}</span>
                  <span className="text-xs font-semibold" style={{ color: riskCfg?.color }}>Confidence: {result.confidence}%</span>
                </div>
                {/* Confidence bar */}
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.08)" }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${result.confidence}%`, background: riskCfg?.color }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Possible concerns */}
              <div className="dash-card p-5">
                <h4 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Possible Concerns</h4>
                <ul className="space-y-1.5">
                  {result.possibleConcerns.map((c, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: riskCfg?.color }} />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Species compatibility */}
              <div className="dash-card p-5">
                <h4 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: "rgba(255,255,255,0.36)" }}>Species Note</h4>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.62)" }}>{result.speciesCompatibility}</p>
              </div>
            </div>

            {/* Explanation */}
            <div className="dash-card p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "rgba(255,255,255,0.36)" }}>Explanation</h4>
              <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.62)" }}>{result.explanation}</p>
            </div>

            {/* Next step */}
            <div className="dash-card p-5" style={{ background: "#F0FDF4", border: "1px solid rgba(22,163,74,0.15)" }}>
              <h4 className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "#16A34A" }}>Recommended Next Step</h4>
              <p className="text-sm leading-relaxed" style={{ color: "#166534" }}>{result.nextStep}</p>
            </div>

            {/* Disclaimer */}
            <div className="dash-card p-4 flex items-start gap-3" style={{ background: "#FFFBEB", border: "1px solid rgba(217,119,6,0.15)" }}>
              <Info size={14} style={{ color: "#D97706", flexShrink: 0, marginTop: 1 }} />
              <p className="text-xs leading-relaxed" style={{ color: "#92400E" }}>
                This analysis is informational and does not replace a veterinary evaluation. Always consult a licensed veterinarian for diagnosis, treatment and medication.
              </p>
            </div>
          </div>
        )}
      </div>
    </PettoPageLayout>
  );
}
