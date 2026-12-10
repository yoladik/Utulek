// Střihový plán dílu (vizual3d/plan/*.json), pokud je stránka otevřená s ?plan=...&zaber=N
export const PLAN = window.__plan || null;
export const ZABER = PLAN ? PLAN.zabery[+(new URLSearchParams(location.search).get('zaber') || 0)] : null;
// kdo právě mluví (honza / starosta / null)
export function mluvi(t) {
  if (!PLAN) return null;
  const o = PLAN.osa.find(o => o.typ === 'replika' && t >= o.od && t < o.do);
  return o ? o.kdo : null;
}
// čas prvního slova začínajícího na `zacatek` (pro načasování gest)
export function casSlova(zacatek, po = -1) {
  if (!PLAN) return null;
  const s = PLAN.slova.find(s => s.t0 >= po && s.text.toLowerCase().replace(/[.,:!?…]/g, '').startsWith(zacatek));
  return s ? s.t0 : null;
}
// lokální čas v záběru (0 = začátek záběru) a délka záběru
export const lok = t => (ZABER ? t - ZABER.od : t);
export const delkaZaberu = () => (ZABER ? ZABER.do - ZABER.od : 10);
export const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
