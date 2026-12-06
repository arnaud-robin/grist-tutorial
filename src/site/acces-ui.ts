// The access rules simulator screen (prototype P2). It follows Grist's own
// screen: user attributes, default rules, rules per table and per column
// (condition + R/U/C/D permissions), and "Voir en tant que" to preview what
// a fictional user can see and change.
import type { InspectionDoc } from '../grist/inspection';
import { ConfigAcces, UtilisateurFictif, Ressource, Regle, Perm, PERMS, compiler, decider, lignesLisibles } from '../exercices/acces';
import { el } from './dom';

const NOMS_PERMS: Record<Perm, string> = { R: 'Lire', U: 'Modifier', C: 'Créer', D: 'Supprimer' };
const NOMS_ACCES = { owners: 'propriétaire', editors: 'éditeur', viewers: 'lecteur' };

export class AccesUI {
  private vueEnTantQue = '';

  constructor(
    private root: HTMLElement,
    private doc: InspectionDoc,
    private utilisateurs: UtilisateurFictif[],
    private cfg: ConfigAcces,
    private onChange: (c: ConfigAcces) => void,
  ) {
    this.rendre();
  }

  remplacer(c: ConfigAcces) { this.cfg = structuredClone(c); this.rendre(); }

  private changer() {
    this.onChange(structuredClone(this.cfg));
    this.rendreApercu();
  }

  rendre() {
    const r = this.root;
    r.innerHTML = '';
    r.append(
      el('div', { class: 'fr-notice fr-notice--info' }, el('div', { class: 'fr-container' }, el('p', {},
        "Cet écran reproduit celui de Grist (Outils › Règles d'accès). Dans cette version de Grist qui tourne dans votre navigateur, les vraies règles ne peuvent pas être enregistrées : vos règles sont donc vérifiées ici."))),
      this.sectionAttributs(),
      ...this.cfg.ressources.filter((x) => x.table !== '*').map((x) => this.sectionRessource(x)),
      this.ajoutRessource(),
      this.sectionRessource(this.ressourceDefaut()),
      el('section', { class: 'fg-acces-section fg-acces-apercu' }),
    );
    this.rendreApercu();
  }

  private ressourceDefaut(): Ressource {
    let d = this.cfg.ressources.find((x) => x.table === '*');
    if (!d) { d = { table: '*', colonnes: '*', regles: [] }; this.cfg.ressources.push(d); }
    return d;
  }

  private sectionAttributs() {
    const tables = this.doc.tables();
    const s = el('section', { class: 'fg-acces-section' }, el('h3', { class: 'fr-h6' }, 'Attributs utilisateur'),
      el('p', { class: 'fr-text--xs fg-note' }, 'Un attribut retrouve, pour la personne connectée, la ligne d’une table dont une colonne contient son e-mail. Il s’utilise ensuite dans les conditions : user.<nom>.'));
    const tbl = el('table', { class: 'fg-acces-table' }, el('thead', {}, el('tr', {}, ...['Nom', 'Table', 'Colonne comparée à user.Email', ''].map((t) => el('th', { scope: 'col' }, t)))));
    const body = el('tbody');
    this.cfg.attributs.forEach((a, i) => {
      const cols = this.doc.table(a.table)?.colonnes ?? [];
      body.append(el('tr', {},
        el('td', {}, el('input', { class: 'fr-input', 'aria-label': 'Nom de l’attribut', value: a.nom, onchange: (e: Event) => { a.nom = (e.target as HTMLInputElement).value.trim(); this.changer(); } })),
        el('td', {}, el('select', { class: 'fr-select', 'aria-label': 'Table', onchange: (e: Event) => { a.table = (e.target as HTMLSelectElement).value; a.colonne = this.doc.table(a.table)?.colonnes[0]?.id ?? ''; this.changer(); this.rendre(); } },
          ...tables.map((t) => el('option', { value: t.id, selected: t.id === a.table }, t.id)))),
        el('td', {}, el('select', { class: 'fr-select', 'aria-label': 'Colonne', onchange: (e: Event) => { a.colonne = (e.target as HTMLSelectElement).value; this.changer(); } },
          ...cols.map((c) => el('option', { value: c.id, selected: c.id === a.colonne }, c.label || c.id)))),
        el('td', {}, el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-delete-line', title: 'Supprimer', onclick: () => { this.cfg.attributs.splice(i, 1); this.changer(); this.rendre(); } }, 'Supprimer')),
      ));
    });
    tbl.append(body);
    s.append(tbl, el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-add-line fr-btn--icon-left', onclick: () => {
      const t = tables[0];
      this.cfg.attributs.push({ nom: 'Personne', table: t?.id ?? '', colonne: t?.colonnes[0]?.id ?? '' });
      this.changer(); this.rendre();
    } }, 'Ajouter un attribut utilisateur'));
    return s;
  }

  private sectionRessource(res: Ressource) {
    const titre = res.table === '*' ? 'Règles par défaut' : res.colonnes === '*' ? `Table ${res.table} : toutes les colonnes` : `Table ${res.table} : colonnes ${res.colonnes.join(', ')}`;
    const s = el('section', { class: 'fg-acces-section' }, el('h3', { class: 'fr-h6' }, titre));
    const tbl = el('table', { class: 'fg-acces-table' }, el('thead', {}, el('tr', {},
      el('th', { scope: 'col' }, 'Condition'), ...PERMS.map((p) => el('th', { scope: 'col' }, NOMS_PERMS[p])), el('th', { scope: 'col' }, ''))));
    const body = el('tbody');
    res.regles.forEach((g, i) => body.append(this.ligneRegle(res, g, i)));
    tbl.append(body);
    const actions = el('div', { class: 'fg-acces-boutons' },
      el('button', { type: 'button', class: 'fr-btn fr-btn--secondary fr-btn--sm fr-icon-add-line fr-btn--icon-left', onclick: () => { res.regles.push({ condition: '', permissions: {} }); this.changer(); this.rendre(); } }, 'Ajouter une condition'));
    if (res.table !== '*') actions.append(el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary fr-btn--sm', onclick: () => { this.cfg.ressources.splice(this.cfg.ressources.indexOf(res), 1); this.changer(); this.rendre(); } }, 'Supprimer ces règles'));
    s.append(tbl, actions);
    return s;
  }

  private ligneRegle(res: Ressource, g: Regle, i: number) {
    let erreur = '';
    if (g.condition.trim()) { try { compiler(g.condition); } catch (e: any) { erreur = e.message; } }
    const msg = el('span', { class: 'fr-error-text fg-acces-erreur' }, erreur);
    if (!erreur) msg.hidden = true;
    const cond = el('input', {
      class: 'fr-input fg-acces-condition', value: g.condition, placeholder: 'Tout le monde', spellcheck: 'false', 'aria-label': 'Condition (formule)',
      onchange: (e: Event) => {
        g.condition = (e.target as HTMLInputElement).value;
        try { if (g.condition.trim()) compiler(g.condition); msg.hidden = true; } catch (err: any) { msg.textContent = err.message; msg.hidden = false; }
        this.changer();
      },
    });
    const cellule = (p: Perm) => {
      const v = g.permissions[p];
      const b = el('button', {
        type: 'button', class: `fg-perm fg-perm--${v ?? 'aucun'}`, 'aria-label': `${NOMS_PERMS[p]} : ${v === 'autoriser' ? 'autorisé' : v === 'refuser' ? 'refusé' : 'non défini'}`,
        title: 'Cliquez pour changer : non défini, autorisé, refusé',
        onclick: () => {
          const next = v === undefined ? 'autoriser' : v === 'autoriser' ? 'refuser' : undefined;
          if (next) g.permissions[p] = next; else delete g.permissions[p];
          this.changer(); this.rendre();
        },
      }, v === 'autoriser' ? '✓' : v === 'refuser' ? '✕' : '·');
      return el('td', { class: 'fg-perm-cell' }, b);
    };
    return el('tr', {},
      el('td', {}, cond, msg),
      ...PERMS.map(cellule),
      el('td', {},
        el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-arrow-up-line', title: 'Monter', disabled: i === 0, onclick: () => { res.regles.splice(i - 1, 0, ...res.regles.splice(i, 1)); this.changer(); this.rendre(); } }, 'Monter'),
        el('button', { type: 'button', class: 'fr-btn fr-btn--tertiary-no-outline fr-btn--sm fr-icon-delete-line', title: 'Supprimer', onclick: () => { res.regles.splice(i, 1); this.changer(); this.rendre(); } }, 'Supprimer'),
      ),
    );
  }

  private ajoutRessource() {
    const tables = this.doc.tables();
    const selT = el('select', { class: 'fr-select', 'aria-label': 'Table' }, ...tables.map((t) => el('option', { value: t.id }, t.id)));
    const selC = el('select', { class: 'fr-select', multiple: true, size: 4, 'aria-label': 'Colonnes (laisser vide pour toute la table)' });
    const remplir = () => {
      selC.innerHTML = '';
      for (const c of this.doc.table(selT.value)?.colonnes ?? []) selC.append(el('option', { value: c.id }, c.label || c.id));
    };
    selT.addEventListener('change', remplir);
    remplir();
    return el('section', { class: 'fg-acces-section fg-acces-ajout' },
      el('h3', { class: 'fr-h6' }, 'Ajouter des règles'),
      el('div', { class: 'fg-acces-ajout-ligne' },
        el('label', { class: 'fr-label' }, 'Table', selT),
        el('label', { class: 'fr-label' }, 'Colonnes (aucune : toute la table)', selC),
        el('button', { type: 'button', class: 'fr-btn fr-btn--sm', onclick: () => {
          const cols = [...selC.selectedOptions].map((o) => o.value);
          this.cfg.ressources.push({ table: selT.value, colonnes: cols.length ? cols : '*', regles: [{ condition: '', permissions: {} }] });
          this.changer(); this.rendre();
        } }, 'Ajouter')));
  }

  private rendreApercu() {
    const box = this.root.querySelector('.fg-acces-apercu') as HTMLElement | null;
    if (!box) return;
    box.innerHTML = '';
    const sel = el('select', { class: 'fr-select', id: 'fg-voir-en-tant-que', onchange: (e: Event) => { this.vueEnTantQue = (e.target as HTMLSelectElement).value; this.rendreApercu(); } },
      el('option', { value: '' }, '— Choisir une personne —'),
      ...this.utilisateurs.map((u) => el('option', { value: u.email, selected: u.email === this.vueEnTantQue }, `${u.nom} (${u.email}, ${NOMS_ACCES[u.acces]})`)));
    box.append(el('h3', { class: 'fr-h6' }, 'Voir en tant que'), el('label', { class: 'fr-label', for: 'fg-voir-en-tant-que' }, 'Personne fictive'), sel);
    const u = this.utilisateurs.find((x) => x.email === this.vueEnTantQue);
    if (!u) return;
    for (const t of this.doc.tables()) {
      let lisibles;
      try { lisibles = lignesLisibles(this.doc, this.cfg, u, t.id); } catch (e: any) { box.append(el('p', { class: 'fr-error-text' }, e.message)); continue; }
      const cols = t.colonnes.filter((c) => decider(this.doc, this.cfg, u, t.id, 'R', lisibles[0]?.id, c.id).autorise);
      const total = this.doc.lignes(t.id).length;
      const tableau = el('table', { class: 'fg-acces-table fg-apercu-table' },
        el('caption', {}, `${t.id} : ${lisibles.length} ligne(s) visible(s) sur ${total}`),
        el('thead', {}, el('tr', {}, ...cols.map((c) => el('th', { scope: 'col' }, c.label || c.id)))),
        el('tbody', {}, ...lisibles.slice(0, 12).map((r) => el('tr', {}, ...cols.map((c) => {
          const modifiable = decider(this.doc, this.cfg, u, t.id, 'U', r.id, c.id).autorise;
          const v = this.doc.affiche(t.id, r.id, c.id);
          return el('td', { class: modifiable ? '' : 'fg-lecture-seule', title: modifiable ? '' : 'Lecture seule' }, String(Array.isArray(v) ? v.join(', ') : typeof v === 'boolean' ? (v ? '✓' : '') : v ?? ''));
        })))));
      box.append(tableau);
    }
  }
}
