/* Seg.tsx — contrôle segmenté (classe « seg ») : un groupe de boutons dont un seul est enfoncé (aria-pressed).
   <Seg label="Apparence" value={theme} onChange={setTheme}
        options={[{ value: "auto", label: "Auto" }, { value: "light", label: "Clair" }]} />
   style / btnStyle : styles en ligne facultatifs (ex. { width: "100%" } et { flex: 1 }). */
import type { CSSProperties, ReactNode } from "react";

export interface SegOption<T extends string> { value: T; label: ReactNode }

export function Seg<T extends string>({ label, value, options, onChange, style, btnStyle }: {
  label: string; value: T; options: readonly SegOption<T>[]; onChange: (v: T) => void;
  style?: CSSProperties; btnStyle?: CSSProperties;
}) {
  return (
    <div className="seg" role="group" aria-label={label} style={style}>
      {options.map(o => (
        <button key={o.value} type="button" style={btnStyle} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
