// Tiny DOM helpers: no framework, the pages are mostly static HTML.

export const esc = (s: any) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** html`<p>${x}</p>`: values are escaped, unless wrapped in raw(). */
export class Raw { constructor(public s: string) {} }
export const raw = (s: string) => new Raw(s);
export function html(strings: TemplateStringsArray, ...vals: any[]): Raw {
  let out = strings[0];
  vals.forEach((v, i) => {
    const one = (x: any): string => (x instanceof Raw ? x.s : Array.isArray(x) ? x.map(one).join('') : x === false || x == null ? '' : esc(x));
    out += one(v) + strings[i + 1];
  });
  return new Raw(out);
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, any> = {}, ...children: (Node | string | Raw | null | false | undefined)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v instanceof Raw ? v.s : v;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) {
    if (c == null || c === false) continue;
    if (c instanceof Raw) e.insertAdjacentHTML('beforeend', c.s);
    else e.append(c);
  }
  return e;
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T | null;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];

export function annoncer(message: string) {
  const r = document.getElementById('fg-annonce');
  if (r) { r.textContent = ''; setTimeout(() => { r.textContent = message; }, 50); }
}

export const duree = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

export function telecharger(nom: string, contenu: Blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(contenu);
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

export const dateFr = (d: string | Date) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
