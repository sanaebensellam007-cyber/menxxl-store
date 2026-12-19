"use client";
import { useState } from "react";
import { SIZES, SIZE_CHART, STORE, type Size } from "./catalog";

/**
 * "Find my size": three taps, no measuring tape. It estimates a boxer size from weight, height and build.
 * The result is an estimate (it says so), and the full waist/hip chart stays one tap away.
 */
const LBS = [
  { key: "w1", lbs: "Under 140", kg: "Under 64", base: 0 },
  { key: "w2", lbs: "140–164", kg: "64–74", base: 1 },
  { key: "w3", lbs: "165–194", kg: "75–88", base: 2 },
  { key: "w4", lbs: "195–224", kg: "89–101", base: 3 },
  { key: "w5", lbs: "225–259", kg: "102–117", base: 4 },
  { key: "w6", lbs: "260–300", kg: "118–136", base: 5 },
  { key: "w7", lbs: "300+", kg: "136+", base: 5.6 },
];
const HEIGHTS = [
  { key: "h1", ft: "Under 5'7\"", cm: "Under 170 cm", adj: 0.4 },
  { key: "h2", ft: "5'7\" – 6'0\"", cm: "170–183 cm", adj: 0 },
  { key: "h3", ft: "Over 6'0\"", cm: "Over 183 cm", adj: -0.4 },
];
const BUILDS = [
  { key: "b1", label: "Slim", sub: "Flat stomach, narrow hips", adj: -0.4, belly: 0 },
  { key: "b2", label: "Average", sub: "A little around the middle", adj: 0, belly: 5 },
  { key: "b3", label: "Fuller", sub: "Carries weight at the waist", adj: 0.5, belly: 11 },
  { key: "b4", label: "Muscular", sub: "Big thighs and glutes", adj: 0.3, belly: 1, legs: 5 },
];

/** Simple front view of a torso and thighs with the waist line marked, drawn in SVG so it weighs nothing. */
function Torso({ belly, legs = 0 }: { belly: number; legs?: number }) {
  const w = 30 + belly; // half-width at the waist
  const hip = 34 + belly * 0.6 + legs;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" rx="10" fill="#e3e9e2" />
      <path
        d={`M${60 - 34} 0 C${60 - 36} 26 ${60 - w - 2} 40 ${60 - w} 58 C${60 - w} 70 ${60 - hip} 76 ${60 - hip} 92 L${60 - hip + 2} 120 L57 120 L59 98 L61 98 L63 120 L${60 + hip - 2} 120 L${60 + hip} 92 C${60 + hip} 76 ${60 + w} 70 ${60 + w} 58 C${60 + w + 2} 40 ${60 + 36} 26 ${60 + 34} 0 Z`}
        fill="#d9a784"
      />
      <path d={`M${60 - hip} 80 L${60 + hip} 80 L${60 + hip} 92 L${60 + hip - 2} 116 L62 116 L60 100 L58 116 L${60 - hip + 2} 116 L${60 - hip} 92 Z`} fill="#16171a" />
      <path d={`M${60 - hip} 80 L${60 + hip} 80 L${60 + hip} 86 L${60 - hip} 86 Z`} fill="#2b2d33" />
      <path d={`M${60 - w - 4} 58 Q60 ${66 + belly * 0.5} ${60 + w + 4} 58`} fill="none" stroke="#e2622b" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
    </svg>
  );
}

function pick(base: number, h: number, b: number, fit: number): Size {
  const i = Math.max(0, Math.min(SIZES.length - 1, Math.round(base + h + b + fit)));
  return SIZES[i];
}

export function SizeFinder({ onPick, onClose, canPick = true }: { onPick?: (s: Size) => void; onClose?: () => void; canPick?: boolean }) {
  const [unit, setUnit] = useState<"us" | "metric">("us");
  const [w, setW] = useState("");
  const [h, setH] = useState("");
  const [b, setB] = useState("");
  const [fit, setFit] = useState<"snug" | "relaxed">("snug");
  const [chart, setChart] = useState(false);
  const W = LBS.find((x) => x.key === w);
  const H = HEIGHTS.find((x) => x.key === h);
  const B = BUILDS.find((x) => x.key === b);
  const done = W && H && B;
  const size = done ? pick(W.base, H.adj, B.adj, fit === "relaxed" ? 0.5 : 0) : null;
  const row = size ? SIZE_CHART.find((r) => r.size === size) : null;
  const left = [W, H, B].filter((x) => !x).length;

  return (
    <div className="mx-fs">
      <div className="mx-fs-intro">
        <b>3 quick questions. No measuring tape.</b>
        <ul>
          <li>Takes about 20 seconds</li>
          <li>Uses your weight, height and build</li>
          <li>Free size exchange within {STORE.returnDays} days if it is not right</li>
        </ul>
      </div>

      <fieldset className="mx-fs-q">
        <legend><i>1</i>What do you weigh?</legend>
        <div className="mx-fs-head">
          <p>Tap your range. A rough number is fine.</p>
          <div className="mx-fs-unit" role="group" aria-label="Units">
            <button type="button" aria-pressed={unit === "us"} onClick={() => setUnit("us")}>lbs / ft</button>
            <button type="button" aria-pressed={unit === "metric"} onClick={() => setUnit("metric")}>kg / cm</button>
          </div>
        </div>
        <div className="mx-fs-grid mx-fs-grid4" role="radiogroup" aria-label="Weight">
          {LBS.map((x) => (
            <button key={x.key} type="button" role="radio" aria-checked={w === x.key} onClick={() => setW(x.key)}>
              <b>{unit === "us" ? x.lbs : x.kg}</b><small>{unit === "us" ? "lbs" : "kg"}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mx-fs-q">
        <legend><i>2</i>How tall are you?</legend>
        <div className="mx-fs-grid mx-fs-grid3" role="radiogroup" aria-label="Height">
          {HEIGHTS.map((x) => (
            <button key={x.key} type="button" role="radio" aria-checked={h === x.key} onClick={() => setH(x.key)}>
              <b>{unit === "us" ? x.ft : x.cm}</b>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mx-fs-q">
        <legend><i>3</i>Your build, around the waist and thighs</legend>
        <p>Compared with most men your weight.</p>
        <div className="mx-fs-grid mx-fs-pics" role="radiogroup" aria-label="Build">
          {BUILDS.map((x) => (
            <button key={x.key} type="button" role="radio" aria-checked={b === x.key} onClick={() => setB(x.key)}>
              <Torso belly={x.belly} legs={x.legs} />
              <b>{x.label}</b><small>{x.sub}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mx-fs-result" data-done={Boolean(size)} aria-live="polite">
        <small>YOUR SIZE</small>
        <div className="mx-fs-size">
          <span>{size ?? "?"}</span>
          <div>
            {size && row ? (
              <>
                <b>We suggest size {size}</b>
                <p>Made for a {row.waist} waist. This is an estimate from your answers, and a wrong size is exchanged free.</p>
              </>
            ) : (
              <>
                <b>Answer the {left === 3 ? "3 questions" : left === 1 ? "last question" : `${left} questions left`} above</b>
                <p>Your size shows up here right away.</p>
              </>
            )}
          </div>
        </div>
        {size && (
          <div className="mx-fs-fit" role="radiogroup" aria-label="Fit preference">
            <button type="button" role="radio" aria-checked={fit === "snug"} onClick={() => setFit("snug")}>Snug, supportive fit</button>
            <button type="button" role="radio" aria-checked={fit === "relaxed"} onClick={() => setFit("relaxed")}>A bit more room</button>
          </div>
        )}
        {size && canPick && onPick && (
          <button type="button" className="mx-fs-use" onClick={() => { onPick(size); onClose?.(); }}>Use size {size}</button>
        )}
      </div>

      <button type="button" className="mx-fs-chartbtn" aria-expanded={chart} onClick={() => setChart(!chart)}>{chart ? "Hide" : "Prefer to measure? See"} the full size chart</button>
      {chart && (
        <table className="mx-sizes">
          <thead><tr><th>Size</th><th>Waist</th><th>Hip</th></tr></thead>
          <tbody>{SIZE_CHART.map((r) => <tr key={r.size} data-on={r.size === size}><td>{r.size}</td><td>{r.waist}</td><td>{r.hip}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
