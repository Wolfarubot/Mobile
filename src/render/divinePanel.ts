/**
 * The Divine abilities panel: a long press on the battlefield darkens it and lays every Divine ability your Hunters
 * hold over it. Tap one's icon to use it (once it's ready); tap the circling arrows in its corner to switch it between
 * going off by itself (✓) and waiting for you (✗). Tap anywhere else, or ✕, to close.
 */
import { txt } from '../core/textRegistry';
import '../ui/texts';
import { buzz } from '../ui/haptics';
import { DIVINES, gearDef, hunterDef, unboundBase, type DivineDef, type GearDef, type GearTypeKey } from '../core/balance';
import { GEAR_SPRITES } from '../core/gearSprites';
import { fmtTime } from '../core/format';
import type { Field } from '../core/field';
import type { Game, Shooter } from '../core/game';
import { gearIconUrl } from './sprites';
import { devAccess } from '../core/devFlags';

/** The circling arrows of the auto switch (status3/030 with its red made gray). */
const AUTO_ICON = 'custom/014';
/** The check (it goes off by itself) and the X (it waits for you) over it: a UI pack's marks, coloured green and red. */
const ON_MARK = 'custom/015';
const OFF_MARK = 'custom/016';

/** With the Dev settings open (dev builds, or the Dev name): a button for every Divine ability, by its kind of gear. */
const DEV_LIST = `<div class="dv-dev"><b>Dev: every Divine animation</b><small>Tap one to play it from a stand-in piece (no cooldown).</small><div class="dv-dev-grid">${(Object.entries(DIVINES) as Array<[GearTypeKey, DivineDef]>)
  .map(([type, dv]) => `<button type="button" data-dv-type="${type}" style="--dc:${dv.color}"><span>${dv.icon} ${dv.name}</span><small>${type}</small></button>`)
  .join('')}</div></div>`;

interface Card {
  uid: number;
  el: HTMLElement;
  fill: HTMLElement;
  state: HTMLElement;
  auto: HTMLElement;
}

export class DivinePanel {
  readonly el: HTMLDivElement;
  private cards: Card[] = [];
  private shown: string | null = null;
  private note: HTMLElement;

  constructor(
    parent: HTMLElement,
    private game: Game,
    private field: Field,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'dv-panel hidden';
    this.el.innerHTML = `<div class="dv-box"><div class="dv-head"><b>${txt('divinePanel.constructor.divineAbilities')}</b><button type="button" class="dv-close" aria-label="${txt('divinePanel.constructor.close')}">✕</button></div><div class="dv-grid"></div><p class="dv-note"></p>${DEV_LIST}</div>`;
    parent.appendChild(this.el);
    this.note = this.el.querySelector('.dv-note')!;
    // Dev: every Divine ability's animation, played from a stand-in piece of its kind.
    this.el.querySelectorAll<HTMLElement>('[data-dv-type]').forEach((b) =>
      b.addEventListener('click', () => {
        if (this.field.previewDivine(b.dataset.dvType as GearTypeKey)) this.close();
      }),
    );
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el || (e.target as HTMLElement).closest('.dv-close')) this.close();
    });
  }

  get open(): boolean {
    return !this.el.classList.contains('hidden');
  }

  /** Every Divine ability on the field: the Hunters' worn pieces, yours first. */
  private abilities(): Array<{ who: Shooter; uid: number; def: GearDef; dv: DivineDef }> {
    const who: Shooter[] = [this.field.lead, ...this.field.helpers.map((h) => h.id)];
    return who.flatMap((w) => this.game.divinesOf(w).map((d) => ({ who: w, ...d })));
  }

  /** Opens it (only once Divine Modifications are owned; always with the Dev settings open, for the animation list). */
  show(): boolean {
    const dev = devAccess(this.game.state.settings.name);
    if (!this.game.hasRegFlag('divine1') && !dev) return false;
    this.el.querySelector('.dv-dev')!.classList.toggle('hidden', !dev);
    this.shown = null;
    this.el.classList.remove('hidden');
    this.update();
    return true;
  }

  close(): void {
    this.el.classList.add('hidden');
  }

  /** Rebuilt when the abilities change, refreshed every frame while open. */
  update(): void {
    if (!this.open) return;
    const list = this.abilities();
    const key = list.map((a) => a.uid).join(',');
    if (key !== this.shown) {
      this.shown = key;
      const grid = this.el.querySelector('.dv-grid')!;
      grid.innerHTML = '';
      this.cards = list.map((a) => {
        const el = document.createElement('div');
        el.className = 'dv-card';
        el.style.setProperty('--dc', a.dv.color);
        const url = gearIconUrl(GEAR_SPRITES[a.def.id as keyof typeof GEAR_SPRITES] ?? GEAR_SPRITES[unboundBase(a.def.id) as keyof typeof GEAR_SPRITES]);
        const owner = a.who === 'main' ? txt('divinePanel.update.you') : hunterDef(a.who).name;
        el.innerHTML = `<button type="button" class="dv-icon" aria-label="${txt('divinePanel.update.use', { name: a.dv.name })}">${url ? `<img src="${url}" alt="">` : `<span>${a.dv.icon}</span>`}<i class="dv-fill"></i></button>
          <button type="button" class="dv-auto" aria-label="${txt('divinePanel.update.goesOffByItself')}"><img src="${gearIconUrl(AUTO_ICON)}" alt=""><img class="dv-mark" alt=""></button>
          <span class="dv-name">${a.dv.icon} ${a.dv.name}</span><small class="dv-owner">${owner} · ${gearDef(a.def.id).name}</small><small class="dv-state"></small>`;
        const card: Card = { uid: a.uid, el, fill: el.querySelector('.dv-fill')!, state: el.querySelector('.dv-state')!, auto: el.querySelector('.dv-auto')! };
        el.querySelector('.dv-icon')!.addEventListener('click', () => this.use(a.uid));
        card.auto.addEventListener('click', () => {
          this.game.toggleDivineHold(a.uid);
          buzz();
          this.update();
        });
        grid.appendChild(el);
        return card;
      });
      if (list.length) this.note.innerHTML = `${txt('divinePanel.update.tapAnAbilityWhen')} <img class="dv-note-ic" src="${gearIconUrl(AUTO_ICON)}" alt="${txt('divinePanel.update.autoUse')}"> ${txt('divinePanel.update.toHaveAbilitiesGo')}`;
      else this.note.textContent = txt('divinePanel.update.noDivineAbilitiesYet');
    }
    for (const c of this.cards) {
      const cd = this.game.divineCd(c.uid);
      const auto = !this.game.divineHeld(c.uid);
      c.el.classList.toggle('ready', cd <= 0);
      c.fill.style.height = `${Math.min(100, (cd / this.game.divineCooldown(c.uid)) * 100)}%`;
      c.state.textContent = cd > 0 ? `${txt('divinePanel.update.readyIn', { v: fmtTime(cd) })}` : auto ? txt('divinePanel.update.readyGoesOffBy') : txt('divinePanel.update.readyTapToUse');
      c.auto.classList.toggle('on', auto);
      const mark = c.auto.querySelector<HTMLImageElement>('.dv-mark')!;
      const src = gearIconUrl(auto ? ON_MARK : OFF_MARK)!;
      if (!mark.src.endsWith(src)) mark.src = src;
      c.auto.setAttribute('aria-label', auto ? 'Goes off by itself (tap to wait for you)' : 'Waits for you (tap to let it go off by itself)');
    }
  }

  /** Its icon tapped: off it goes if it's ready (the panel closes so it can be watched). */
  private use(uid: number): void {
    if (this.game.divineCd(uid) > 0) {
      const c = this.cards.find((x) => x.uid === uid);
      c?.el.classList.remove('nope');
      void c?.el.offsetWidth;
      c?.el.classList.add('nope');
      return;
    }
    this.field.fireDivine(uid);
    buzz();
    this.close();
  }
}
