/* Path.tsx — le parcours : progression sur 90 jours, semaine par semaine (dépliables), un tampon par jour. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { D, N, WK, weekOf } from "../../shared/core.ts";
import { firstOpen, isStamped, stampCount } from "../../shared/state.ts";
import { useStore } from "../store.ts";
import { useTitle } from "../util.ts";
import { Icon } from "../ui/Icon.tsx";
import { mix } from "../ui/Jp.tsx";

/* semaines ouvertes : gardées d'une visite à l'autre de l'onglet */
let openWeeks: Set<number> | null = null;

export function Path() {
  const { state: st } = useStore();
  useTitle("Parcours");
  const c = firstOpen(st);
  const [open, setOpen] = useState<Set<number>>(() => (openWeeks && openWeeks.size ? openWeeks : new Set([weekOf(c)])));
  const toggle = (k: number) => {
    const s = new Set(open);
    if (s.has(k)) s.delete(k); else s.add(k);
    setOpen(s);
  };
  useEffect(() => { openWeeks = open; }, [open]);
  const n = stampCount(st);
  return (
    <div className="enter">
      <div className="pagehd">
        <h1>Parcours</h1>
        <div className="n">{n} / 90 jours<br /><span className="mut" style={{ fontWeight: 600 }}>{Math.round(n / 90 * 100)} %</span></div>
      </div>
      <div className="prog"><i style={{ width: (n / 90 * 100).toFixed(1) + "%" }} /></div>
      {WK.map((w, k) => {
        const isOpen = open.has(k), days: number[] = [];
        for (let i = k * 7; i < Math.min(N, k * 7 + 7); i++) days.push(i);
        return (
          <section key={k} className={"wkb" + (isOpen ? " open" : "")}>
            <button type="button" aria-expanded={isOpen} onClick={() => toggle(k)}><b>S{k + 1}</b><span>{w}</span><Icon name="down" /></button>
            <div className="dots">
              {days.map(i => {
                const on = isStamped(st, i);
                return (
                  <Link key={i} className={on ? "on" : i === c ? "cur" : ""} to={"/jour/" + (i + 1)}
                    aria-label={"Jour " + (i + 1) + " : " + D[i]!.t + (on ? ", tamponné" : "")} lang={on ? "ja" : undefined}>{on ? "済" : i + 1}</Link>
                );
              })}
            </div>
            {isOpen ? (
              <ul className="dl">
                {days.map(i => (
                  <li key={i}><Link to={"/jour/" + (i + 1)}><span className="n">J{i + 1}</span><span className="t">{mix(D[i]!.t)}</span><span className="k" lang="ja">{isStamped(st, i) ? "済" : ""}</span></Link></li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
