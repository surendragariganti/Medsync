import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { docSidebar } from './DoctorDashboard';

const DIET_PRESETS = [
  { label: 'Cardiac / chest pain', keywords: 'chest pain cardiac' },
  { label: 'Diabetes / high glucose', keywords: 'diabetes glucose' },
  { label: 'Hypertension', keywords: 'hypertension blood pressure' },
  { label: 'Kidney / renal', keywords: 'kidney renal' },
  { label: 'Liver disease', keywords: 'liver hepatic' },
];

function getDietAdvice(reason = '') {
  const r = reason.toLowerCase();
  if (/chest|cardiac|heart|cardio/.test(r)) return {
    headline: 'Heart-healthy low-sodium diet',
    advice: [
      { strong: 'Limit sodium', text: ' to under 1,500 mg/day. Avoid processed meats and fast food.' },
      { strong: 'Potassium-rich foods', text: ': bananas, spinach, sweet potato, and avocados.' },
      { strong: 'Omega-3 fatty acids', text: ': fatty fish (salmon, mackerel) twice weekly.' },
      { strong: 'Avoid', text: ': trans fats, full-fat dairy, high-cholesterol foods.' },
      { strong: 'Hydration', text: ': 1.5–2 L water daily unless contraindicated.' },
    ],
  };
  if (/diabet|glucose|sugar|insulin/.test(r)) return {
    headline: 'Diabetic carbohydrate-controlled diet',
    advice: [
      { strong: 'Low glycaemic index carbs', text: ': oats, legumes, brown rice, whole-grain bread.' },
      { strong: 'Consistent carb distribution', text: ': 45–60 g carbs per main meal.' },
      { strong: 'Lean protein', text: ': chicken, eggs, fish, and tofu.' },
      { strong: 'Avoid', text: ': sugary beverages, white bread, pastries.' },
      { strong: 'Fibre target', text: ': 25–35 g/day to slow glucose absorption.' },
    ],
  };
  if (/hypertension|blood pressure|bp/.test(r)) return {
    headline: 'DASH diet — blood pressure management',
    advice: [
      { strong: 'DASH approach', text: ': fruits, vegetables, whole grains, low-fat dairy.' },
      { strong: 'Sodium restriction', text: ': target < 2,300 mg/day.' },
      { strong: 'Magnesium & potassium', text: ': dark greens, almonds, pumpkin seeds.' },
      { strong: 'Avoid', text: ': alcohol, high-sodium condiments, excessive caffeine.' },
      { strong: 'Portion control', text: ': healthy weight; each 1 kg loss ≈ 1 mmHg BP reduction.' },
    ],
  };
  if (/kidney|renal|creatinine|dialysis/.test(r)) return {
    headline: 'Renal diet — reduced phosphorus & potassium',
    advice: [
      { strong: 'Protein moderation', text: ': 0.6–0.8 g/kg body weight/day.' },
      { strong: 'Limit potassium', text: ': avoid bananas, tomatoes, potatoes.' },
      { strong: 'Phosphorus control', text: ': restrict dairy, nuts, cola drinks.' },
      { strong: 'Fluid restriction', text: ': follow prescribed daily allowance.' },
    ],
  };
  if (/liver|hepatic|cirrhosis/.test(r)) return {
    headline: 'Hepatic diet — liver support',
    advice: [
      { strong: 'High quality protein', text: ': 1.2–1.5 g/kg/day; plant proteins preferred.' },
      { strong: 'Complex carbohydrates', text: ': oats, sweet potato, whole grains.' },
      { strong: 'Avoid alcohol completely', text: ': even small amounts accelerate damage.' },
      { strong: 'Sodium restriction', text: ': < 2,000 mg/day to manage ascites.' },
    ],
  };
  return {
    headline: 'General balanced nutrition',
    advice: [
      { strong: 'Balanced macronutrients', text: ': 50% carbohydrates, 25% protein, 25% healthy fats.' },
      { strong: 'Fruits & vegetables', text: ': at least 5 portions per day for micronutrients.' },
      { strong: 'Hydration', text: ': 2–2.5 L water daily.' },
      { strong: 'Avoid', text: ': ultra-processed foods, excessive sugar and saturated fat.' },
    ],
  };
}

export default function DoctorAiPage() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);

  const generate = (text) => {
    const t = text || input;
    if (!t.trim()) return;
    setResult(getDietAdvice(t));
  };

  return (
    <Layout sidebarItems={docSidebar}>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">AI diet suggestions</h1>
        <p className="text-sm text-n500 mt-0.5">Enter a diagnosis or condition to generate a personalised diet plan</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Input panel */}
        <div className="col-span-1 flex flex-col gap-3">
          <div className="card mb-0">
            <div className="card-title mb-3">Diagnosis / condition</div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Type 2 diabetes with hypertension…"
              rows={4}
              className="form-input text-sm w-full resize-none"
            />
            <button
              onClick={() => generate()}
              disabled={!input.trim()}
              className="btn btn-primary w-full mt-3 text-sm"
            >
              Generate diet plan
            </button>
          </div>

          <div className="card mb-0">
            <div className="card-title mb-3">Quick presets</div>
            <div className="flex flex-col gap-1.5">
              {DIET_PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => { setInput(p.keywords); generate(p.keywords); }}
                  className="text-left text-sm px-3 py-2 rounded-lg border border-n200 hover:border-p300 hover:bg-p50 text-n700 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Result panel */}
        <div className="col-span-2">
          {result ? (
            <div className="card mb-0 h-full">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-full bg-p500 flex items-center justify-center">
                  <svg width="14" height="14" fill="none" stroke="#fff" strokeWidth="2.5" viewBox="0 0 24 24">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </div>
                <div>
                  <div className="text-xs text-p500 font-semibold uppercase tracking-wider">AI Recommendation</div>
                  <div className="text-base font-bold text-n800">{result.headline}</div>
                </div>
              </div>
              <ul className="space-y-2.5">
                {result.advice.map((a, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-p400 mt-2 flex-shrink-0" />
                    <span>
                      <strong className="text-n800">{a.strong}</strong>
                      <span className="text-n600">{a.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-n100 text-xs text-n400">
                This is an AI-generated suggestion. Clinical judgment takes precedence.
              </div>
            </div>
          ) : (
            <div className="card mb-0 h-full flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-p50 flex items-center justify-center mb-3">
                <svg width="22" height="22" fill="none" stroke="#008C8C" strokeWidth="1.5" viewBox="0 0 24 24">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <div className="text-sm font-medium text-n700">Enter a condition to get started</div>
              <div className="text-xs text-n400 mt-1">Or choose a quick preset on the left</div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
