import type { MinigameId } from '../../core/balance';
import { cardHop, CH_INTRO } from './cardHop';
import { forgeStrike, FS_INTRO } from './forgeStrike';
import { golemWorks, GW_INTRO } from './golemWorks';
import { graveRobbing, GR_DECOR, GR_INTRO } from './graveRobbing';
import { huntingPractice, HP_DECOR, HP_INTRO, HP_LIVES } from './huntingPractice';
import { normStampede, NS_INTRO } from './normStampede';
import { pixieSerenade, PS_DECOR, PS_INTRO } from './pixieSerenade';
import { puppetShow, PU_INTRO } from './puppetShow';
import { ricochet, RC_INTRO } from './ricochet';
import { runeMatch, RM_INTRO } from './runeMatch';
import type { DecorOpts } from '../../render/backgrounds';
import type { LandscapeLayout, MinigameApi, MinigameGame } from './shell';
import { sceneOf } from './scene';
import { spiritSlide, SS_INTRO } from './spiritSlide';

import { editableData, fromHtml, registerText, txp } from '../../core/textRegistry';

export { runMinigame } from './shell';
import { cardTable, readingTable, starfield, theatre, type Backdrop } from './backdrops';
import { snowField } from './iceLand';

/** Every minigame: its title on the intro card, the intro text, lives, how it lays out in landscape, and the game itself. */
export const MINIGAMES: Record<MinigameId, { title: string; intro: string; lives: number; decor?: DecorOpts; room?: string; backdrop?: Backdrop; landscape: LandscapeLayout; create: (api: MinigameApi) => MinigameGame }> = {
  huntingPractice: { title: '🏹 Hunting Practice', intro: HP_INTRO, lives: HP_LIVES, decor: HP_DECOR, landscape: 'wide', create: huntingPractice },
  pixieSerenade: { title: '🪕 Pixie Serenade', intro: PS_INTRO, lives: 3, decor: PS_DECOR, landscape: 'center', create: pixieSerenade },
  graveRobbing: { title: '🦹 Grave Robbing', intro: GR_INTRO, lives: 3, decor: GR_DECOR, landscape: 'split', create: graveRobbing },
  puppetShow: { title: '🎎 Puppet Show', intro: PU_INTRO, lives: 3, backdrop: theatre, landscape: 'split', create: puppetShow },
  // (Wilhelm's Ricochet, Lilith's Spirit Slide and Reginald's Golem Works took the places of the Shooting Gallery,
  // Icebreaker and Workbench Sort, itself once Clockwork Tower. They keep those ids: buffs, feats and saves go by them.)
  shootingGallery: { title: '🎯 Ricochet', intro: RC_INTRO, lives: 0, backdrop: sceneOf('cave/scene', '#0c0a0f'), landscape: 'center', create: ricochet },
  forgeStrike: { title: '⚒️ Forge Strike', intro: FS_INTRO, lives: 0, room: 'smithy', landscape: 'wide', create: forgeStrike },
  runeMatch: { title: '✨ Rune Match', intro: RM_INTRO, lives: 0, backdrop: readingTable, landscape: 'wide', create: runeMatch },
  icebreaker: { title: '👻 Spirit Slide', intro: SS_INTRO, lives: 3, backdrop: snowField, landscape: 'center', create: spiritSlide },
  clockworkTower: { title: '⚙️ Golem Works', intro: GW_INTRO, lives: 0, backdrop: sceneOf('smithy/scene', '#27262f'), landscape: 'center', create: golemWorks },
  highOrLow: { title: '🃏 Card Hop', intro: CH_INTRO, lives: 3, backdrop: cardTable, landscape: 'center', create: cardHop },
  // (Norm's Stampede took Meteor Bounce's place, and keeps its id: its Prestige feats, buffs and saves go by it.)
  meteorBounce: { title: "☄️ Norm's Stampede", intro: NS_INTRO, lives: 0, backdrop: starfield, landscape: 'center', create: normStampede },
};

// The Text editor can change each game's title and intro (its intro in the editor's markup, shown as paragraphs).
editableData('Events', 'minigame', Object.entries(MINIGAMES).map(([id, m]) => [id, m, `Minigame · ${m.title}`]), { title: 'Title' });
for (const [id, m] of Object.entries(MINIGAMES)) {
  registerText({ key: `minigame.${id}.intro`, group: 'Events', section: `Minigame · ${m.title}`, label: 'Intro card', base: fromHtml(m.intro), note: 'The card shown before Start.' });
  m.intro = txp(`minigame.${id}.intro`);
}
