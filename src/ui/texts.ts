import { registerText } from '../core/textRegistry';

/**
 * The game's written text that no other editor covers: popups, toasts, tutorials, tooltips, menus and labels. Each
 * section is one page in the Text editor; each field one line in it (key `<section id>.<field>`). The game reads
 * them with tx / txp / txt (core/textRegistry.ts), filling in the {placeholders} listed with each section.
 *
 * Markup: **bold**; a blank line starts a new paragraph (in Text fields).
 */

interface SectionOpts {
  vars?: Record<string, string>;
  note?: string;
  /** Labels for fields not covered by LABELS ("Button" otherwise). */
  labels?: Record<string, string>;
  /** The label for every field not in `labels` (instead of LABELS and "Button"). */
  label?: string;
}

const LABELS: Record<string, string> = { title: 'Title', body: 'Text', text: 'Text' };

function section(group: string, id: string, name: string, fields: Record<string, string>, opts: SectionOpts = {}): void {
  for (const [field, base] of Object.entries(fields)) {
    registerText({
      key: `${id}.${field}`,
      group,
      section: name,
      label: opts.labels?.[field] ?? opts.label ?? LABELS[field] ?? `Button: ${field}`,
      base,
      vars: opts.vars,
      note: opts.note,
    });
  }
}

// ---- Popups: tips shown once, and the popups you open ----

const P = 'Popups';
section(
  P,
  'popup.welcome',
  'Welcome',
  {
    title: 'Welcome!',
    body: 'This is **Pocket Hunter**, an idle swarm slaying game!\n\nStart your journey by tapping on the monsters while your Hunter attacks.\n\nYou can change the name of your Hunter in {settings} **Settings**, from the menu at the top right.',
    name: 'Name my Hunter',
    go: "Let's hunt!",
  },
  { note: 'Shown once, the very first time the game opens.', vars: { settings: 'the Settings icon' } },
);
section(
  P,
  'popup.train',
  'Time to train',
  {
    title: "Time to train!",
    body: "You have enough gold to **Train** your Hunter! Tap **Train** in the **Hunters** tab to grow stronger.\n\nTap your Hunter's card to see their skills and equipment.",
    later: "Dismiss",
    go: 'Go to Hunters',
  },
  { note: 'Shown once, the first time you can afford to train your Hunter.' },
);
section(
  P,
  'popup.wolf',
  'A new monster',
  {
    title: "A new monster!",
    body: "The wolf is now ready to be unlocked! Open the **Bestiary** to see the wolf.\n\nIf you want to see more of the menu, you can **swipe up** on the tab bar or **long press** to expand it. To close the expanded menu, you can **swipe down**, **long press** again, or press the **red arrow** button to drop it down.",
    later: "Dismiss",
    go: 'Go to Bestiary',
  },
  { note: 'Shown once, when you can first afford to unlock the wolf.' },
);
section(
  P,
  'popup.craft',
  'Ready to craft',
  {
    title: "Time to craft!",
    ready: "You've gathered enough materials to craft your first item: the **{item}**.",
    waiting: "Head to the **Inventory** tab and go to **Crafting** to see what's available. New crafting recipes become available as you acquire new materials from slaying monsters. You can see all the materials you have in the **Materials** tab.",
    body: "When you craft an item, you can find it in your **Equipment** inside the **Inventory** tab. You can equip it to a Hunter from there, or by going into a Hunter's Equipment.",
    later: "Dismiss",
    go: 'Go to Crafting',
  },
  {
    note: 'Shown once, when you first have the materials to craft something. The first line is "When ready" if there is something to craft (always, when it pops up by itself), "Replay" from Tutorials otherwise.',
    vars: { item: 'the first thing you can craft' },
    labels: { ready: 'First line: when ready', waiting: 'First line: replay' },
  },
);
section(
  P,
  'popup.empower',
  'Empower unlocked',
  {
    title: "Empower unlocked!",
    body: "You've slain {kills} slimes, and they're growing stronger. Use the **Bestiary** to unlock new monsters, and **Empower** them to raise their drops, spawn rates, and health. \n\nWith every level, monsters will earn an **Evolution Point**. Tap a monster card to open their **Evolution Tree**.",
    later: "Dismiss",
    go: 'Go to Bestiary',
  },
  { note: 'Shown once, when the 100th slime falls.', vars: { kills: 'slimes needed (100)' } },
);
section(
  P,
  'popup.events',
  'Events unlocked',
  {
    title: "Events unlocked!",
    ready: '**{event}** is ready in the {area}.',
    body: "The **Events** tab shows the events for all areas you have access to. Events require 🗲 **Energy** to start. You hold up to {cap} ({capNoAds} with ads removed). You regain one energy every {regen}, even while you're away. If you're out of energy, you can watch an ad to refill your energy meter. Excess energy will **Overcharge** your bar, so none is wasted.",
    later: "Dismiss",
    go: 'Go to Events',
  },
  {
    note: 'Shown once, when the first event unlocks.',
    vars: { event: 'the event that is ready', area: 'the Wandering Woods', cap: 'energy held (5)', capNoAds: 'with ads removed (20)', regen: 'time per energy (20 minutes)', ad: 'energy per ad (5)', ads: 'ads a day (3)' },
    labels: { ready: 'First line' },
  },
);
section(
  P,
  'popup.minigames',
  'Minigames unlocked',
  {
    title: "Minigames unlocked!",
    body: '**{game}** is open in the Events tab. Each play costs 🗲 **{cost} energy**.\n\nEvery day you gain the **Well Rested** buff: the first minigame you play that day costs 🗲 **0 energy**.\n\nMinigames pay **gold** and grant a **timed buff**. Score up to **3 stars** for bigger rewards.',
    later: "Dismiss",
    go: 'Play now',
  },
  { note: 'Shown once, when the first minigame (Hunting Practice) opens. Play now opens its details page.', vars: { game: "Galladair's Hunting Practice", cost: 'energy a play (3)' } },
);
section(
  P,
  'popup.quests',
  'Daily quests',
  {
    title: 'Daily Quests',
    body: 'Welcome to the **{area}**! Your **Quest Log** is now open: tap the 📜 scroll at the top of the screen.\n\nFinish **Daily** and **Weekly Quests** to earn **Exalted Gems**, and spend them in the **Shop** on upgrades that last forever.',
    later: 'Dismiss',
    go: 'Open quests',
  },
  { note: 'Shown once, when you first arrive in the Restless Graveyard (the quest log opens then).', vars: { area: 'Restless Graveyard', daily: '3', gemsDaily: '5', weekly: '3', gemsWeekly: '20', checkin: '5' } },
);
section(
  P,
  'popup.feedback',
  'Introducing Feedback',
  {
    title: 'Introducing Feedback',
    body: "Submitting feedback is now available in {settings} **Settings**! Open the menu at the top right and tap **Settings**.\n\nChoose what kind of feedback you'd like to submit and write a brief message.\n\nPlease don't hesitate to send in any **problems**, **quality of life** changes, or **features** you'd like to see!",
    later: 'Dismiss',
    go: 'Open Settings',
  },
  { note: 'Shown once to every player (a new one once past the first training tip): Submit Feedback is in Settings.', vars: { settings: 'the Settings icon' } },
);
section(
  P,
  'popup.eventsLocked',
  'Events locked',
  { title: 'Events locked', body: 'Slay {count} {noun} in the {area} to unlock the **Events** tab, starting with the **{event}**.\n\n**{progress}**', ok: 'OK' },
  { note: 'Tapping the greyed-out Events tab.', vars: { count: 'kills needed', noun: '"slimes"', area: 'the Wandering Woods', event: 'the Slime Swarm', progress: 'e.g. 420 / 1,000' } },
);
section(
  P,
  'popup.areasLocked',
  'Areas locked',
  {
    title: 'Areas locked',
    body: 'Defeat the **{woods} Guardian** to unlock the {grove} and the **Areas** tab.\n\nThe **Guardian Challenge** becomes available in the **Events** tab once you\'ve slain {kills} monsters in the {woods} and survived its **Slime Swarm**.',
    ok: 'OK',
  },
  { note: 'Tapping the greyed-out Areas tab.', vars: { woods: 'the Wandering Woods', grove: 'the Fey Grove', kills: 'kills needed' } },
);
section(
  P,
  'popup.slayer',
  'You are the Slayer',
  {
    title: 'You are the Slayer!',
    body: "{name} {is} now **the Slayer**! The Slayer's **Skill Tree** is now open, and training can continue up to **Lv {max}**.",
    ok: 'Onward',
    is: 'is',
    are: 'are',
  },
  { note: 'When your Hunter takes the Ascend node. "is" follows a named Hunter ("Ana is now…"), "are" follows the unnamed "You" ("You are now…").', vars: { name: "your Hunter's name", is: 'the "is" or "are" word below', max: 'new level cap' } },
);
section(
  P,
  'popup.ascended',
  'Hunter ascended',
  {
    title: '{name} ascended!',
    body: '{name} is now **the {title}**! A new **Skill Tree** is now open, and training can continue up to **Lv {max}**.',
    ok: 'Onward',
  },
  { note: 'When a Guild Hunter takes the Ascend node.', vars: { name: 'the Hunter', title: 'their ascended title', max: 'new level cap' } },
);
section(
  P,
  'popup.timeEaterPersists',
  'Time Eater persists',
  {
    title: 'The Time Eater persists',
    first: "Torn in half, the Time Eater stopped time itself, shattered every shield and struck your Hunters down. Then it burned red and scattered into the dark of the **{rift}**.\n\nIt cannot be killed. Not like this. But it left its **{shards}** behind: craft the **{item}** from them in **Crafting**.",
    again: "Torn in half once more, the Time Eater stops time, strikes your Hunters down and scatters into the Rift, as it always does.\n\nIt has eaten **{n}** of your timelines now, and every one has made it stronger. Nothing bound to time can kill it. Only once the **Unbound Void Rift** is yours can it be slain for good.",
    ok: 'Dismiss',
    craft: 'To Crafting',
    regress: 'See Regression',
  },
  { note: 'When the Time Eater is brought to half its health and fades away. "first" before Regression is open, "again" after.', vars: { rift: 'the Void Rift', shards: "the Time Eater's material", item: 'the Time Release', n: 'Regressions so far' } },
);
section(
  P,
  'popup.timeEaterSlain',
  'Time Eater slain',
  {
    title: 'The Time Eater is slain',
    body: 'Unbound from time, your Hunters strike and the wounds stay open. There is no moment left for it to swallow.\n\nThe Time Eater falls, and it does not rise.',
    ok: 'At last',
  },
  { note: 'When the Time Eater is slain for good (with the Unbound Void Rift).' },
);
section(
  P,
  'popup.regressionUnlocked',
  'Regression unlocked',
  {
    title: 'Regression unlocked',
    body: "Released from time, your Hunters can go back to the very beginning, keeping every level, skill and memory, and earn **Memory Shards** for everything this run has built. Spend them on the **Regression Tree** to come back stronger and face the Time Eater again.\n\n**Regression** can be accessed through the **menu**.",
    ok: 'Dismiss',
    regress: 'See Regression',
  },
  { note: 'When the Time Release is crafted (it opens Regression).' },
);
section(
  P,
  'popup.noEnergy',
  'Not enough energy',
  {
    title: 'Not enough Energy',
    need: '**{event}** needs **{cost} Energy**, and you have **{have}**.',
    wait: 'You regain one Energy every {regen}. You will have enough in **{wait}**.',
    adsUsed: "You've watched all {ads} of today's Energy ads.",
    ad: 'Watch an ad to restore **{ad} Energy** ({left} of {ads} left today). Energy past {max} will **Overcharge** your bar, so none is wasted.',
    watch: '📺 Watch ad',
    notNow: 'Not now',
    ok: 'OK',
  },
  {
    note: 'Tapping Start or Play without enough energy. With ads left: first line, then the ad line. Without: first line, the wait line, then the ads-used line.',
    vars: { event: 'the event', cost: 'its cost', have: 'energy you have', regen: 'time per energy', wait: 'time until enough', ads: 'ads a day', ad: 'energy per ad', left: 'ads left today', max: 'your energy cap' },
    labels: { need: 'First line', wait: 'Wait line', adsUsed: 'Ads used up', ad: 'Ad offer' },
  },
);
section(
  P,
  'popup.noAd',
  'No ad to watch',
  {
    title: 'No ads right now',
    body: 'Unable to watch ads right now. Check your connection, or try again in a little while.',
    ok: 'OK',
  },
  { note: "Tapping a Watch Ad button when no ad could be loaded (offline, or none to fill the spot)." },
);
section(
  P,
  'popup.buff',
  'Minigame buff',
  {
    from: 'From **{event}** ({hunter}).',
    timed: "Each play adds {per} for a par score ({par} points), from {low} to {high} depending on your score, up to {cap}. It keeps working while you're away, and runs down as it does.",
    blessing: 'A score of {score} or more adds {n} charges, up to {cap}. Each {what} you roll uses one charge. While you hold charges, your best tier is the one used.',
    charges: 'Each play adds {n} charge{s} ({great} for a great score), up to {cap}. Starting a **Guardian Challenge** uses one charge.',
    left: 'Time left',
    chargesLeft: 'Charges',
    close: 'Close',
  },
  {
    note: "Tapping a minigame buff's bar on the Events tab: its name, what it does, what's left, then where it's from and one of the three ways it fills.",
    vars: { event: 'the minigame', hunter: 'e.g. Galladair the Ranger', per: 'time a par score adds', par: 'par score', low: 'least a play adds', high: 'most a play adds', cap: 'most it holds', score: 'score needed', n: 'charges a play adds', what: 'Refine or Enchant', great: 'charges for a great score' },
    labels: { from: 'Where from', timed: 'Timed buffs', blessing: 'Blessing charges', charges: 'Giant Slayer charges', left: 'Label: time left', chargesLeft: 'Label: charges' },
  },
);
section(
  P,
  'popup.salvage',
  'Salvage a piece',
  {
    title: 'Salvage {item}?',
    body: "You'll get back half of its materials:",
    bodyMods: "You'll get back half of its materials, and half of what its modifiers cost:",
    cancel: 'Cancel',
    ok: 'Salvage',
    setting: 'Confirm salvage',
    settingBody: 'Salvaging a piece above **2★** or with any **modifiers** asks first. **Ask first** shows a pop-up to confirm, and **Just salvage** skips it. Other pieces are always salvaged straight away.',
    done: '♻️ Salvaged {item}',
  },
  {
    note: 'Salvaging one piece of gear above 2★ or with modifiers (the second text if it has modifiers). "done" is the message after salvaging one.',
    vars: { item: 'the gear' },
    labels: { bodyMods: 'Text (with modifiers)', setting: 'Setting name', settingBody: 'Setting description', done: 'Message: salvaged' },
  },
);
section(
  P,
  'popup.salvageFirst',
  'Salvage explained',
  {
    title: 'Salvage',
    body: 'Salvaging breaks a piece down for good and gives back **half of its materials**. Worn pieces need to be unequipped first.\n\nPieces above **2★** or with modifiers ask first (you can turn this off in **Settings**).',
    cancel: 'Keep it',
    ok: 'Salvage',
  },
  { note: 'The first time a piece\'s Salvage button is pressed (then it salvages if you choose to).' },
);
section(
  P,
  'popup.salvageAll',
  'Salvage by rarity',
  { title: 'Salvage {n} piece{s}?', body: 'Every unequipped {rarities} piece will be salvaged, giving back half of its materials. Equipped gear is kept.', cancel: 'Cancel', ok: 'Salvage' },
  { note: 'Auto Salvage → Salvage now.', vars: { n: 'pieces', rarities: 'e.g. Common, Uncommon' } },
);
section(
  P,
  'popup.maxTrain',
  'Train to max',
  {
    title: 'Train to max?',
    train: 'Train **{name}** {count} times for 🪙 **{cost}**? This is the most you can afford right now.',
    empower: 'Empower the **{name}** {count} times for 🪙 **{cost}**? This is the most you can afford right now.',
    hint: 'Holding down the **Train** or **Empower** button on a card always trains as much as you can afford.',
    never: 'Do not show again',
    ok: 'OK',
    setting: 'Hold to train to max',
    settingBody: 'Holding down the **Train** or **Empower** button on a card trains as much as you can afford. **Ask first** shows a pop-up to confirm, and **Just train** skips it.',
  },
  {
    note: 'Holding down Train on a Hunter card, or Empower on a Bestiary card. OK trains to the max and asks again next time; Do not show again trains to the max and stops asking.',
    vars: { name: 'the Hunter or monster', count: 'how many times', cost: 'the total cost' },
    labels: { train: 'Text: Hunter', empower: 'Text: monster', hint: 'Text: second line', setting: 'Setting name', settingBody: 'Setting description' },
  },
);
section(
  P,
  'popup.autoSkills',
  'Spend skill points',
  {
    hunterTitle: 'Spend skill points?',
    hunter: "Spend **{name}'s** {points} skill point{s} evenly across their tree?",
    hunterHint: 'Holding down a **Hunter card** always spends their skill points this way.',
    monsterTitle: 'Spend evolution points?',
    monster: "Spend the **{name}'s** {points} evolution point{s} evenly across its tree?",
    monsterHint: 'Holding down a **monster card** in the Bestiary always spends its evolution points this way.',
    never: 'Do not show again',
    ok: 'OK',
    hunterSetting: 'Hold a Hunter card to spend skill points',
    hunterSettingBody: "Holding a Hunter's card spends their skill points evenly. **Ask first** shows a pop-up to confirm, and **Just spend** skips it.",
    monsterSetting: 'Hold a monster card to spend evolution points',
    monsterSettingBody: "Holding a monster's card in the Bestiary spends its evolution points evenly. **Ask first** shows a pop-up to confirm, and **Just spend** skips it.",
  },
  {
    note: "Holding down a Hunter's card (skill points) or a monster's card in the Bestiary (evolution points). Each has its own Do not show again.",
    vars: { name: 'the Hunter or monster', points: 'how many points', s: "'s' when more than one" },
    labels: { hunter: 'Text: Hunter', monster: 'Text: monster', hunterHint: 'Text: Hunter second line', monsterHint: 'Text: monster second line' },
  },
);
section(
  P,
  'popup.quickTrain',
  'Tip: quick training and spending points',
  {
    title: 'Tip: Quick Train & Empower',
    body: "**Hold** **Train** on a Hunter's card, or **Empower** on a monster's card, to spend all the gold you can on them.\n\nWhen a card says **points available**, **hold** it to spend them evenly across the tree.",
    ok: 'Got it',
  },
  { note: 'Shown once, when a Hunter or a monster first reaches Lv 5 (behind the envelope if that happened while you were away).' },
);
section(
  P,
  'popup.salvageTip',
  'Tip: salvaging',
  {
    title: "That's a lot of items!",
    body: 'Want to clear some out? Tap **Salvage** beside Filter in **Inventory → Equipment**. Hold the button to go straight to picking pieces.\n\n**Mass Salvage** lets you pick pieces by hand, and **Auto Salvage** clears out the rarities you choose as they drop.\n\n**Careful:** picking a stack salvages **every** piece in it.',
    later: 'Got it',
    go: 'Show me',
  },
  { note: 'Shown once, when the inventory reaches {count} pieces (once Salvage is open, from the Restless Graveyard on; behind the envelope if that happened while you were away).', vars: { count: 'pieces' } },
);
section(
  P,
  'popup.unbound',
  'Tip: Unbound areas',
  {
    title: 'Unbound Areas Unlocked',
    body: "You have now entered the **Unbound Woods**. Unbound areas pay **exponentially more** than normal areas.\n\nSpend your time in this space, unlocked from time itself, to gain strength. If you ever feel your gains in strength slowing down, don't be afraid to **regress**.\n\nUnbound items do **not** go away when you regress.",
    ok: 'OK',
  },
  { note: 'Shown once, over the battlefield, after the short animation of arriving in the Unbound Woods for the first time. Use the names your language gives Unbound areas and Regression.' },
);
section(
  P,
  'popup.leaveUnbound',
  'Leaving Unbound areas',
  {
    title: 'Leaving Unbound Areas',
    body: 'You are about to leave an Unbound area to go to a normal area. Unbound areas pay **exponentially more** than normal areas.\n\nNormal areas are still useful for quests and Item Prestige mastery.',
    never: 'Do not show again',
    ok: 'OK',
    setting: 'Leaving Unbound areas',
    settingBody: 'Travelling from an Unbound area to a normal one shows a reminder that Unbound areas pay far more. **Ask first** shows it, and **Just travel** skips it.',
    justTravel: 'Just travel',
  },
  { note: 'Travelling from an Unbound area to a normal one. OK travels and warns again next time; Do not show again travels and stops warning.' },
);
section(
  P,
  'popup.holdCardTip',
  'Tip: hold a card to spend points',
  {
    title: 'Tip: hold a card',
    body: 'Holding works on cards too! When a card says **points available**, **hold** it to spend the points evenly across the tree.',
    ok: 'Got it',
  },
  { note: "Shown once, after you've held a Train button to train to the max five times." },
);
section(
  P,
  'popup.mailbox',
  'While you were away',
  {
    title: 'While you were away…',
    body: 'These came up while you were gone. Tap one to read it.',
    close: 'Close',
    button: 'While you were away',
  },
  { note: "The envelope on the battlefield: one-time tips that came due while you were away, listed by their titles. Read one, then go where it points, or come back here with its other button." },
);
section(P, 'popup.quit', 'Quit', { title: 'Quit', body: "Close the game? Your progress is saved, and your Hunters keep hunting while you're away.", no: 'No', yes: 'Yes' }, { note: 'Menu → Quit.' });
section(
  P,
  'popup.reset',
  'Reset everything',
  { title: 'Reset everything?', body: 'This deletes your save, including your areas, Hunters, items, and materials. This cannot be undone.', cancel: 'Cancel', ok: 'Delete' },
  { note: 'Settings → Reset all progress.' },
);
section(
  P,
  'popup.noGems',
  'Not enough gems',
  { title: 'Not enough Exalted Gems', body: '**{item}** costs {gem} **{cost}**, and you have **{have}**.\n\nEarn more from Daily and Weekly Quests in the **Quest Log**, or get some here.', go: 'Get gems', notNow: 'Not now' },
  { note: "Tapping a shop upgrade you can't afford.", vars: { gem: 'the gem icon', item: 'the upgrade', cost: 'its price', have: 'gems you have' } },
);
section(
  P,
  'popup.buyPremium',
  'Buy an upgrade',
  {
    owned: 'With what you own: {total} (now {now}).',
    body: "Costs {gem} **{cost}** (you have {have}). It's permanent, and it multiplies on top of everything else.",
    buy: 'Buy',
    notNow: 'Not now',
  },
  { note: "Tapping one of today's upgrades in the Shop: its name, rarity and effect, the owned line if you have some of its kind, then the cost line.", vars: { total: 'your total with it', now: 'your total now', gem: 'the gem icon', cost: 'its price', have: 'gems you have' }, labels: { owned: 'Owned line', body: 'Cost line' } },
);
section(
  P,
  'popup.buyBoost',
  'Buy a boost',
  {
    body: '**{what}** for **{time}**.\n\nCosts {gem} **{cost}** (you have {have}). It multiplies on top of everything else, and keeps running while you are away.',
    more: '**{what}**: {time} more, for {left} in all.\n\nCosts {gem} **{cost}** (you have {have}).',
    buy: 'Buy',
    notNow: 'Not now',
    bought: '{name} running: {what} for {time}',
  },
  { note: 'Tapping a boost tier in the Shop. "more" is when the same tier is already running.', vars: { what: 'the bonus', time: 'how long', left: 'time in all', gem: 'the gem icon', cost: 'its price', have: 'gems you have', name: 'the boost' } },
);
section(
  P,
  'popup.boosts',
  'Boosts running',
  { title: 'Gem Boosts', left: '{time} left', shop: 'Shop', close: 'Close' },
  { note: "Tapping a boost's gold-framed icon on the battlefield: each boost running, its bonus and its time left.", vars: { time: 'time left, as a clock (1:54:57)' } },
);
section(
  P,
  'popup.offline',
  'Welcome back',
  {
    title: 'Welcome back!',
    away: 'Offline time: **{away}**',
    cap: 'Max offline gains time: **{cap}**',
    capLimitless: 'Full gains up to **{cap}**, then fading to {floor}% at {double} (Limitless Slumber)',
    loot: '🎁 {n} piece{s} of loot',
    lootSalvaged: '({n} auto-salvaged)',
    freeSwarm: '📯 Call to Arms: your next swarm is **free**',
    freeMinigame: '💭 Daydreams: your next minigame is **free**',
    knockouts: '💫 Some Hunters were knocked out while you were away. Tap **Details** to see more.',
    doubledNoAds: '✨ Ads removed: your gold and materials are doubled',
    doubled: '✨ Doubled!',
    details: 'Details',
    double: 'Watch ad: ×2',
    collect: 'Collect',
  },
  {
    note: 'Coming back to the game after a while away.',
    vars: { away: 'time away', cap: 'the most time that counts', n: 'pieces', floor: 'the share past twice the cap', double: 'twice the cap' },
    labels: { away: 'Time away', freeSwarm: 'Call to Arms (Regression Tree)', freeMinigame: 'Daydreams (Regression Tree)', cap: 'Time cap', capLimitless: 'Time cap (Limitless Slumber)', loot: 'Loot line', lootSalvaged: 'Loot: salvaged', knockouts: 'Knockouts', doubledNoAds: 'Doubled (ads removed)', doubled: 'Doubled (ad)' },
  },
);
section(
  P,
  'popup.offlineDetails',
  'While you were away',
  {
    title: 'While you were away',
    total: '{away} away · 🪙 {gold} · ⚔️ {kills} monsters slain',
    materials: 'Materials',
    loot: 'Loot drops',
    salvaged: 'Salvaged equipment',
    areas: 'By area',
    area: '⚔️ {kills} monsters slain · 🪙 {gold}',
    knockedOut: '💫 Knocked out: {who}',
    lootCount: '🎁 {n} piece{s} of gear looted',
    lootSalvaged: '{n} salvaged',
    knockouts: 'Knocked out Hunters stop fighting. Make your Hunters stronger, or move them to an easier area, to keep monsters from slipping through.',
    back: 'Back',
    collect: 'Collect',
  },
  {
    note: 'Welcome back → Details.',
    vars: { away: 'time away', gold: 'gold', kills: 'monsters slain', who: 'Hunters and how often' },
    labels: { total: 'Summary', materials: 'Heading', loot: 'Heading', salvaged: 'Heading', areas: 'Heading', area: 'Area line', knockedOut: 'Area knockouts', knockouts: 'Knockout tip' },
  },
);

// ---- Toasts: the short messages above the tab bar ----

const T = 'Toasts';
section(
  T,
  'toast.gear',
  'Gear',
  {
    loot: '🎁 Loot! {item}',
    salvaged: '♻️ Looted and salvaged: {item}',
    crafted: 'Crafted {item}!',
    upgraded: 'Upgraded {item} to {stars}★!',
    salvagedN: '♻️ Salvaged {n} piece{s}',
    perfect: '🌟 Perfect! {item}: {mod}',
    refine: '⚒️ {item}: {mod}',
    enchant: '✨ {item}: {mod}',
    equip: 'Equip',
  },
  {
    vars: { item: 'the item (with its icon for loot)', stars: 'its new stars', n: 'pieces', mod: 'the new modifier' },
    labels: { loot: 'Loot drop', salvaged: 'Loot auto-salvaged', crafted: 'Crafted', upgraded: 'Upgrade crafted again', salvagedN: 'Salvaged by rarity', perfect: 'Modifier: perfect', refine: 'Modifier: refine', enchant: 'Modifier: enchant', equip: 'Equip button on a crafted toast' },
  },
);
section(
  T,
  'toast.areas',
  'Areas',
  { here: "You're already in {area}", busy: 'Finish the event first!', traveled: 'Traveled to {area}!', full: '{area} is full', fullSwap: '{area} is full: tap a Hunter there to swap' },
  {
    vars: { area: 'the area' },
    labels: { here: 'Already there', busy: 'Event running', traveled: 'Traveled', full: 'Area full', fullSwap: 'Area full (swap)' },
  },
);
section(
  T,
  'toast',
  'Swarm pay',
  { swarmPaid: '{time} of offline gains: {gold}' },
  { vars: { gold: 'the gold', time: 'how long' }, labels: { swarmPaid: 'A swarm survived (offline gains)' } },
);
section(
  T,
  'toast.attune',
  'Attunements',
  { done: '{item} attuned', back: '{item} is back as it was made' },
  { vars: { item: 'the weapon' }, labels: { done: 'Attuned', back: 'Changed back' } },
);
section(
  T,
  'toast.totem',
  'Totems',
  { raised: '{totem} raised!', down: '{totem} taken down', spent: 'The {totem} ran out of charge and crumbled', charged: '{totem} charged: {time}' },
  { vars: { totem: 'the Totem', time: 'its charge now' }, labels: { raised: 'Raised', down: 'Taken down', spent: 'Out of charge', charged: 'Charged by a Guardian win' } },
);
section(
  T,
  'toast.rewards',
  'Rewards & shop',
  { energy: '🗲 +{n} energy', gems: '+{n} Exalted Gems', bought: '{item} bought', noAds: '🚫 Ads removed. Thank you!' },
  { vars: { n: 'amount', item: 'the upgrade' }, labels: { energy: 'Energy ad', gems: 'Gems', bought: 'Shop upgrade bought', noAds: 'Remove Ads bought' } },
);

// ---- Tutorials: the Tutorials menu and its guides ----

const G = 'Tutorials';
section(
  G,
  'tut.menu',
  'Tutorials menu',
  {
    title: 'Tutorials',
    guides: 'Guides',
    tips: 'Tips',
    weapons: 'Weapon types',
    weaponsDesc: 'How each kind of weapon attacks, including range, speed, reloads, knockback, and more.',
    damage: 'Damage types & status effects',
    damageDesc: 'What each damage type does, and monster weaknesses and resistances.',
    modify: 'Modifying gear',
    modifyDesc: 'Modifier slots, Refine and Enchant, rolling, and Perfect rolls.',
    welcome: 'Welcome',
    welcomeDesc: 'Getting started.',
    training: 'Training',
    trainingDesc: 'Making your Hunter stronger.',
    crafting: 'Crafting',
    craftingDesc: 'Materials, gear, and Upgrades.',
    wolf: 'New monsters & the full-screen menu',
    wolfDesc: 'Unlocking the wolf, and expanding the menu over the battlefield.',
    empower: 'Empower',
    empowerDesc: 'Unlocking and Empowering monsters. Opens after {empower} slimes.',
    quickTrain: 'Quick Train & Empower',
    quickTrainDesc: 'Holding Train, Empower, and Expand to train and spend points in one go.',
    salvage: 'Salvaging',
    salvageDesc: 'Mass Salvage, Auto Salvage, and clearing out a full inventory.',
    eventsLocked: 'Unlocking Events',
    eventsLockedDesc: 'How to open the Events tab.',
    events: 'Events',
    eventsDesc: 'Guardian Challenges, swarms, minigames, and Energy.',
    minigames: 'Minigames',
    minigamesDesc: 'What minigames pay, their buffs, and their star ranks.',
    quests: 'Daily Quests',
    questsDesc: 'Daily and Weekly Quests, the Daily Check-in, and the Exalted Gems they pay.',
    timeEater: 'The Time Eater',
    timeEaterDesc: 'Replay the cutscene from the Void Rift.',
  },
  {
    note: 'Menu → Tutorials: the page title, two headings, and a name and a line for each tip.',
    vars: { empower: 'slimes to open Empower' },
    labels: Object.fromEntries(
      ['title:Page title', 'guides:Heading', 'tips:Heading', 'weapons:Row', 'damage:Row', 'modify:Row', 'welcome:Row', 'training:Row', 'crafting:Row', 'wolf:Row', 'empower:Row', 'quickTrain:Row', 'salvage:Row', 'eventsLocked:Row', 'events:Row', 'minigames:Row', 'timeEater:Row']
        .map((s) => s.split(':'))
        .flatMap(([k, v]) => [
          [k, v],
          [`${k}Desc`, `${v === 'Row' ? 'Row line' : v}`],
        ]),
    ),
  },
);
section(
  G,
  'tut.weapons',
  'Weapon types guide',
  {
    title: 'Weapon types',
    body: "Each weapon type comes in three **archetypes**. There's the standard form, and two others that trade one strength for another. For example, a Maul slams slower over a much larger area, and a Mallet swings quicker over a smaller one. A new weapon can change how a Hunter fights, not just how hard they hit.\n\nEvery hit starts from the weapon's own damage, which goes up when you upgrade it. Training, skills, Upgrades, and armor or accessory bonuses all multiply it. Heavier weapon types have higher base damage for their rarity.\n\nYour Hunter can wield any weapon and attacks the way it does. Guild Hunters keep their own signature attack, but their weapon's type changes its speed, damage, and range.\n\nEvery type trades off speed, damage, reach, and how many monsters it hits, so none is simply the best. Melee hits knock surviving monsters back.",
  },
  { note: "The guide's opening card. Each weapon type's own description is under Combat." },
);
section(
  G,
  'tut.weapons.tome',
  'Weapon types guide: tomes',
  {
    tomeSummons:
      "Every creature a Tome summons has a **summon type**: {types}. Any bonus your Hunter has against that kind of monster makes their summons of that kind hit harder too. These bonuses are called **banes**, and come from Guild Hunter passives, accessories, and the Bane enchantment. For example, +20% damage against Undead also makes undead summons hit 20% harder. Spirits aren't a kind of monster, so banes don't help them.",
  },
  { note: 'Under the Tome on the Weapon types guide.', vars: { types: 'the summon types' }, labels: { tomeSummons: 'Summon types and banes' } },
);
section(
  G,
  'tut.modify',
  'Modifying gear guide',
  {
    title: 'Modifying gear',
    body: "Rarer gear has **modifier slots**, shown on its card. Tap **Modify** on a piece's card, pick a slot, and choose **Refine** or **Enchant**. Refine adds equipment stat bonuses once Kargesh the Blacksmith has joined, and Enchant adds elemental and magical effects once Marceline the Enchantress has joined.\n\n**Roll** pays the cost shown and gives you {choices} random choices to pick from. You start with 2. The Regression web's **Wider Horizons** adds a third, and **Endless Possibilities** a fourth. The one you pick goes in the slot, replacing whatever was there. If you don't like any of them, **Reroll** gives you a fresh set for the same cost.\n\nThe same modifier is stronger on rarer gear. A roll at the very top of its range is **Perfect**, and shows a rainbow border. Blessings from Kargesh's and Marceline's minigames give each choice extra tries at a Perfect roll.",
    ok: 'Got it',
  },
  { note: 'Tutorials → Modifying gear (the Modify window keeps to its buttons).', vars: { choices: 'choices a roll draws' } },
);
section(
  G,
  'tut.damage',
  'Damage types guide',
  {
    title: 'Damage types',
    body: "Every attack deals a damage type. It uses the weapon's type, or the Hunter's if the weapon has none.\n\nMonsters can be **Weak** to a type (×{weak} damage) or **Resist** it (×{resist}). You can see which on their card in the **Bestiary**.\n\nMost types can inflict a **status effect**, and a weapon's status chance sets how often. A monster can only have one of each effect at a time, and a new one refreshes it. **Bleeding** is the exception, since it stacks.",
    heading: 'Damage types',
    none: 'No status effect. Pure damage that few monsters resist.',
  },
  { note: "The guide's opening card. Each damage type's status effect is under Combat.", vars: { weak: 'weak multiplier', resist: 'resist multiplier' }, labels: { heading: 'Heading', none: 'Type with no effect' } },
);

// ---- Tooltips: what shows when you hold or tap a small marker ----

const TT = 'Tooltips';
section(
  TT,
  'tip.markers',
  'Markers',
  {
    skillPoints: 'Unspent Skill Points',
    evoPoints: 'Unspent Evolution Points',
    tuned: 'Tuned by Reginald the Artificer',
    energy: 'Energy cost',
    journalNew: '{n} new',
    flying: 'Flies over rocks, trees and graves',
    ranged: 'Shoots projectiles from afar',
    summoner: 'Calls up other monsters to fight for it (they carry no loot)',
  },
  {
    vars: { n: 'unread entries' },
    labels: { skillPoints: 'Hunter tile dot', evoPoints: 'Monster tile dot', tuned: "Reginald's tuning stars", energy: 'Event energy pips', journalNew: 'Journal "!"', flying: 'Flying monster tag', ranged: 'Ranged monster tag', summoner: 'Summoner monster tag' },
  },
);
section(
  TT,
  'notify',
  'Phone notifications',
  {
    offlineTitle: 'Offline gains full',
    offlineBody: 'Your Hunters have gathered all the offline gains they can hold. Come back to collect them!',
    energyTitle: 'Energy full',
    energyBody: 'Your Event energy is full. Come back and spend it!',
    offlineSetting: 'Offline gains notification',
    offlineSettingBody: "A notification when you've been away long enough that your offline gains are full.",
    energySetting: 'Energy notification',
    energySettingBody: 'A notification when your Event energy is full again.',
    allowTitle: 'Allow notifications',
    allowBody: "Your phone hasn't allowed Pocket Hunter to send notifications yet.",
    allow: 'Allow',
    blockedTitle: 'Notifications are blocked',
    blockedBody: "Your phone is blocking Pocket Hunter's notifications. You can turn them on in your phone's settings, under Notifications.",
  },
  { note: 'Phone notifications sent while the game is closed (the titles and bodies are shown by the phone, plain text), their two Settings switches, and the card above those while the phone is not letting them through.' },
);
section(
  TT,
  'tip.stat',
  'Gear stat popups',
  {
    flurry: 'Each attack has a chance to go off **twice** in a row.',
    rally: "All attacks and abilities have a chance to deal additional damage. The chance increases for each attack or ability that doesn't trigger Rally.",
    knockback: 'Every hit knocks monsters this much further back.',
  },
  { note: 'The popups of the Flurry (light armor, Boots), Rally (robes) and Knockback (heavy armor) tags on a gear card. Keep the word Rally as the stat is named in your language.' },
);
section(
  TT,
  'tip.gear',
  'Gear tags',
  {
    dmgOne: 'This weapon deals **{type}** damage.',
    dmgPerShot: 'Each projectile deals one of its types in turn, at full damage: {types}.',
    dmgSplit: 'Each hit is split evenly between its {n} types: {types}.',
    proc: '**{pct}%** chance per hit to apply **{status}**: {effect}.',
    noProc: "This weapon doesn't inflict its status effect.",
    poisonHp: 'plus {pct}% of its max HP ({guardian}% on Guardians)',
    special: 'Special: {how}, starting with {first}.',
    specialProc: 'Each element can inflict its status effect.',
    specialProcAdvanced: 'Each element can inflict its status effect (**{pct}%** chance per hit).',
    typeBonus: '+{pct}% {type} damage, whatever deals it.',
    typeBonusSimple: 'More {type} damage, whatever deals it.',
    baneSimple: 'Deals bonus damage to {kind}-type monsters, and grants bonus damage to {kind}-type summons.',
    finder: 'At {stars}★, your {kind} kills have a {pct}% chance to drop {material}.',
    finderSimple: 'At {stars}★, your {kind} kills can drop {material}.',
    archetype: '**{name}**: {desc}',
    spell: 'After its bolts, this Staff casts **{spell}**: {desc}',
    tome: 'Every **{every} seconds**, summons {a} **{creature}** that charges through the monsters for {duration} seconds, {verb} every one it runs past, then fades. Attack speed summons it sooner. Summon type: **{type}**.',
    tomeBane: 'Bonus damage against **{kind}s** (a bane) makes it hit harder too.',
    tomeSpirit: "Spirits aren't a kind of monster, so no bane makes them hit harder.",
    tomeAdvanced: 'Every {guild} seconds for a Guild Hunter, before attack speed. Each strike deals {bites}× the Tome\'s hit, and it can strike the same monster again after a moment.',
    tomeLunge: 'Every {cooldown} seconds, it lunges into a faster charge, its strikes hitting for {damage}× instead.',
    bane: '+{pct}% damage to {kind}-type monsters, and to your {kind}-type summons.',
    ownDamage: 'Has its own damage, raised by your bonuses instead of your weapon.',
    unique: '**Unique**: {text}.',
    builtIn: '**Built-in**: {text}.',
    modSlots: '**{n} modifier slot{s}**: once it\'s crafted, Refine or Enchant fills each one with a modifier of your choosing.',
  },
  {
    note: "What a tag on a gear card says when tapped. With Advanced tooltips off (Settings), the plain versions show; on, the ones with the numbers. Weapon, armor and accessory types, spells and damage types use their own descriptions (under Combat).",
    vars: {
      pct: 'percent',
      type: 'damage or summon type',
      types: 'its damage types',
      n: 'how many types',
      status: 'the status effect',
      effect: 'what the effect does',
      guardian: 'percent on Guardians',
      how: 'how it changes elements',
      first: 'its first element',
      name: 'archetype',
      weapon: 'weapon type',
      desc: 'its description',
      spell: 'the spell',
      kind: 'monster kind',
      stars: 'stars needed',
      material: 'the material',
      text: "the enchantment's effect",
      creature: 'what it summons',
      a: '"a" or "an" (English only: other languages can leave it out)',
      every: 'seconds between summons (your Hunter)',
      guild: 'seconds between summons (a Guild Hunter)',
      duration: 'seconds it hunts',
      verb: 'how its kind attacks (mauling, slamming...)',
      bites: "strike damage × the tome's hit",
      cooldown: 'seconds between lunges',
      damage: "lunge strike damage × the tome's hit",
    },
    labels: {
      dmgOne: 'Damage type: one type',
      dmgPerShot: 'Damage type: one per projectile',
      dmgSplit: 'Damage type: split hits',
      proc: 'Damage type: status chance (advanced)',
      noProc: 'Damage type: no status (advanced)',
      poisonHp: 'Poison: max HP part (advanced)',
      special: 'Special weapon',
      specialProc: 'Special weapon: status',
      specialProcAdvanced: 'Special weapon: status (advanced)',
      typeBonus: 'Damage type bonus (advanced)',
      typeBonusSimple: 'Damage type bonus',
      archetype: 'Weapon archetype',
      spell: 'Staff spell',
      tome: 'Tome summon',
      tomeBane: 'Tome summon: banes',
      tomeSpirit: 'Tome summon: spirits and banes',
      tomeAdvanced: 'Tome summon (advanced)',
      tomeLunge: 'Tome summon: lunge (advanced)',
      bane: 'Bane (advanced)',
      baneSimple: 'Bane',
      ownDamage: 'Ability damage note (advanced)',
      finder: 'Finder (advanced)',
      finderSimple: 'Finder',
      unique: 'Unique enchantment',
      builtIn: 'Built-in enchantment',
      modSlots: 'Modifier slots (recipe cards)',
    },
  },
);

section(
  TT,
  'tip.effect',
  'Gear abilities (plain)',
  {
    thorns: 'Thorns: monsters that reach you take damage.',
    block: 'Shield burst: each block blasts nearby monsters.',
    evade: 'Evasion: a chance to slip past a monster that reaches you.',
    pulse: 'Pulse: every so often, a burst of damage around you.',
    summon: 'Every so often, summons {name} that charge through the monsters for a while, striking every one they pass.',
    wave: 'Wave: melee attacks can send out a wave of damage.',
    strike: 'Lightning strike: every so often, lightning strikes several monsters.',
    chill: 'Chill aura: monsters near you move at half speed.',
    spell: '{spell}: {desc}',
    unique: '{name}: every so often, {desc}.',
    potion: 'Potion: every so often, gain a short boost to {stat}.',
  },
  {
    note: "An accessory's or armor's ability tag with Advanced tooltips off. On, it shows the exact damage, chance, cooldown and duration instead.",
    vars: { name: 'the creature', spell: 'the spell', desc: 'its description', stat: 'the stat it boosts' },
    labels: { thorns: 'Thorns', block: 'Shield burst', evade: 'Evasion', pulse: 'Pulse', summon: 'Summoner', wave: 'Wave', strike: 'Lightning strike', chill: 'Chill aura', spell: 'Spell', unique: 'Unique', potion: 'Potion' },
  },
);
section(
  TT,
  'tip.settings',
  'Advanced tooltips setting',
  {
    title: 'Advanced tooltips',
    body: "Changes what a gear tag says when tapped. **Simple** says what each thing does. **Advanced** adds the numbers, like how often a status effect is inflicted, how much it deals and for how long, and each ability's damage and cooldown.",
    simple: 'Simple',
    advanced: 'Advanced',
  },
  { note: 'Settings → Display.', labels: { title: 'Name', body: 'Description', simple: 'Option', advanced: 'Option' } },
);

// ---- Events: the event card, the details page and the minigame screens ----

const E = 'Events';
section(
  E,
  'event.wellRested',
  'Well Rested',
  {
    label: 'Well Rested',
    free: 'Free',
    tipTitle: 'Well Rested',
    tipBody: "You're well rested! Your first minigame play each day is **free**: it costs no energy. It comes back at midnight.",
  },
  {
    note: 'The free daily minigame play: the note above the energy bar, the cost shown on minigames while it lasts, and the popup from tapping the energy bar.',
    labels: { label: 'Note above the energy bar', free: 'Cost on a minigame', tipTitle: 'Popup title', tipBody: 'Popup text' },
  },
);
section(
  E,
  'event.freeSwarm',
  'Free swarm (Call to Arms)',
  { tipBody: 'Your energy filled up while you were away, so your next swarm is **free**: it costs no energy. Only one is saved at a time.' },
  {
    note: 'The free swarm the Regression Tree node Call to Arms saves up while you are away: the popup from tapping the energy bar.',
    labels: { tipBody: 'Popup text' },
  },
);
section(
  E,
  'event.freeMinigame',
  'Free minigame (Daydreams)',
  { tipBody: 'Your energy filled up while you were away, so your next minigame is **free**: it costs no energy. Only one is saved at a time.' },
  {
    note: 'The free minigame play the Regression Tree node Daydreams saves up while you are away: the popup from tapping the energy bar.',
    labels: { tipBody: 'Popup text' },
  },
);
section(
  E,
  'event.tile',
  'Event tile',
  { locked: 'Locked', unavailable: 'Unavailable' },
  {
    note: 'Shown on an event tile in place of its energy cost: before it opens, and while another event (a Guardian fight or a swarm) is on.',
    labels: { locked: 'Not open yet', unavailable: 'Another event is on' },
  },
);
section(
  E,
  'event.card',
  'Event card',
  { best: 'Best {score}', notPlayed: 'Not played yet', details: 'Details', reward: 'Reward: {what}' },
  {
    note: 'The card pinned under the event tiles.',
    vars: { score: 'best score', what: 'what finishing it gives' },
    labels: { best: 'Best score', notPlayed: 'Not played', details: 'Details button', reward: 'Reward line' },
  },
);
section(
  E,
  'event.detail',
  'Event details page',
  {
    with: 'With {hunter} · {area}',
    rewards: 'Rewards',
    opens: 'Beating it the first time opens the **{area}**.',
    opened: 'Beating it the first time opened the **{area}**.',
    bounty: 'Every win pays a Guardian bounty of 🪙 **{gold}**, {material}, and a piece of gear.',
    totem: 'Every win charges the **{totem}** by {hours} hours, up to {max}.',
    time: 'You have {time} seconds to bring it down once it appears.',
    swarm: 'It lasts {time} seconds. Everything slain drops loot as usual, so twice the monsters means twice the gold and materials.',
    swarmHolds: 'Surviving it harnesses one of its elements, for an Attunement you have crafted.',
    swarmAway: 'Surviving it also pays **{time}** of offline gains from the {area}, gold and materials.',
    joins: '{hunter} joins after {how}.',
    completed: 'Completed {n} time{s}.',
    best: 'Best Score',
    ranks: 'Star rankings',
    ranksNote: 'Rewards grow with every point you score and stay relevant to wherever you are in the game.',
    normal: 'Normal',
    expert: 'Expert',
    expertNote: 'Expert plays are rated out of five stars: harder to earn the first, but each star past it fills the buffs more and pays more.',
    points: '{score}+ points',
    goldRange: 'Gold: {low} at 1★, up to {high} at {top}',
    awayRange: 'That is **{low}** of offline gains at 1★, up to **{high}** at {top}, materials included.',
    blessingNote: 'Each {what} you roll uses one charge.',
    slayerNote: 'Starting a Guardian Challenge uses one charge, instead of energy.',
    stardustNote: 'Coming back after 15 minutes or more away uses a charge for each hour you were gone (part of an hour uses a whole one).',
  },
  {
    note: "An event's Details page.",
    vars: { low: 'gold at 1★', high: 'gold at the top star', top: 'the top star (3★ or 5★)', hunter: 'the Hunter', area: 'an area', gold: 'bounty gold', material: 'its material', time: 'seconds', totem: "the area's Totem", hours: 'hours a win adds', max: 'the most hours it holds', how: 'how they unlock', n: 'times', score: 'score', par: 'par score', new: 'e.g. 1 h', old: 'e.g. 20 min', list: 'the drop rates', what: 'Refine or Enchant' },
    labels: { with: 'Who and where', rewards: 'Heading', opens: 'Guardian: opens', opened: 'Guardian: opened', bounty: 'Guardian: bounty', totem: "Guardian: its Totem's charge", time: 'Guardian: time', swarm: 'Swarm', swarmAway: 'Swarm: its offline gains', awayRange: 'Ranks: pay in offline gains (times)', joins: 'Hunter joins', completed: 'Times completed', best: 'Best Score heading', ranks: 'Heading', ranksNote: 'Ranks note', normal: 'Normal ranks heading (once Expert is open)', expert: 'Expert ranks heading', expertNote: 'Expert ranks note', points: 'Rank score', goldRange: 'Gold range under the ranks', blessingNote: 'Blessing note', slayerNote: 'Giant Slayer note', stardustNote: 'Stardust note' },
  },
);
section(
  E,
  'event.echo',
  'Rift Echo',
  {
    now: 'This hour: {game} · next game in {time}',
    intro: '**Rift Echo:** double the gold, and twice the buff for twice as long.',
    title: 'Rift Echo: {game}',
  },
  {
    note: "The Void Rift's hourly minigame: the card's line, the intro card's extra paragraph, and the game's title.",
    vars: { game: "this hour's game", time: 'time until it changes' },
    labels: { now: "Card: this hour's game", intro: 'Intro card line', title: 'Game title' },
  },
);
section(
  E,
  'event.expert',
  'Expert minigames',
  {
    toggle: 'Expert',
    tip: 'Play the Expert version: quicker and harder, {mult}× the gold.',
    intro: 'Expert Mode',
    normal: 'Normal',
    best: 'Expert',
  },
  {
    note: "A minigame's Expert version, open once its area is Unbound: the switch beside Play, the intro card's extra line, and the Details page's Expert row under Best Score.",
    vars: { mult: 'reward multiplier' },
    labels: { toggle: 'Switch', tip: 'Switch tooltip', intro: 'Intro card heading (gold)', normal: 'Best Score: normal row (once Expert is open)', best: 'Best Score: Expert row' },
  },
);
section(
  E,
  'minigame.screen',
  'Minigame screen',
  { start: 'Start', cancel: 'Cancel', quit: 'Quit', confirmQuit: 'Confirm?', best: 'Best: {score}', done: 'All done!', points: '{n} point{s}', none: 'No rewards this time.', newBest: 'New best!', collect: 'Collect' },
  {
    note: "Every minigame's intro card, buttons and results card. Each game's own intro is on its own page.",
    vars: { score: 'best score', n: 'score' },
    labels: { cancel: 'Intro: Cancel (backs out, energy back)', best: 'Intro: best', done: 'Results title', points: 'Results score', none: 'Results: nothing earned', newBest: 'Results: new best' },
  },
);

// ---- Menus & labels ----

const M = 'Menus & labels';
section(
  M,
  'menu.main',
  'Menu',
  { title: 'Menu', account: 'Account', tutorials: 'Tutorials', journal: 'Journal Entries', leaderboards: 'Leaderboards', shop: 'Shop', regression: 'Regression', prestige: 'Prestige', settings: 'Settings', quit: 'Quit', close: 'Close' },
  { note: 'The menu button at the top right.', labels: { title: 'Title', account: 'Item', tutorials: 'Item', journal: 'Item', leaderboards: 'Item', shop: 'Item', regression: 'Item (after the Time Eater)', prestige: 'Item (once its Regression node is owned)', settings: 'Item', quit: 'Item' } },
);
section(
  M,
  'prestige',
  'Prestige',
  { costEither: 'Each material can be paid in its Unbound copy too (the material itself is spent first).' },
  { note: 'Under a Prestige cost (Prestige page, gear cards).', labels: { costEither: 'Note under the cost' } },
);
section(
  M,
  'leaderboard',
  'Leaderboards',
  {
    title: 'Leaderboards',
    pickGame: 'Choose a game',
    noneYet: 'Play a minigame to see its leaderboards here.',
    day: 'Today',
    week: 'This week',
    all: 'All-time',
    normal: 'Normal',
    expert: 'Expert',
    resets: 'Resets in {time}',
    you: "You're **{name}** on the boards.",
    reroll: '🎲 New name',
    rerolled: "You're now {name}.",
    signedOut: 'Sign in to put your scores on the leaderboards.',
    signIn: 'Sign in',
    loading: 'Loading…',
    empty: 'Nobody is on this board yet. Be the first!',
    offline: "Couldn't reach the leaderboards. Check your connection and try again.",
    notReady: 'Leaderboards are on their way!',
    mine: 'Your place: **#{rank}** of {total}',
    notOn: "You're not on this board yet.",
    open: '🏆 Leaderboard',
    ranks: '🏆 {ranks}',
    rankDay: 'Today #{rank}',
    rankWeek: 'This week #{rank}',
    rankAll: 'All-time #{rank}',
    signInPlay: 'Sign in (Menu → Account) to put your scores on the leaderboards.',
    thisScore: '🏆 This score places: {ranks}',
    offPlay: 'Leaderboard uploads are off (Settings).',
    button: '🏆 Leaderboard',
    askTitle: '🏆 Leaderboards',
    askBody: "Every game has a leaderboard, with the day's, the week's and all-time best scores.\n\nTurn on leaderboard uploads and your scores go up under an anonymous name, like **{name}**. Nothing else about you is shown.\n\nYou can change this any time in Settings.",
    askYes: 'Turn on',
    askNo: 'Not now',
    askSignIn: 'Leaderboard uploads are on. Sign in (Menu → Account) for your scores to go up.',
    uploadsOff: "Leaderboard uploads are off: your scores aren't put up.",
    turnOn: 'Turn on',
    setting: 'Leaderboard uploads',
    settingBody: 'Put your minigame and Boss Rush scores on the leaderboards (daily, weekly and all-time), under an anonymous generated name. Needs you signed in (Menu → Account).',
    note: 'Days and weeks change over at midnight UTC (a week starts on Monday).',
  },
  {
    note: 'Menu → Leaderboards, and the 🏆 button on minigame and Boss Rush events.',
    vars: { time: 'time left', name: 'generated name', rank: 'place', total: 'players on the board', ranks: 'the places, joined with ·' },
    labels: { askBody: 'Pop-up after a first minigame', askSignIn: 'Toast: turned on while signed out', thisScore: 'After a play', offPlay: 'After a play, uploads off', rerolled: 'Toast after a new name', rankDay: 'After a play', rankWeek: 'After a play', rankAll: 'After a play', signInPlay: 'After a play, signed out' },
  },
);
section(
  M,
  'settings.feedback',
  'Submit Feedback',
  {
    title: 'Submit Feedback',
    blurb: 'Any feedback, problems, quality of life changes, or update requests can be submitted here.',
    bug: 'Problem',
    qol: 'Quality of life',
    request: 'Update request',
    other: 'Other',
    placeholder: 'Tell us what happened, or what you would like to see…',
    send: 'Send',
    note: "Your message is sent with your game's version, device type and progress, to help track down problems.",
    withSave: 'Include my save',
    withSaveNote: "A copy of your game goes too, so we can see what you see. Your Hunter's name and store receipts are left out.",
    sent: 'Thanks! Your feedback was sent.',
    wait: 'You can send more feedback in {s}s.',
    notReady: "Feedback isn't connected yet. It will be soon!",
    failed: "Couldn't send your feedback. Check your connection and try again.",
  },
  { note: 'The card at the top of Settings.', vars: { s: 'seconds' }, labels: { sent: 'Toast after sending', wait: 'Toast: sent one moments ago', notReady: 'Toast: not connected', failed: 'Toast: no connection' } },
);
section(
  M,
  'menu.earnings',
  'Earnings (Account)',
  {
    title: 'Earnings',
    blurb: "What you've earned lately, playing and while away.",
    hour: 'Last hour',
    hours8: '8 hours',
    hours24: '24 hours',
    playing: 'Playing',
    away: 'Away',
    time: 'Time',
    gold: 'Gold',
    materials: 'Materials',
    shards: 'Memory Shards',
    shardsNote: 'Memory Shards: how much more your next Regression would pay.',
    recent: 'Recent times away',
    none: 'Nothing yet. Times away of 10 seconds or more show up here.',
    awayFor: 'Away {away}',
    counted: '{paid} counted',
  },
  { note: 'The Earnings card on the Account page: a small table (Playing and Away columns), then a list of recent times away.', vars: { away: 'a length of time, e.g. 7h 40m', paid: 'a length of time, e.g. 4h 0m' }, labels: { counted: 'How much of the time away was paid (it stops at the offline cap)' } },
);
section(
  M,
  'settings.privacy',
  'Privacy & Terms',
  {
    section: 'Privacy & Terms',
    title: 'Privacy Policy & Terms',
    blurb: 'What Pocket Hunter collects, why, and how to delete your account and data; and the terms for playing.',
    note: 'These links may open in a separate browser.',
    open: 'View Privacy Policy',
    terms: 'View Terms of Service',
    version: 'Version {v}',
  },
  { note: 'The Privacy section of Settings.', labels: { section: 'Section header', note: 'Note above the links', open: 'Privacy link button', terms: 'Terms link button', version: 'The app version, under the section' }, vars: { v: 'the version, e.g. 1.3' } },
);
section(
  M,
  'menu.account',
  'Account',
  {
    title: 'Account',
    signedOut: 'Not signed in',
    signedOutNote: 'Sign in to keep your progress safe online and carry it to any phone or tablet.',
    signIn: 'Sign in',
    signOut: 'Sign out',
    signedIn: 'Signed in with {provider}',
    chooseTitle: 'Sign in',
    chooseNote: 'Pick how you want to sign in. Your game stays on this device either way.',
    google: 'Continue with Google',
    apple: 'Continue with Apple',
    email: 'Continue with email',
    emailTitle: 'Sign in with email',
    emailAddress: 'Email address',
    password: 'Password',
    emailSignIn: 'Sign in',
    emailCreate: 'Create account',
    forgot: 'Forgot password?',
    resetSent: 'If an account uses {email}, a link to reset its password is on its way.',
    comingSoon: 'Online accounts are being set up and aren\'t available yet. Your progress is saved on this device.',
    cancel: 'Cancel',
    statsTitle: 'Your Stats',
    regressionTitle: 'Regression',
    deleteTitle: 'Delete Account',
    deleteNote: 'Deletes your online account and everything saved with it. The game on this device is kept.',
    deleteSignedOut: 'Sign in to manage your account.',
    delete: 'Delete account',
    deleteConfirm: 'Delete your account? This removes it and your online save for good, and can\'t be undone. Your game on this device is kept.',
    deleteYes: 'Delete',
    deleted: 'Your account has been deleted.',
    failed: 'That didn\'t work. Check your connection and try again.',
    errWrongPassword: 'That email and password don\'t match. Check them, or tap Forgot password.',
    errProvider: 'That sign-in didn\'t go through. Try again, or sign in another way.',
    errNoAccount: 'No account uses that email yet. Tap Create account to make one.',
    errEmailInUse: 'An account already uses that email. Sign in instead, or tap Forgot password.',
    errWeakPassword: 'Pick a longer password: at least 6 characters.',
    errBadEmail: 'That doesn\'t look like an email address.',
    errNetwork: 'Couldn\'t reach the server. Check your connection and try again.',
    errRecentLogin: 'For your safety, sign out and back in, then try again.',
    errTooMany: 'Too many tries. Wait a little and try again.',
    cloudSaved: 'Cloud save: saved {when}',
    cloudSyncing: 'Cloud save: checking…',
    cloudError: "Cloud save: couldn't reach the server. It'll try again.",
    cloudOff: 'Cloud save: waiting to sync',
    cloudSaveNow: 'Save to cloud now',
    gemBonuses: 'Gem Bonuses',
    gemBonusesNote: 'Everything your Exalted Gems have bought, added up.',
    gemBonusesNone: 'None yet. The Shop sells permanent upgrades and temporary boosts for Exalted Gems.',
  },
  {
    note: 'Menu → Account: signing in, your lifetime stats, and deleting the account.',
    vars: { provider: 'Google, Apple or email', email: 'the address typed' },
    labels: { signedOutNote: 'Under "Not signed in"', chooseNote: 'Sign-in choices: note', comingSoon: 'Shown while sign-in is not connected', resetSent: 'After Forgot password', deleteConfirm: 'Delete: confirm', deleted: 'Toast after deleting', failed: 'Error toast', errWrongPassword: 'Error: wrong password', errProvider: 'Error: Google or Apple sign-in turned away', errNoAccount: 'Error: no account', errEmailInUse: 'Error: email taken', errWeakPassword: 'Error: weak password', errBadEmail: 'Error: bad email', errNetwork: 'Error: offline', errRecentLogin: 'Error: delete needs a fresh sign-in', errTooMany: 'Error: too many tries', cloudSaved: 'Cloud save: last saved', cloudSyncing: 'Cloud save: checking', cloudError: 'Cloud save: offline', cloudOff: 'Cloud save: not synced yet', cloudSaveNow: 'Save to cloud button' },
  },
);
section(
  P,
  'popup.cloudChoice',
  'Which save to keep',
  {
    title: 'Which save?',
    body: 'This device and your account each have a different save. Pick the one to keep: **the other is replaced**, and can\'t be brought back.',
    device: 'On this device',
    cloud: 'In your account',
    level: 'Your Hunter',
    area: 'Area',
    regressions: 'Regressions',
    started: 'Started',
    played: 'Time played',
    saved: 'Saved',
    keepDevice: 'Keep this device',
    useCloud: 'Use account save',
  },
  { note: 'Signing in (or coming back to the app) when this device and the cloud save differ.' },
);
section(
  M,
  'menu.regression',
  'Regression',
  {
    title: 'Regression',
    tree: 'Regression Tree',
    regress: 'Regress',
    treeNote: 'Spend your Memory Shards here. Start from **Stabilize** in the centre. Each node can be bought once, and opens once a node next to it is owned. Everything here lasts forever.',
    regressNote: "Start a new run, gaining Memory Shards for all gold and materials earned.",
    worth: "This run's worth",
    worthSummary: 'Memory Shards for regressing',
    worthMore: 'Breakdown',
    bonusesTitle: 'Total bonuses',
    gold: 'Gold earned this run',
    materials: 'Materials',
    gear: 'Gear and Upgrades (×{weight})',
    total: 'Total',
    shardsNow: 'Memory Shards now',
    shardsTitle: 'Memory Shards',
    shardsInfo: 'Regress to earn more. Regressing now would pay **{shards}**.',
    runs: 'Regressions',
    runTime: 'This run',
    button: 'Regress for {shards} Memory Shards',
    confirmTitle: 'Regress?',
    confirmBody: 'You go back to day 1 with **{shards}** Memory Shards. Gold, materials, gear, Upgrades, areas, and the Bestiary are lost, but levels and skills stay.',
    confirmYes: 'Regress',
    confirmNo: 'Not yet',
    buy: 'Buy for {cost}',
    maxed: 'Owned ✓',
    cost: 'Costs',
    soon: 'Coming soon. The nodes past it are open already.',
    locked: 'Buy a node next to this one first.',
    share: 'Spend at most',
    regressFor: 'Regress now and the shards it pays will cover this.',
  },
  {
    vars: { shards: 'Memory Shards', weight: 'gear weighting', cost: 'shards' },
    labels: { title: 'Title', tree: 'Tab', regress: 'Tab', treeNote: 'Memory Shards pop-up text', shardsTitle: 'Memory Shards bar and pop-up title', shardsInfo: 'Memory Shards pop-up: what regressing now pays', regressNote: 'Regress note', button: 'Regress button', confirmTitle: 'Confirm title', confirmBody: 'Confirm text', confirmYes: 'Confirm button', confirmNo: 'Cancel button', buy: 'Node buy button', maxed: 'Node owned', cost: 'Node price label', soon: 'Node not yet for sale', locked: 'Node locked note', share: 'Perpetual Growth share label', regressFor: 'Node note when regressing now would pay for it' },
  },
);
section(
  M,
  'menu.tabs',
  'Tab bar',
  { hunters: 'Hunters', inventory: 'Inventory', beasts: 'Bestiary', events: 'Events', areas: 'Areas' },
  { note: 'The five tabs along the bottom.', labels: { hunters: 'Tab', inventory: 'Tab', beasts: 'Tab', events: 'Tab', areas: 'Tab' } },
);
section(
  M,
  'menu.loading',
  'Loading screen',
  { title: 'Pocket Hunter', by: 'By Variette Studios' },
  { note: 'The splash shown while the game loads.', labels: { title: 'Title', by: 'Byline' } },
);
section(
  M,
  'menu.quests',
  'Quest Log',
  {
    dailyNote: 'Daily Quests reset at midnight. Exalted Gems buy permanent upgrades in the Shop.',
    weeklyNote: 'Weekly Quests reset at midnight going into Monday. Finishing all your Daily Quests in a day counts toward the week.',
    allDaily: 'Finish every Daily Quest',
    allWeekly: 'Finish every Weekly Quest',
    checkIn: 'Daily Check-in',
    checkInAd: 'Watch an ad, once a day.',
    checkInNoAds: 'Collect it once a day.',
  },
  { labels: { dailyNote: 'Daily page note', weeklyNote: 'Weekly page note', allDaily: 'Daily bonus', allWeekly: 'Weekly bonus', checkIn: 'Check-in', checkInAd: 'Check-in line', checkInNoAds: 'Check-in line (ads removed)' } },
);
section(
  M,
  'menu.shop',
  'Shop',
  {
    test: 'Test mode: purchases go through without any payment (the web version in development).',
    restore: 'Restore Purchases',
    restoreNone: 'No purchases to restore on this store account.',
    pending: 'Your purchase is pending. It will arrive as soon as the payment goes through.',
    unavailable: 'Purchases are not available right now. Check your connection and try again.',
    failed: "The purchase didn't go through. Please try again.",
    removeAds: 'No more ads, and more besides:',
    removeAdsPoints: 'Energy bar grows to **{cap}**|Offline gold and materials **always doubled**|Daily Check-in bonus **without an ad**',
    today: "Today's upgrades",
    stock: 'Permanent upgrades for every Hunter in every area.',
    merchant: 'Monster Merchant',
    merchantNote: 'Trade {amount} of a material for {gems} Exalted Gems, once a day for each material.',
    restock: 'New stock in {time}',
    popular: 'Most popular',
    bestValue: 'Best value',
    bonus: '+{n} bonus',
    boosts: 'Boosts',
    boostsNote: 'A bonus for a while, as many percent as the gems it costs. They keep running while you are away.',
    boostActive: 'Running: **{what}** · {time} left',
    boostIdle: 'Not running',
    boostMore: 'Add {time}',
  },
  {
    vars: { cap: 'energy cap without ads', n: 'bonus gems', time: 'time to the next stock (or a boost\'s time)', amount: 'materials per trade', gems: 'gems per trade', what: 'the boost running' },
    labels: { test: 'Test mode note', restore: 'Restore button', restoreNone: 'Restore found nothing', pending: 'Purchase pending', unavailable: 'Store unavailable', failed: 'Purchase failed', removeAds: 'Remove Ads tagline', removeAdsPoints: "Remove Ads: what you get (split with |)", today: 'Heading', stock: 'Stock note', merchant: 'Merchant heading', merchantNote: 'Merchant note', restock: 'Countdown on the headings', popular: 'Pack badge', bestValue: 'Pack badge', bonus: 'Pack bonus ribbon', boosts: 'Boosts heading', boostsNote: 'Boosts note', boostActive: 'A boost card while one runs', boostIdle: 'A boost card with none running', boostMore: 'Tier button while the same tier runs' },
  },
);

// ---- Screens: the labels, buttons and lines written into each screen (src/ui/app.ts), one page per screen part ----

const Screens = 'Screens';
section(Screens, 'app.INV_TYPES', "Inv types (INV_TYPES)", {
    allTypes: "All types",
    melee: "Melee",
    ranged: "Ranged",
    magic: "Magic",
    armor: "Armor",
    accessories: "Accessories",
    upgrades: "Upgrades",
}, { label: 'Text' });
section(Screens, 'app.LEVEL_FILTERS', "Level filters (LEVEL_FILTERS)", {
    any: "Any",
}, { label: 'Text' });
section(Screens, 'app.BONUS_FILTERS', "Bonus filters (BONUS_FILTERS)", {
    damage: "Damage",
    attackSpeed: "Attack speed",
    critChance: "Crit chance",
    areaSize: "Area size",
    range: "Range",
    pierce: "Pierce",
    stunTime: "Stun time",
    shield: "Shield",
    abilityCooldowns: "Ability cooldowns",
    critDamage: "Crit damage",
    statusChance: "Status chance",
    statusPower: "Status power",
    abilityPower: "Ability power",
    meleeDamage: "Melee damage",
    bowDamage: "Bow damage",
    gunDamage: "Gun damage",
    magicDamage: "Magic damage",
    gold: "Gold",
    drops: "Drops",
    flurry: "Flurry",
    rally: "Rally",
    knockback: "Knockback",
}, { label: 'Text' });
section(Screens, 'app.filterChips', "Filter chips (filterChips)", {
    clear: "✕ Clear",
}, { label: 'Text' });
section(Screens, 'app.upgradeReach', "Upgrade reach (upgradeReach)", {
    craftedOnce: "crafted once",
    oneUse: "used up on one weapon",
    temporary: "temporary",
    worksInEveryArea: "works in every area",
}, { label: 'Text' });
section(Screens, 'app.unboundLine', "Unbound line (unboundLine)", {
    unbound: "Unbound",
    healthGoldDropsUnbound: "{v} health · {v2} gold · drops Unbound materials",
}, { vars: { v: "x(u.hp / o.hp)", v2: "x(u.gold / o.gold)" }, label: 'Text' });
section(Screens, 'app.constructor', "Constructor (constructor)", {
    prestiged: "{v} {name} Prestiged! {v2}",
    sPrestigeFeatIs: "{v} {name}'s Prestige feat is done: Prestige it from its card.",
}, { vars: { v: "gearIcon(d).replace('class=\"gi\"', 'class=\"gem-ic\"')", name: "d.name", v2: "prestigeBonusText(PRESTIGE[e.gear].bonus)" }, label: 'Text' });
section(Screens, 'app.amountsBar', "Amounts bar (amountsBar)", {
    max: "MAX",
}, { label: 'Text' });
section(Screens, 'app.buildHunters', "Hunters (buildHunters)", {
    lv: "Lv {v}",
    recruit: "Recruit",
    locked: "Locked",
}, { vars: { v: "g.levelOf(who)" }, label: 'Text' });
section(Screens, 'app.trainParts', "Train parts (trainParts)", {
    training: "Training",
    maxTraining: "Max Training",
    maxLevel: "Max level",
    ascendInSkills: "Ascend in Skills",
    training2: "Training{v}",
    max: "Max",
    ascend: "Ascend",
}, { vars: { v: "p.count > 1 ? ` ×${p.count}` : ''" }, label: 'Text' });
section(Screens, 'app.hunterCard', "Hunter card (hunterCard)", {
    expand: "Expand ›",
    training: "Training",
    the: "the {v}",
    story: "Story ›",
    availableToRecruit: "Available to recruit",
    recruitToStartTraining: "Recruit to start training",
    recruit: "Recruit",
    locked: "Locked",
    spendingSkillPoints: "Spending Skill Points",
    lv: "Lv {v}",
    dps: "{station} · ⚔️ {v} DPS{v2}",
    resting: "💤 Resting",
    overwhelmed: "💫 overwhelmed",
}, { vars: { v: "g.titleOf(def.id)", station: "station ? `📍 ${areaDef(station).name}` : '💤 Resting'", v2: "down >= 0.05 ? ' · <b class=\"warn\">💫 overwhelmed</b>' : ''" }, label: 'Text' });
section(Screens, 'app.openHunterCard', "Hunter card (openHunterCard)", {
    the: "{v} {name} the {title}",
    recruitFor: "Recruit for 🪙 {v}",
}, { vars: { v: "wearerIcon(def.id)", name: "def.name", title: "def.title" }, label: 'Text' });
section(Screens, 'app.openHunterDetail', "Hunter detail (openHunterDetail)", {
    overview: "📊 Overview",
    equipment: "🛡️ Equipment",
    skills: "🌳 Skills",
    close: "Close",
    recruit: "Recruit",
    training: "Training",
    abilities: "Abilities",
    equipment2: "Equipment",
    slotsRecruitThemTo: "Slots: {v}. Recruit them to equip gear.",
    stats: "Stats",
    statsWhenRecruited: "Stats when recruited",
    firstTree: "📜 First tree",
    slayerSTree: "⚔️ Slayer's tree",
    ascendedTree: "🌟 Ascended tree",
    dps: "DPS",
    enemiesSlain: "Enemies slain",
    damage: "Damage",
    estimatedDps: "Estimated DPS",
    vs: "vs {v}",
    secondary: "Secondary",
    offHand: "Off-hand",
    attackSpeed: "Attack speed",
    range: "Range",
    critChance: "Crit chance",
    critDamage: "Crit damage",
    pierce: "Pierce",
    areaSize: "Area size",
    statusChance: "Status chance",
    statusDuration: "Status duration",
    cooldowns: "Cooldowns",
    abilityPower: "Ability power",
    stunTime: "Stun time",
    shield: "Shield",
    gold: "Gold",
    drops: "Drops",
    shieldsForOthers: "Shields for others",
    extraShots: "Extra shots",
    bounces: "Bounces",
    tapDamage: "Tap damage",
    tapSize: "Tap size",
    wolf: "Wolf",
    puppet: "Puppet",
    skeleton: "Skeleton",
    every: "{name} every",
    arrowDamage: "Arrow damage",
    rainSize: "Rain size",
    rainLasts: "Rain lasts",
    laserDamage: "Laser damage",
    beamWidth: "Beam width",
    puddleDamage: "Puddle damage",
    puddleSize: "Puddle size",
    potionEvery: "Potion every",
    special: "Special",
}, { vars: { v: "g.slotsOf(who).map((sl) => `${GEAR_KINDS[sl.kind].icon} ${sl.label}`).join(' · '", name: "def.special.name" }, label: 'Text' });
section(Screens, 'app.hunterTree', "Hunter tree (hunterTree)", {
    recruitThemToStart: "Recruit them to start spending skill points.",
    skillPoint: "skill point",
    acquire: "Acquire",
}, { label: 'Text' });
section(Screens, 'app.hunterTree_waitText', "Hunter tree · wait text (hunterTree_waitText)", {
    everySkillPointIs: "Every skill point is spent.",
    nextSkillPointAt: "Next skill point at Lv {v}. Train to level up.",
}, { vars: { v: "g.levelOf(who) + 1" }, label: 'Text' });
section(Screens, 'app.hunterTree_preview', "Hunter tree · preview (hunterTree_preview)", {
    noneYet: "None yet",
}, { label: 'Text' });
section(Screens, 'app.monsterTree', "Monster tree (monsterTree)", {
    unlockItToStart: "Unlock it to start evolving it.",
    evolutionPoint: "evolution point",
    evolve: "Evolve",
}, { label: 'Text' });
section(Screens, 'app.monsterTree_waitText', "Monster tree · wait text (monsterTree_waitText)", {
    nextEvolutionPointAt: "Next evolution point at Lv {v}. Empower to level up.",
}, { vars: { v: "g.monsterLevelInfo(id).level + 1" }, label: 'Text' });
section(Screens, 'app.treeView', "Tree view (treeView)", {
    toSpendTapA: "{pointName} to spend. Tap a glowing node.",
    notEnoughForAny: "{pointName}: not enough for any node yet.",
}, { vars: { pointName: "t.pointName", v: "points > 1 ? 's' : ''" }, label: 'Text' });
section(Screens, 'app.draw', "Draw (draw)", {
    rank: "Rank {v} / {maxRank}",
    fullyLearned: "Fully learned",
    pointsRequired: "Points required",
    pointsAvailable: "Points available",
    nextRank: "Next Rank:",
    max: "Max",
    spendPointsInThis: "🔒 Spend {v} points in this tree to open this row ({v2}/{v}).",
    needsAPointIn: "🔒 Needs a point in {v} first.",
    toOpenThisEvolution: "🔒 {v} to open this evolution.",
    maxed: "Maxed",
    ascend: "Ascend",
    now: "Now {stars}★",
    next: "Next {v}★",
    attacksS: "Attacks/s",
    unbound: "Unbound",
    unboundAnUnboundArea: "Unbound: an Unbound area's piece, as strong as that area. It stays through every Regression.",
    noBonusesPlainEveryday: "No bonuses: plain everyday wear.",
    upgradeCost: "Upgrade cost",
    modify: "🛠️ Modify",
    close: "Close",
    modify2: "Modify",
    modifiers: "Modifiers",
    perfect: "Perfect",
    emptySlot: "Empty slot",
    refine: "⚒️ Refine",
    enchant: "{v} Enchant",
    pickASlotTo: "Pick a slot to modify.",
    recruitKargeshTheBlacksmith: "Recruit Kargesh the Blacksmith (Ember Mines) to Refine.",
    recruitMarcelineTheEnchantress: "Recruit Marceline the Enchantress (Venom Caverns) to Enchant.",
    replaceModifier: "Replace modifier?",
    usingThisSlotWill: "Using this slot will replace its existing modifier:",
    cancel: "Cancel",
    confirm: "Confirm",
    refine2: "Refine",
    enchant2: "Enchant",
    chargeLeftIncreasedChance: "· {charges} charge{s} left · Increased chance for better rolls",
    forgeBlessing: "Forge Blessing",
    runeBlessing: "Rune Blessing",
    refining: "Refining…",
    enchanting: "Enchanting…",
    chooseOne: "Choose one",
    enhanceEquipmentStatsAnd: "Enhance equipment stats and bonuses.",
    enchantEquipmentWithMagical: "Enchant equipment with magical effects and spells.",
    freeRollEnhancedForging: "✨ Free roll (Enhanced Forging)",
    reroll: "🎲 Reroll",
    type: "Type",
    previousType: "Previous type",
    nextType: "Next type",
    rarity: "Rarity",
    any: "Any",
    damageType: "Damage type",
    bonuses: "Bonuses",
    clearFilters: "Clear filters",
    stars: "Stars",
    salvagesUnequippedPieceOf: "Salvages {n} unequipped piece{s} of these rarities",
    nothingUnequippedOfThese: "Nothing unequipped of these rarities",
    t1In: "{whole} / {max} · +1 in {v}",
    recruit: "🔒 Recruit {hunterDef}",
}, { vars: { v: "numSpans(String(rank), 'rank')", maxRank: "n.maxRank", v2: "t.rowGate(n.row)!.have", stars: "item.stars", charges: "charges", s: "charges === 1 ? '' : 's'", n: "n", whole: "whole", max: "max", hunterDef: "hunterDef(ev.hunter!).name" }, label: 'Text' });
section(Screens, 'app.abilitiesList', "Abilities list (abilitiesList)", {
    tapAbilities: "Tap Abilities",
    change: "Change",
    equipped: "Equipped",
    equip: "Equip",
    unlockMoreInThe: "Unlock more in the Skills tab.",
}, { label: 'Text' });
section(Screens, 'app.info', "Info (info)", {
    blast: "Blast",
    aPlainBlastIn: "A plain blast in your weapon's damage type.",
}, { label: 'Text' });
section(Screens, 'app.observeBar', "Observe bar (observeBar)", {
    backToMyHunter: "Back to my Hunter",
    observing: "👁️ Observing {name}: {names}",
}, { vars: { name: "a.name", names: "names" }, label: 'Text' });
section(Screens, 'app.equipmentList', "Equipment list (equipmentList)", {
    divine: "Divine",
    empty: "Empty",
    tapToEquip: "Tap to equip",
    nothingYet: "nothing yet",
    pistols: "· pistols: {short}",
    offHand: "· off-hand: {off}",
}, { vars: { short: "short", off: "off" }, label: 'Text' });
section(Screens, 'app.openSlotPicker', "Slot picker (openSlotPicker)", {
    equipped: "Equipped",
    inspecting: "Inspecting",
    inventory: "Inventory",
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.label', "Label (label)", {
    secondary: "Secondary",
    primary: "Primary",
}, { label: 'Text' });
section(Screens, 'app.render', "Render (render)", {
    details: "Details",
    unequip: "Unequip",
    empty: "Empty",
    in: "In {v}",
    equipped: "Equipped",
    doesnTFitThe: "Doesn't fit the {v} slot",
    takeFrom: "Take from {v}{named}",
    equip: "Equip{named}",
    emptyCraftGearIn: "Empty. Craft gear in Inventory → Crafting.",
    wearingIt: "Wearing it",
    canTUseIt: "Can't use it",
    lv: "Lv {v}",
    recruitHuntersFromThe: "Recruit Hunters from the Hunters tab first.",
    here: "✓ Here",
    resting: "💤 Resting",
    unassign: "Unassign",
    full: "Full",
    assign: "Assign",
    tapAnAreaTo: "Tap an area to send them there",
    cancel: "Cancel",
    lv2: "{st} · Lv {v}",
}, { vars: { v: "label(i)", named: "named ? ` (${label(i)})` : ''", st: "st ? `📍 ${areaDef(st).name}` : '💤 Resting'" }, label: 'Text' });
section(Screens, 'app.openEquipScreen', "Equip screen (openEquipScreen)", {
    equip: "Equip {name}",
    chooseAHunter: "Choose a Hunter",
    close: "Close",
}, { vars: { name: "gd.name" }, label: 'Text' });
section(Screens, 'app.openGearDetail', "Gear detail (openGearDetail)", {
    equip: "Equip",
    upgrade: "Upgrade",
    wornUnequipToSalvage: "Worn: unequip to salvage",
    salvage: "Salvage",
}, { label: 'Text' });
section(Screens, 'app.openModify', "Modify (openModify)", {
    modify: "Modify",
}, { label: 'Text' });
section(Screens, 'app.slotHtml', "Slot html (slotHtml)", {
    perfect: "Perfect",
    emptySlot: "Empty slot",
}, { label: 'Text' });
section(Screens, 'app.showSheet', "Sheet (showSheet)", {
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.buildAreas', "Areas (buildAreas)", {
    doubleTapAnArea: "Double-tap an area for its details · hold one to travel there",
    youAndTheHunters: "you and the Hunters with you",
    stationedHunter: "{stationedIn} stationed Hunter{s}",
    goldPerSecondFrom: "gold per second, from {who}{v}",
    itsMonstersPayAlmost: ": its monsters pay almost nothing now",
    noGoldComingIn: "🪙 No gold coming in: nobody is hunting here",
    details: "Details",
    travel: "Travel",
    hunters: "Hunters",
    youAreHere: "You are here",
    records: "Records",
    areasUnlocked: "Areas unlocked",
    guardiansSlain: "Guardians slain",
    monstersSlain: "Monsters slain",
    monstersEscaped: "Monsters escaped",
    goldEarned: "Gold earned",
    taps: "Taps",
}, { vars: { stationedIn: "g.stationedIn(a.id).length", s: "g.stationedIn(a.id).length === 1 ? '' : 's'", who: "who", v: "gps > 0 ? '' : ': its monsters pay almost nothing now'" }, label: 'Text' });
section(Screens, 'app.attune', 'Modify: a weapon\'s element, and attuning it to another', {
    title: "Elemental Attunement",
    element: "Element",
    elements: "Elements",
    action: "Attune",
    pick: "Pick an element",
    made: "Original",
    attuned: "Attuned",
    best: "Best here",
    stateHarness: "Needs a swarm",
    stateCraft: "Ready to craft",
    stateShort: "Need materials",
    weakHere: "{area}: {n} of {of} monsters are weak to {type}.",
    resistHere: "{r} resist it.",
    armed: "All of this weapon's damage becomes the element you pick.",
    armedLose: "All of this weapon's damage becomes the element you pick. Its {type} Attunement will be lost.",
    noneYet: "Unlock an area's swarm to craft Attunements of its elements.",
    tag: "Attuned: {type}",
    cardText: "Changes all of one weapon's damage to {type}. Once crafted, harness its element from a swarm of monsters.",
    ready: "Ready:",
    toHarness: "To harness:",
}, { vars: { area: "the area", n: "how many", of: "how many you've unlocked there", r: "how many monsters", type: "a damage type's name" }, label: 'Text' });
section(Screens, 'app.harness', 'Harnessing an element from a swarm', {
    ask: "The {element} element must be harnessed from a swarm of monsters. Choose a swarm:",
    notNow: "Not now",
    title: "Harness an element",
    pick: "You survived the {event}! Choose the element to harness.",
    one: "You survived the {event}! Harness its element to finish your Attunement.",
    done: "{item} ready!",
    use: "Use it from a weapon's Modify menu.",
    close: "Done",
    go: "Attune a weapon",
}, { vars: { element: "a damage type's name", event: "the swarm's name", item: "the Attunement" }, label: 'Text' });
section(Screens, 'app.totem', 'Totems: raising an area to your newest one', {
    raise: "Raise Totem",
    takeDown: "Take down",
    charge: "Charge",
    recipe: "Recipe",
    title: "Totem",
    health: "×{v} health",
    gold: "×{v} gold",
    ready: "Raise it to match {area}.",
    standing: "Standing: it matches {area}.",
    swap: "The {totem} comes down and keeps its charge.",
    empty: "Defeat the {guardian} to charge it: {hours} hours a win.",
    newest: "This is your newest area, so there's nothing to raise it to yet.",
    notCrafted: "Not crafted yet",
    busy: "Finish the event first.",
    chargeLeft: "Charge: {time}",
}, { vars: { area: "the newest area", totem: "the Totem standing now", guardian: "the area's Guardian", hours: "hours a win adds", v: "how many times", time: "charge left" }, label: 'Text' });
section(Screens, 'app.openAreaDetail', "Area detail (openAreaDetail)", {
    close: "Close",
    areas: "Areas",
    observe: "👁️ Observe",
    travel: "Travel",
    stats: "📊 Stats",
    hunters: "🏹 Hunters",
    youAreHuntingHere: "You are hunting here",
    watchTheHuntersHere: "Watch the Hunters here on their own",
    noHuntersAreStationed: "No Hunters are stationed here",
    youAreHere: "📍 You are here",
    stats2: "Stats",
    events: "Events",
    runTimeCompleted: "Run {v} time{s} · completed {v2}",
    unlocksAtSlainHere: "🔒 Unlocks at {v} {v2} slain here",
    activeHunters: "Active Hunters",
    monsters: "Monsters",
    drops: "{v} Drops",
    unlockItInThe: "Unlock it in the Bestiary.",
    guardianDefeated: "✓ Guardian defeated",
    defeated: "✓ {v} defeated",
    mastery: "Mastery {v} / {v2}",
    monstersSlain: "Monsters slain",
    guardianSlain: "Guardian slain",
    eventsRun: "Events run",
    goldEarned: "Gold earned",
    escaped: "Escaped",
    knockouts: "Knockouts",
}, { vars: { v: "fmt(st.runs)", s: "st.runs === 1 ? '' : 's'", v2: "fmt(st.completed)" }, label: 'Text' });
section(Screens, 'app.activeHunters', "Active hunters (activeHunters)", {
    huntingHere: "📍 {v} {mainHunterName} hunting here",
    lv: "Lv {v}",
    assignAHunter: "Assign a Hunter",
    togetherTheyEarn: "Together they earn",
}, { vars: { v: "esc(mainName())", mainHunterName: "mainHunterName ? 'is' : 'are'" }, label: 'Text' });
section(Screens, 'app.openAssign', "Assign (openAssign)", {
    close: "Close",
    activeHunters: "{icon} {name} · Active Hunters",
    dragAHunterInto: "Drag a Hunter into a slot, double-tap one to assign it, or tap one for Assign / Unassign.",
    allAreas: "🗺️ All Areas",
    yourHunters: "Your Hunters",
}, { vars: { icon: "a.icon", name: "a.name" }, label: 'Text' });
section(Screens, 'app.areaGestures', "Area gestures (areaGestures)", {
    travelingTo: "Traveling to {areaDef}",
}, { vars: { areaDef: "areaDef(id).name" }, label: 'Text' });
section(Screens, 'app.openWorld', "World (openWorld)", {
    close: "Close",
    allAreasHunters: "🗺️ All Areas · Hunters",
    dragAHunterOnto: "Drag a Hunter onto an area to station them there, or onto a Hunter in a full area to swap them. Tap one for Details and Assign.",
    yourHuntersDropOne: "Your Hunters · drop one here to rest",
}, { label: 'Text' });
section(Screens, 'app.buildBestiary', "Bestiary (buildBestiary)", {
    here: " · here",
    everyMonsterHereIs: "Every monster here is at max level, and its Guardian beaten",
    guardian: "👑 Guardian",
    lv: "Lv {level}",
    locked: "Locked",
    moreMonstersAwaitIn: "🔒 More monsters await in",
}, { vars: { level: "level" }, label: 'Text' });
section(Screens, 'app.buildBeast', "Beast (buildBeast)", {
    power: "Power",
    expand: "Expand ›",
    spendingEvolutionPoints: "Spending Evolution Points",
    unlock: "Unlock",
    lv: "Lv {monsterLevelInfo}",
}, { vars: { monsterLevelInfo: "g.monsterLevelInfo(def.id).level" }, label: 'Text' });
section(Screens, 'app.guardianCard', "Guardian card (guardianCard)", {
    expand: "Expand ›",
    guardianOfThe: "Guardian of the {areaDef}",
    challenged: "Challenged",
    beaten: "· beaten",
}, { vars: { areaDef: "areaDef(def.area).name" }, label: 'Text' });
section(Screens, 'app.empowerParts', "Empower parts (empowerParts)", {
    power: "Power",
    maxEmpowering: "Max Empowering",
    maxLevel: "Max level",
    slimes: "🔒 {v}/{eMPOWER_UNLOCK_KILLS} slimes",
    power2: "Power{v}",
    max: "Max",
}, { vars: { v: "fmt(g.slimeKills)", eMPOWER_UNLOCK_KILLS: "EMPOWER_UNLOCK_KILLS" }, label: 'Text' });
section(Screens, 'app.openMonsterDetail', "Monster detail (openMonsterDetail)", {
    close: "Close",
    stats: "📊 Stats",
    evolution: "🧬 Evolution",
    drops: "Drops",
    guardian: "Guardian",
    guardian2: "{name} · Guardian",
    health: "Health",
    timeToBeatIt: "Time to beat it",
    challenged: "Challenged",
    beaten: "Beaten",
    bounty: "Bounty",
    empower: "Empower",
    eachSessionHpGold: "Each session: +{v}% HP, +{v2}% gold, +{v3}% material drops, +{v4}% spawns and +{v5}% speed. Every {eMPOWER_SESSIONS_PER_LEVEL} sessions is a level, and every level earns an evolution point, up to Lv {mAX_MONSTER_LEVEL} (fully evolved).",
    slaySlimesToUnlock: "🔒 Slay {eMPOWER_UNLOCK_KILLS} slimes to unlock Empower.",
    hpHeld: "Its health is held at ×{at} until you unlock the {monster}.",
    stats2: "Stats",
    lv: "{name} · Lv {monsterLevelInfo}",
    slain: "Slain",
    hp: "HP",
    gold: "Gold",
    dropChance: "Drop chance",
    spawns: "Spawns",
    packSize: "Pack size",
    speed: "Speed",
    legacyDrops: "Legacy drops",
}, { vars: { at: "how many times its base health", monster: "the next monster to unlock", name: "arch.name", v: "Math.round(EMPOWER.hp * 1000) / 10", v2: "Math.round(EMPOWER.gold * 1000) / 10", v3: "Math.round(EMPOWER.drops * 1000) / 10", v4: "Math.round(EMPOWER.spawn * 1000) / 10", v5: "Math.round(EMPOWER.speed * 1000) / 10", eMPOWER_SESSIONS_PER_LEVEL: "EMPOWER_SESSIONS_PER_LEVEL", mAX_MONSTER_LEVEL: "MAX_MONSTER_LEVEL", eMPOWER_UNLOCK_KILLS: "EMPOWER_UNLOCK_KILLS", monsterLevelInfo: "g.monsterLevelInfo(id).level" }, label: 'Text' });
section(Screens, 'app.buildInventory', "Inventory (buildInventory)", {
    equipment: "Equipment",
    crafting: "🔨 Crafting",
    materials: "💎 Materials",
}, { label: 'Text' });
section(Screens, 'app.buildMaterials', "Materials (buildMaterials)", {
    monstersDropMaterialsWhen: "Monsters drop materials when slain. Spend them in Crafting. Tap a material for details.",
    the: "the {name}",
}, { vars: { name: "source.name" }, label: 'Text' });
section(Screens, 'app.openMaterialDetail', "Material detail (openMaterialDetail)", {
    youHave: "You have",
    gainedInTotal: "Gained in total",
    droppedBy: "Dropped by",
    unbound: "Unbound",
    droppedInUnboundAreas: "Dropped in Unbound areas, and kept through every Regression.",
    locked: " · locked",
    somewhereFurtherOn: "Somewhere further on",
}, { label: 'Text' });
section(Screens, 'app.buildGearList', "Gear list (buildGearList)", {
    equipment: "Equipment",
    modify: "Modify",
    salvage: "Salvage",
    cancel: "Cancel",
    massSalvage: "Mass Salvage",
    tapToPick: "Tap to pick",
    itemWithModificationSlots: "{shown} item{s} you can modify",
    equipped: "Equipped ›",
    equipment2: "Equipment ›",
    of: "{shown} of {total}",
    crafted: "Crafted",
    noWornGearMatches: "No worn gear matches these filters.",
    nothingEquippedYetEquip: "Nothing equipped yet. Equip gear from a Hunter's card.",
    emptyCraftEquipmentIn: "Empty. Craft equipment in Crafting, then equip it from a Hunter's card.",
    nothingToModifyYet: "Nothing to modify yet: Very Rare and rarer gear has modifier slots.",
    nothingMatchesTheseFilters: "Nothing matches these filters.",
}, { vars: { shown: "shown", s: "shown === 1 ? '' : 's'", total: "total" }, label: 'Text' });
section(Screens, 'app.drawSvBar', "Sv bar (drawSvBar)", {
    piecePicked: "{n} piece{s} picked",
    tapItemsToPick: "Tap items to pick them",
}, { vars: { n: "n", s: "n === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.gearTile', "Gear tile (gearTile)", {
    modifiers: "Modifiers",
    canUpgrade: "Can upgrade",
    wornUnequipItTo: "Worn: unequip it to salvage it",
}, { label: 'Text' });
section(Screens, 'app.filterTitle', "Filter title (filterTitle)", {
    previousType: "Previous type",
    nextType: "Next type",
}, { label: 'Text' });
section(Screens, 'app.openInvFilter', "Inv filter (openInvFilter)", {
    filter: "⚙️ Filter",
}, { label: 'Text' });
section(Screens, 'app.openUpgradeDetail', "Upgrade detail (openUpgradeDetail)", {
    crafted: "Crafted",
    notCraftedYet: "Not crafted yet",
    upgrade: "upgrade · {v} · {owned}",
    upgradeCost: "Upgrade cost",
    recipe: "Recipe",
    max: "MAX",
    craft: "Craft",
    upgrade2: "Upgrade",
}, { vars: { v: "upgradeReach(it)", owned: "owned" }, label: 'Text' });
section(Screens, 'app.buildCrafting', "Crafting (buildCrafting)", {
    craftEquipment: "Craft Equipment",
}, { label: 'Text' });
section(Screens, 'app.buildGear', "Gear (buildGear)", {
    craftEquipment: "Craft Equipment",
    of: "{v} of {v2}",
    noRecipesMatchThese: "No recipes match these filters.",
    moreRecipesShowUp: "🔒 {lockedGear} more recipes show up once you've found their materials.",
}, { vars: { v: "list.length", v2: "known.length", lockedGear: "lockedGear" }, label: 'Text' });
section(Screens, 'app.buildUpgrades', "Upgrades (buildUpgrades)", {
    availableUpgrades: "Available Upgrades",
    completedUpgrades: "Completed Upgrades",
}, { label: 'Text' });
section(Screens, 'app.openCraftCard', "Craft card (openCraftCard)", {
    close: "Close",
    recipe: "Recipe",
    expand: "Expand",
    shrink: "Shrink",
    unbound: "Unbound",
    upgrade: "upgrade · {v}",
}, { vars: { v: "upgradeReach(it!)" }, label: 'Text' });
section(Screens, 'app.update', "Update (update)", {
    attacksS: "Attacks/s",
    inYourEquipment: "In your equipment:",
    owned: "Owned:",
    craft: "Craft",
    now: "Now {lv}★",
    next: "Next {v}★",
    max: "Max {top}★",
    notCraftedYet: "not crafted yet",
    max2: " · MAX",
    crafted: "Crafted",
    fullyUpgraded: "Fully upgraded",
    max3: "MAX",
    upgrade: "Upgrade",
}, { vars: { lv: "lv", v: "lv + 1", top: "top" }, label: 'Text' });
section(Screens, 'app.openSalvage', "Salvage (openSalvage)", {
    salvage: "♻️ Salvage",
    massSalvage: "Mass Salvage",
    selectItems: "Select items",
    autoSalvage: "Auto Salvage",
}, { label: 'Text' });
section(Screens, 'app.confirmMassSalvage', "Confirm mass salvage (confirmMassSalvage)", {
    salvagePiece: "Salvage {n} piece{s}?",
    theyReGoneFor: "They're gone for good, giving back half of their materials{gold}.",
    andModifierGold: " and modifier gold",
    cancel: "Cancel",
    salvage: "Salvage",
}, { vars: { n: "n", s: "n === 1 ? '' : 's'", gold: "gold ? ' and modifier gold' : ''" }, label: 'Text' });
section(Screens, 'app.autoSalvageCard', "Auto salvage card (autoSalvageCard)", {
    tapTheRaritiesTo: "Tap the rarities to salvage: looted gear of those rarities turns straight into half its materials as it drops. Equipped gear is never touched.",
}, { label: 'Text' });
section(Screens, 'app.buildEvents', "Events (buildEvents)", {
    here: " · here",
    bossRush: "Boss Rush",
    noEventsHereYet: "No events here yet.",
}, { label: 'Text' });
section(Screens, 'app.energyBar', "Energy bar (energyBar)", {
    energy: "🗲 Energy",
}, { label: 'Text' });
section(Screens, 'app.buffAmount', "Buff amount (buffAmount)", {
    empty: "Empty",
    immaculate: "({imm} Immaculate)",
}, { vars: { imm: "imm" }, label: 'Text' });
section(Screens, 'app.buffBar', "Buff bar (buffBar)", {
    tapForDetails: "Tap for details",
}, { label: 'Text' });
section(Screens, 'app.showBuff', "Buff (showBuff)", {
    extraRollEach: "· {tier} extra roll{s} each",
}, { vars: { tier: "tier", s: "tier > 1 ? 's' : ''" }, label: 'Text' });
section(Screens, 'app.costLine', "Cost line (costLine)", {
    cost: "Cost {v}",
}, { vars: { v: "this.energyPips(ev)" }, label: 'Text' });
section(Screens, 'app.eventTile', "Event tile (eventTile)", {
    guardian: "Guardian",
}, { label: 'Text' });
section(Screens, 'app.eventRewards', "Event rewards (eventRewards)", {
    eachGuardianItsBounty: "each Guardian: ×{rUSH_SPOILS} its bounty",
    aGuardianBountyOf: "a Guardian bounty of gold and materials",
    chargesTotem: "{hours} hours of charge for the {totem}",
    elements: "Elements:",
    offlineGains: "{time} of its area's offline gains",
    theJoins: "{v} {hunterDef} the {hunterDef2} joins",
}, { vars: { rUSH_SPOILS: "RUSH_SPOILS", v: "wearerIcon(h)", hunterDef: "hunterDef(h).name", hunterDef2: "hunterDef(h).title", hours: "hours a win adds", totem: "the area's Totem", time: "how long" }, label: 'Text' });
section(Screens, 'app.rewardText', "Minigame result: its pay (rewardText)", {
    offlineGains: "{time} of offline gains",
}, { vars: { time: "how long" }, label: 'Text' });
section(Screens, 'app.wireEventButton', "Event button (wireEventButton)", {
    recruitTheToPlay: "🔒 Recruit {v} {name} the {title} to play",
    surviveTheFirst: "🔒 Survive the {icon} {name} first",
    slayIn: "🔒 Slay {v} / {v2} {v3} in {areaDef}",
    runningSLeft: "● Running · {v}s left",
    live: "Live",
    need: "need {v} 🗲",
    play: "Play",
    start: "Start",
    busy: "Busy",
    anotherEvent: "another event",
}, { vars: { v: "wearerIcon(h.id)", name: "h.name", title: "h.title", icon: "w.icon", v2: "fmt(g.eventUnlockKills(ev.id))", v3: "unlockNoun(ev)", areaDef: "areaDef(ev.area).name" }, label: 'Text' });
section(Screens, 'app.openEventDetail', "Event detail (openEventDetail)", {
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.buildMinigameDetail', "Minigame detail (buildMinigameDetail)", {
    holdsUpTo: "(holds up to {v})",
    change: "Change",
    markedMonster: "Marked monster",
    chosenArea: "Chosen area",
    timeLeft: "Time left:",
    eachExpertStarAdds: "(each Expert star adds {v}, up to {v2})",
    at1MoreWith: " (at 1★; more with each star)",
    at: "{v} at {n}★",
    empty: "Empty",
    everyExpertPlayOf: "Every Expert play of 1★ or more.",
    asManyAsThe: "as many as the play earns of the blessing",
    aStar: "{eXPERT_LUCKY_CHARGES} a star",
    at1To5: "{v} at 1★ to 5★",
    anExpertPlayEarns: "(an Expert play earns {earn})",
}, { vars: { v: "buff.kind === 'timed' ? span(g.buffCap(mg)) : g.buffCap(mg)", v2: "span(EXPERT_BUFF_CAP)", n: "n", eXPERT_LUCKY_CHARGES: "EXPERT_LUCKY_CHARGES", earn: "earn" }, label: 'Text' });
section(Screens, 'app.playMinigame_onEnd', "Play minigame · on end (playMinigame_onEnd)", {
    now: "{v} {name} +{v2} (now {v3})",
    now2: "({xs}★) now {v}",
    charge: ": {v} charge{s}",
    blessedYourRollExtra: "✨ Blessed: your {v} roll {held} extra time{s} ({v3}% perfect a roll)",
    refines: "Refines",
    enchants: "Enchants",
}, { vars: { v: "eventGlyph(ev)", name: "buff.name", v2: "buff.kind === 'timed' ? fmtTime(gained) : `${Math.round(gained)} charge${Math.ro", v3: "this.buffAmount(ev.minigame!)", xs: "xs", s: "g.expertCharges(ev.minigame!) === 1 ? '' : 's'", held: "held" }, label: 'Text' });
section(Screens, 'app.wilhelmPicked', "Wilhelm picked (wilhelmPicked)", {
    wilhelmSlewThe: "🎯 Wilhelm slew the {v}",
}, { vars: { v: "guardianName(area as AreaId)" }, label: 'Text' });
section(Screens, 'app.openTargetPicker', "Target picker (openTargetPicker)", {
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.lbGamePicker', "Lb game picker (lbGamePicker)", {
    back: "Back",
}, { label: 'Text' });
section(Screens, 'app.openLeaderboards', "Leaderboards (openLeaderboards)", {
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.openAccount', "Account (openAccount)", {
    close: "Close",
    time: "Time",
    playingSince: "Playing since",
    timePlayed: "Time played",
    timeAwayPaidOut: "Time away (paid out)",
    hunting: "Hunting",
    monstersSlain: "Monsters slain",
    slainByYourHunter: "Slain by your Hunter",
    guardiansSlain: "Guardians slain",
    swarmsSurvived: "Swarms survived",
    monstersEscaped: "Monsters escaped",
    taps: "Taps",
    wealth: "Wealth",
    goldEarned: "Gold earned",
    materialsGathered: "Materials gathered",
    gear: "Gear",
    equipmentCrafted: "Equipment crafted",
    equipmentLooted: "Equipment looted",
    starsAdded: "Stars added",
    equipmentSalvaged: "Equipment salvaged",
    modifications: "Modifications",
    refines: "· Refines",
    enchantments: "· Enchantments",
    rerolls: "Rerolls",
    upgradesCrafted: "Upgrades crafted",
    guildEvents: "Guild & Events",
    huntersRecruited: "Hunters recruited",
    hunterTrainings: "Hunter trainings",
    empowerSessions: "Empower sessions",
    evolutions: "Evolutions",
    minigamesPlayed: "Minigames played",
    dailyQuestsCompleted: "Daily quests completed",
    weeklyQuestsCompleted: "Weekly quests completed",
    records: "Records",
    highestDamagePerSecond: "Highest damage per second",
    highestGoldPerSecond: "Highest gold per second",
    regressions: "Regressions",
    memoryShardsEarned: "Memory Shards earned",
    memoryShardsHeld: "Memory Shards held",
    mostShardsFromOne: "Most shards from one Regression",
    thisRunSoFar: "This run so far",
    fastestRun: "Fastest run",
}, { label: 'Text' });
section(Screens, 'app.card', "Card (card)", {
    lv: "Lv {level}",
}, { vars: { level: "s.level" }, label: 'Text' });
section(Screens, 'app.openQuests', "Quests (openQuests)", {
    close: "Close",
    questLog: "Quest Log",
    dailyQuests: "Daily Quests",
    weeklyQuests: "Weekly Quests",
    newIn: "New in {v}",
    exaltedGems: "Exalted Gems",
    collected: "Collected ✓",
    collect: "Collect",
    notYet: "Not yet",
    watchAd: "📺 Watch ad",
}, { vars: { v: "fmtWait(left)" }, label: 'Text' });
section(Screens, 'app.openShop', "Shop (openShop)", {
    close: "Close",
    shop: "Shop",
    exaltedGems: "{v} Exalted Gems",
    owned: "Owned ✓",
    owned2: "Owned",
    youOwnEveryUpgrade: "You own every upgrade. There's nothing left to sell!",
    totalBonuses: "Total bonuses",
    noneYetBuyAn: "None yet. Buy an upgrade above with Exalted Gems.",
    traded: "Traded ✓",
    gemPacks: "Gem packs",
}, { vars: { v: "gemIcon()" }, label: 'Text' });
section(Screens, 'app.openRegression', "Regression (openRegression)", {
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.showRegNode', "Reg node (showRegNode)", {
    ofGold: "{v}% of gold",
    youHave: "(you have {v})",
}, { vars: { v: "Math.round(v * 100)" }, label: 'Text' });
section(Screens, 'app.openJournal', "Journal (openJournal)", {
    back: "Back",
    close: "Close",
    journal: "Journal",
    noEntriesYet: "No entries yet.",
    moreStillToFind: "{hidden} more {v} still to find.",
    entry: "entry",
    entries: "entries",
}, { vars: { hidden: "hidden", v: "hidden === 1 ? entry : entries" }, label: 'Text' });
section(Screens, 'app.openPrestige', "Prestige (openPrestige)", {
    achieveIncredibleGoalsTo: "Achieve incredible goals to unlock permanent power increases",
    close: "Close",
}, { label: 'Text' });
section(Screens, 'app.drawCard', "Card (drawCard)", {
    cost: "Cost",
    prestige: "Prestige",
    fold: "Fold",
    showEverything: "Show everything",
    prestigeBonus: "Prestige bonus: {v}",
}, { vars: { v: "prestigeBonusText(def.bonus)" }, label: 'Text' });
section(Screens, 'app.openTutorials', "Tutorials (openTutorials)", {
    close: "Close",
    back: "Back",
    advancedInfo: "Advanced Info",
    basic: "Basic",
    advanced: "Advanced",
}, { label: 'Text' });
section(Screens, 'app.buildWeaponGuide', "Weapon guide (buildWeaponGuide)", {
    ranged: "Ranged",
    melee: "Melee",
    magic: "Magic",
    alsoComesAs: "Also comes as:",
    alsoComesAsA: "Also comes as a",
    orA: "({v}) or a",
}, { vars: { v: "lower(archetypeText(a1, false))" }, label: 'Text' });
section(Screens, 'app.row', "Row (row)", {
    on: "On",
    off: "Off",
}, { label: 'Text' });
section(Screens, 'app.audioSettings', "Audio settings (audioSettings)", {
    musicAmpSoundEffects: "Music &amp; sound effects",
    switchAllAudioOff: "Switch all audio off, or music and sound effects each on their own; the sliders set how loud.",
    allAudio: "All audio",
    music: "Music",
    soundEffects: "Sound effects",
}, { label: 'Text' });
section(Screens, 'app.openSettings', "Settings (openSettings)", {
    close: "Close",
    settings: "Settings",
    fancy: "Fancy",
    basic: "Basic",
    name: "Name",
    whatYourHunterIs: "What your Hunter is called on their card and around the game.",
    you: "You",
    devSettingsUnlocked: "🛠️ Dev settings unlocked",
    hunterSprite: "Hunter Sprite",
    yourHunterSLook: "Your Hunter's look: head, body, skin tone, hair and eyes. Higher outfits open as your Hunter levels up.",
    changeLook: "Change look",
    on: "On",
    off: "Off",
    askFirst: "Ask first",
    justSalvage: "Just salvage",
    justTrain: "Just train",
    justSpend: "Just spend",
    handedness: "Handedness",
    whichSideOfThe: "Which side of the Hunter cards the Train button sits on.",
    leftHanded: "Left-handed",
    rightHanded: "Right-handed",
    haptics: "Haptics",
    aShortVibrationWhen: "A short vibration when you press a button or tap the battlefield (not when you swipe or scroll).",
    light: "Light",
    medium: "Medium",
    strong: "Strong",
    orientation: "Orientation",
    rotateTurnsTheScreen: "Rotate turns the screen with your phone. Portrait and Landscape hold it one way round: Landscape left with the top of the phone pointing left, Landscape right with it pointing right. In landscape the battlefield sits beside the menu, which goes on the side set by Handedness.",
    rotate: "Rotate",
    portrait: "Portrait",
    landscapeLeft: "Landscape left",
    landscapeRight: "Landscape right",
    font: "Font",
    theLetteringUsedIn: "The lettering used in menus and on the battlefield.",
    slayTheHorde123: "Slay the horde! 123",
    textSize: "Text size",
    howBigTheLettering: "How big the lettering is in menus and on the battlefield. Medium is the standard size.",
    small: "Small",
    large: "Large",
    menuStyle: "Menu style",
    parchmentFramesMenusIn: "Parchment frames menus in wood and parchment, recoloured to match each area; Classic keeps the original flat cards.",
    parchment: "Parchment",
    classic: "Classic",
    tabOrder: "Tab order",
    theOrderOfThe: "The order of the tabs along the bottom of the screen, left to right. Drag a row or use the arrows.",
    resetToDefault: "Reset to default",
    popUpsLandscape: "Pop-ups (landscape)",
    whileTheScreenIs: "While the screen is sideways, where pop-ups and a recipe's card open: over the menu, leaving the battlefield clear, or over the battlefield.",
    menu: "Menu",
    battlefield: "Battlefield",
    eventTimerGuardianBar: "Event timer & Guardian bar",
    whereAnEventS: "Where an event's timer and a Guardian's health bar go on the battlefield. They always sit clear of the cooldown icons and the DPS meter.",
    bottom: "Bottom",
    top: "Top",
    dpsMeter: "DPS meter",
    yourTotalDamagePer: "Your total damage per second, in a corner of the battlefield.",
    corner: "Corner",
    topLeft: "↖ Top left",
    topRight: "↗ Top right",
    bottomLeft: "↙ Bottom left",
    bottomRight: "↘ Bottom right",
    pickUpPopUps: "Pick-up pop-ups",
    materialsYouVeJust: "Materials you've just gained, in a corner of the battlefield: a line per material counting up while more comes in. Ores and gems push out the rest. Hidden during Guardian fights.",
    lootPopUps: "Loot pop-ups",
    aPopUpAlong: "A pop-up along the bottom of the battlefield for each piece of loot. When loot comes more than once every 3 seconds (or with these hidden), it joins the pick-up pop-ups instead: the inventory icon and the piece, counting up.",
    cooldownIcons: "Cooldown icons",
    iconsForAbilitiesThat: "Icons for abilities that recharge (like Andrejz's potions, Glimmer's fireballs and item abilities). They grey out when used and refill from the top down.",
    position: "Position",
    style: "Style",
    reloadIndicator: "Reload indicator",
    textOverAHunter: "Text over a Hunter waiting on their weapon: \"RELOADING!\" (pistols, rifles, repeaters) or \"RECHARGING!\" (staffs), and \"SUMMONING!\" (tomes) if Summoning is on. It fades from right to left as the wait runs out.",
    above: "Above",
    below: "Below",
    summoning: "Summoning",
    damageNumbers: "Damage numbers",
    numbersThatPopUp: "Numbers that pop up when monsters are hit.",
    normalHits: "Normal hits",
    criticalHits: "Critical hits",
    resistedHits: "Resisted hits",
    weakSpotHits: "Weak-spot hits",
    statusEffectParticles: "Status effect particles",
    whatMonstersShowWhile: "What monsters show while affected by a status effect.",
    burningEmbers: "{v} Burning embers",
    poisonBubbles: "{v} Poison bubbles",
    bleedingDrips: "{v} Bleeding drips",
    frostTint: "{v} Frost tint",
    acidPuddles: "{v} Acid puddles",
    radiantBursts: "{v} Radiant bursts",
    decayAura: "{v} Decay aura",
    arcaneSparks: "{v} Arcane sparks",
    voidGravityWells: "{v} Void gravity wells",
    areaEffectStyle: "Area effect style",
    fancyDrawsSpellsAs: "Fancy draws spells as animated pixel art (explosions, fireballs, lightning strikes, sun strikes, black holes, shield flashes, puffs as monsters fall) and puddles, bursts and auras as clusters of coloured pixel squares; Basic draws them as plain circles.",
    clarityBorder: "Clarity Border",
    aWhiteOutlineRound: "A white outline round Hunters, monsters and their projectiles, so they stand out from the ground and the scenery. Low is a faint edge; Strong a bright one.",
    low: "Low",
    moderate: "Moderate",
    frameRate: "Frame rate",
    autoRate: "Auto",
    theMostTimesA: "The most times a second the battlefield is redrawn. Auto draws up to 60, dropping to a steady 30 while your phone can't keep up. If that isn't enough, fewer effects are drawn until it catches up, whichever you pick. 30 saves the most battery; Max follows your screen (up to 120 on some phones). The fight runs at the same speed either way.",
    max: "Max",
    resetAllProgress: "Reset all progress",
    deletesYourSaveAreas: "Deletes your save: areas, Hunters, gear and materials. It cannot be undone.",
    reset: "Reset…",
    frameTimes: "Frame times",
    aReadoutOverThe: "A readout over the screen of frames per second and how many milliseconds each part of a frame takes (game, battlefield, drawing, menus; worst in brackets), refreshed every second. For finding what slows the game down on this phone.",
    progress: "Progress",
    loadASavedPoint: "Load a saved point in the game: the start of an area (gear made from the last Guardian's materials) or its end, just before its Guardian falls, with Hunters, gear and monsters where a typical player would have them. Your own save is kept, and comes back with Restore.",
    loadAPhase: "Load a phase…",
    materialsForEveryPiece: "Materials for every piece you can reach",
    restoreMySave: "Restore my save",
    addedTheMaterialsTo: "🧰 Added the materials to craft every piece from {slice} area{s}",
    restoreYourSave: "Restore your save?",
    thePhaseYouAre: "The phase you are playing is replaced by the save you had before loading one.",
    cancel: "Cancel",
    restore: "Restore",
    purchases: "Purchases",
    clearEveryPurchaseRemove: "Clear every purchase (Remove Ads and Exalted Gems) and start the game over from the very beginning, to play it as a new player would. Your settings stay, and your current save is kept until you Restore it.",
    clearPurchasesAmpStart: "Clear purchases &amp; start over",
    clearPurchasesOnly: "Clear purchases only",
    startOver: "Start over?",
    everyPurchaseIsCleared: "Every purchase is cleared and the game starts from the very beginning. Your current save is kept, and comes back with Restore.",
    startOver2: "Start over",
    purchasesClearedAdsAre: "🧾 Purchases cleared: ads are back and Exalted Gems are 0",
    guardianMoves: "Guardian moves",
    previewTheGuardiansNew: "Preview the Guardians' new moves in their fights (sweeps, summons, charges, frozen time...). Not yet on for players; kept on this device until you switch it off.",
    expertEnergy: "Expert & energy",
    openEveryMinigameS: "Open every minigame's ⚡ Expert version (normally each opens once its area is Unbound), and let every event and minigame start without spending energy. Kept on this device until you switch them off.",
}, { vars: { v: "fxIcon('fire')", slice: "AREAS.slice(0, reach).length", s: "reach === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.drawOrder', "Order (drawOrder)", {
    moveLeft: "Move left",
    moveRight: "Move right",
}, { label: 'Text' });
section(Screens, 'app.group', "Group (group)", {
    show: "Show",
    hide: "Hide",
}, { label: 'Text' });
section(Screens, 'app.fxGroup', "Fx group (fxGroup)", {
    show: "Show",
    hide: "Hide",
    on: "On",
    off: "Off",
}, { label: 'Text' });
section(Screens, 'app.perfLabel', "Perf label (perfLabel)", {
    hideFrameTimes: "Hide frame times",
    showFrameTimes: "Show frame times",
}, { label: 'Text' });
section(Screens, 'app.gmLabel', "Gm label (gmLabel)", {
    switchGuardianMovesOff: "Switch Guardian moves off",
    switchGuardianMovesOn: "Switch Guardian moves on",
}, { label: 'Text' });
section(Screens, 'app.saveCodeCard', "Save code card (saveCodeCard)", {
    saveCodes: "Save codes",
    copyYourExactGame: "Copy your exact game as a code to keep or load on another device, or load a code to play from that point. Your own save is kept, and comes back with Restore.",
    copySaveCode: "Copy save code",
    loadASaveCode: "Load a save code…",
    lvRunBuild: "Lv {v} · {area} · run {v2} · build {__BUILD__}",
    saveCode: "🛠️ Save code",
    copiedToTheClipboard: "Copied to the clipboard. If it didn't copy, select the code above and copy it.",
    close: "Close",
    couldnTCopyIt: "Couldn't copy it: select the code above and copy it.",
    loadASaveCode2: "🛠️ Load a save code",
    pasteACodeBelow: "Paste a code below. Loading it replaces the game you're playing; your own save is kept until you Restore it.",
    ph1: "PH1.…",
    cancel: "Cancel",
    load: "Load",
}, { vars: { v: "g.levelOf('main')", area: "area", v2: "g.state.regression.runs + 1", __BUILD__: "__BUILD__" }, label: 'Text' });
section(Screens, 'app.saveCodeCard_action', "Save code card · action (saveCodeCard_action)", {
    thatIsnTA: "That isn't a save code (check it was copied whole)",
}, { label: 'Text' });
section(Screens, 'app.summary', "Summary (summary)", {
    lv: "Lv {v}{hunters}",
    hunter: "· {hunters} Hunter{s}",
}, { vars: { v: "gm.levelOf('main')", hunters: "hunters ? ` · ${hunters} Hunter${hunters === 1 ? '' : 's'}` : ''", s: "hunters === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.btn', "Btn (btn)", {
    notRecorded: "Not recorded",
}, { label: 'Text' });
section(Screens, 'app.openLookEditor', "Look editor (openLookEditor)", {
    head: "Head",
    body: "Body",
    skin: "Skin",
    hair: "Hair",
    eyes: "Eyes",
    previous: "Previous",
    next: "Next",
    hunterSprite: "Hunter Sprite",
    confirm: "Confirm",
    cancel: "Cancel",
}, { label: 'Text' });
section(Screens, 'app.sync', "Sync (sync)", {
    natural: "Natural",
    lv: "🔒 Lv {v}",
    yourHunterNeedsLv: "Your Hunter needs Lv {need} to wear this.",
}, { vars: { v: "partLevel(id as LookPart)", need: "need" }, label: 'Text' });
section(Screens, 'app.showOffline', "Offline (showOffline)", {
    moreMaterialsInDetails: "More materials in Details",
}, { label: 'Text' });
section(Screens, 'app.yieldHtml', "Yield html (yieldHtml)", {
    stunnedOfTheTime: "💫 Stunned {v}% of the time: too weak for this area",
    min: "{where}≈ 🪙 {v}/min{mats}",
    min2: "· {mats} /min",
}, { vars: { v: "Math.round(down * 100)", where: "where ? `${where}: ` : ''", mats: "mats ? ` · ${mats} /min` : ''" }, label: 'Text' });
section(Screens, 'app.STAT_LABELS', "Stat labels (STAT_LABELS)", {
    attackSpeed: "attack speed",
    stunTime: "stun time",
    areaSize: "area size",
    abilityCooldowns: "ability cooldowns",
    critDamage: "crit damage",
    statusPower: "status power",
    abilityPower: "ability power",
    statusChance: "status chance",
    damageWithBows: "damage with bows",
    damageWithGuns: "damage with guns",
    damageWithMeleeWeapons: "damage with melee weapons",
    damageWithMagicWeapons: "damage with magic weapons",
    flurry: "Flurry",
    rallyDamage: "Rally damage",
}, { label: 'Text' });
section(Screens, 'app.gearCardHtml', "Gear card html (gearCardHtml)", {
    attacksASecondFor: "Attacks a second for your Hunter before training and skills",
    eachProjectileDealsOne: "Each projectile deals one of its types in turn, at full damage",
    eachHitIsSplit: "Each hit is split evenly between its {gearTypes} types",
    damage: "{v} +{v2}% {v3} damage",
    emptyModifierSlot: "◇ Empty modifier slot",
    damageVsS: "{v} +{v2}% damage vs {v3}s",
    chanceForFromKills: "💎 {v}{v2}% chance for {materialDef} from {v3} kills",
    at: "At {stars}★:",
    unbound: "Unbound",
}, { vars: { gearTypes: "gearTypes(gd).length", v: "dtIcon(gd.typeBonus.type)", v2: "Math.round(gd.typeBonus.bonus * gearStarPower(gd, it.stars) * 100)", v3: "DAMAGE_TYPES[gd.typeBonus.type].name", materialDef: "materialDef(gd.findDrop.material).name", stars: "gd.findDrop.stars" }, label: 'Text' });
section(Screens, 'app.PROVIDER_NAMES', "Provider names (PROVIDER_NAMES)", {
    google: "Google",
    apple: "Apple",
}, { label: 'Text' });
section(Screens, 'app.MAX_CROWN', "Max crown (MAX_CROWN)", {
    maxLevel: "Max level",
}, { label: 'Text' });
section(Screens, 'app.mainName', "Main name (mainName)", {
    you: "You",
}, { label: 'Text' });
section(Screens, 'app.expandTag', "Expand tag (expandTag)", {
    pointAvailable: "{v} point{s} available ›",
    expand: "Expand ›",
}, { vars: { v: "fmt(points)", s: "points === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.gemIcon', "Gem icon (gemIcon)", {
    exaltedGems: "Exalted Gems",
}, { label: 'Text' });
section(Screens, 'app.boostDur', "Boost dur (boostDur)", {
    min: "{minutes} min",
}, { vars: { minutes: "minutes" }, label: 'Text' });
section(Screens, 'app.abilitiesHtml', "Abilities html (abilitiesHtml)", {
    active: "Active",
    passive: "Passive",
}, { label: 'Text' });
section(Screens, 'app.tweakText', "Tweak text (tweakText)", {
    stabsPerAttackOr: "{thrusts} stabs per attack (or daggers thrown){rate}",
    butSlower: ", but slower",
    andFaster: ", and faster",
    slower: "Slower",
    faster: "Faster",
    boltsBeforeItsBig: "{bolts} bolts before its big spell",
    sendsOutAWave: "Sends out a wave that travels twice as far, hitting monsters as it passes, instead of bursting around you",
}, { vars: { thrusts: "t.thrusts", rate: "t.rate && t.rate < 1 ? ', but slower' : t.rate && t.rate > 1 ? ', and faster' : ", bolts: "t.bolts" }, label: 'Text' });
section(Screens, 'app.EFFECT_TAG', "Effect tag (EFFECT_TAG)", {
    thorns: "Thorns",
    shieldBurst: "Shield Burst",
    evasion: "Evasion",
    pulse: "Pulse",
    summoner: "Summoner",
    wave: "Wave",
    lightningStrike: "Lightning Strike",
    chillAura: "Chill Aura",
    spell: "Spell",
    unique: "Unique",
    potion: "Potion",
}, { label: 'Text' });
section(Screens, 'app.tweakName', "Tweak name (tweakName)", {
    flurry: "Flurry",
    bolts: "Bolts",
    waveFocus: "Wave Focus",
    slow: "Slow",
    quick: "Quick",
}, { label: 'Text' });
section(Screens, 'app.modSlotTag', "Mod slot tag (modSlotTag)", {
    modSlot: "{n} Mod Slot{s}",
}, { vars: { n: "n", s: "n === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.featureTags', "Feature tags (featureTags)", {
    ability: "Ability",
    bane: "{name} Bane",
    goldFinder: "Gold Finder",
    goldMonstersAppearMore: "Gold monsters appear {v}% more often in the wearer's area.",
    finder: "Finder",
    now: "(now {stars}★)",
}, { vars: { name: "a.name", v: "Math.round(gd.golden * gearStarPower(gd, stars) * 100)", stars: "stars" }, label: 'Text' });
section(Screens, 'app.blessingIntro', "Blessing intro (blessingIntro)", {
    refine: "Refine",
    enchant: "Enchant",
    scoreForChargesOf: "✨ Score {v} for {v2} charges of blessing on your {what}s, with 1 / 2 / 3 extra rolls: {v3} perfect a roll instead of {v4}%.",
}, { vars: { v: "b.tiers.join(' / ')", v2: "MINIGAME_BUFFS[ev.minigame!].per", what: "what", v3: "b.tiers.map((_, i) => `${Math.round(g.perfectChance(i + 1) * 100)}%`).join(' / '", v4: "Math.round(g.perfectChance(0) * 100)" }, label: 'Text' });
section(Screens, 'app.span', "Span (span)", {
    min: "{v} min",
    min2: "{m} min",
}, { vars: { v: "m % 60", m: "m" }, label: 'Text' });
section(Screens, 'app.unlockText', "Unlock text (unlockText)", {
    reachThe: "Reach the {areaDef}",
    times: "{times} times ({v}/{times})",
    beatTheGuardian: "Beat the {areaDef} Guardian",
    play: "Play {name}",
    surviveAInThe: "Survive a {name} in the {areaDef}",
    slay: "Slay {v} {plural}{of}",
    slayInThe: "Slay {v} {v2} in the {areaDef}{of}",
    trainYourHuntersTimes: "Train your Hunters {v} times in all{of}",
    haveAtOnce: "Have 🪙 {v} at once{of}",
}, { vars: { areaDef: "areaDef(def.area).name", times: "u.times", v: "Math.min(have, need)", name: "ev.name", plural: "plural(enemyDef(u.enemy).name)", of: "of", v2: "ARCHETYPES[u.archetype].name.toLowerCase()" }, label: 'Text' });
section(Screens, 'app.dropsText', "Drops text (dropsText)", {
    and: "{v} and {v2}",
    drops: "Drops {mats}{v}",
    canCarryGear: " · 🎁 can carry gear",
}, { vars: { v: "all.slice(0, -1).join(', ')", v2: "all[all.length - 1]", mats: "mats" }, label: 'Text' });
section(Screens, 'app.beastTags', "Beast tags (beastTags)", {
    flying: "Flying",
    ranged: "Ranged",
    summoner: "Summoner",
}, { label: 'Text' });
section(Screens, 'app.dropListHtml', "Drop list html (dropListHtml)", {
    canAlsoCarryGear: "Can also carry gear",
}, { label: 'Text' });
section(Screens, 'app.affinityHtml', "Affinity html (affinityHtml)", {
    weak: "Weak",
    resists: "Resists",
    weak2: "Weak ×{wEAK_MULT}",
    resists2: "Resists ×{rESIST_MULT}",
}, { vars: { wEAK_MULT: "WEAK_MULT", rESIST_MULT: "RESIST_MULT" }, label: 'Text' });
section(Screens, 'app.prestigeHtml', "Prestige html (prestigeHtml)", {
    prestigeCostOnceDone: "Prestige cost, once {v} done:",
    everyPartIs: "every part is",
    theFeatIs: "the feat is",
    prestige: "✨ Prestige",
    prestige2: "Prestige{done}",
    prestiged: "Prestiged.",
    prestigeBonus: "Prestige bonus: ",
    sharedWithItsOriginal: " (shared with its original)",
}, { vars: { v: "def.feats.length > 1 ? 'every part is' : 'the feat is'", done: "done ? ' ✓' : ''" }, label: 'Text' });
section(Screens, 'app.modSlotsHtml', "Mod slots html (modSlotsHtml)", {
    modifiers: "Modifiers",
    perfect: "Perfect",
    emptySlot: "Empty slot",
    recruitKargeshTheBlacksmith: "Recruit Kargesh the Blacksmith (Ember Mines) to Refine, or Marceline the Enchantress (Venom Caverns) to Enchant.",
}, { label: 'Text' });
section(Screens, 'app.modName', "Mod name (modName)", {
    divine: "Divine",
}, { label: 'Text' });
section(Screens, 'app.modText', "Mod text (modText)", {
    everyMinutesOnGear: ": {desc} (every {v} minutes on {v2} gear)",
    divine: "Divine",
}, { vars: { desc: "dv?.desc ?? ''", v: "divineCooldownOf(gd) / 60", v2: "RARITIES[gd.rarity].name" }, label: 'Text' });
section(Screens, 'app.specialText', "Special text (specialText)", {
    eachProjectileDealsThe: "each projectile deals the next element in turn",
    itsHitsSplitBetween: "its hits split between its elements",
}, { label: 'Text' });
section(Screens, 'app.recipeHtml', "Recipe html (recipeHtml)", {
    gold: "Gold",
}, { label: 'Text' });
section(Screens, 'app.statTable', "Stat table (statTable)", {
    hitDamage: "Hit damage",
    bane: "{v} Bane",
    summon: "Summon",
    pulse: "Pulse",
    thorns: "Thorns",
    ability: "Ability",
}, { vars: { v: "ARCHETYPES[bane.archetype].name" }, label: 'Text' });
section(Screens, 'app.STATUS_NAMES', "Status names (STATUS_NAMES)", {
    bleeding: "Bleeding",
    burning: "Burning",
    acidPuddle: "Acid puddle",
    chilled: "Chilled",
    radiantBurst: "Radiant burst",
    poisoned: "Poisoned",
    exposed: "Exposed",
    decayAura: "Decay aura",
    arcing: "Arcing",
    gravityWell: "Gravity well",
}, { label: 'Text' });
section(Screens, 'app.speed', "Speed (speed)", {
    veryFast: "Very fast",
    fast: "Fast",
    steady: "Steady",
    slow: "Slow",
    verySlow: "Very slow",
}, { label: 'Text' });
section(Screens, 'app.knock', "Knock (knock)", {
    extreme: "Extreme",
    strong: "Strong",
    light: "Light",
}, { label: 'Text' });
section(Screens, 'app.reach', "Reach (reach)", {
    veryLong: "Very long",
    long: "Long",
    medium: "Medium",
    short: "Short",
}, { label: 'Text' });
section(Screens, 'app.weaponTraits', "Weapon traits (weaponTraits)", {
    attackSpeed: "⏱️ ×{v} attack speed",
    damage: "💢 ×{v} damage",
    range: "📏 {v}% range",
    reachThrownOutTo: "📏 {reach} reach, thrown out to {v}% range",
    longWide: "📏 {reach} long, {width} wide",
    reachArc: "📏 {reach} reach, {v} arc",
    radius: "📏 {reach} radius{wave}",
    asAWave: ", as a wave",
    wholeField: "📏 Whole field",
    stabs: "🔪 {thrusts} stabs",
    boltVolleysFan: "🎇 {volley}-bolt volleys, {v} fan",
    perExtraBoltOn: "🎯 +{v}% per extra bolt on the same monster",
    pierces: "➡️ Pierces {pierce}",
    carriesOnPastIts: "➡️ Carries on {followThrough} past its target",
    bounces: "↪️ Bounces {bounces}",
    spellEveryDamageWide: "💥 Spell every {v}: ×{v2} damage, {radius} wide",
    chargesThroughTheCrowd: "🐾 Charges through the crowd: ×{v} per strike",
    thenAShotReload: "🔄 {mag} {spell}, then a {reload}-shot reload",
    knockback: "💨 {knock} knockback",
    hits: "💢 {v} hits",
    heavy: "Heavy",
    light: "Light",
    medium: "Medium",
    range2: "📏 {v} range",
    closeOrThrown: "📏 Close, or thrown",
    longThrust: "📏 Long thrust",
    closeSweep: "📏 Close sweep",
    slamsAllAround: "📏 Slams all around",
    aWaveOutward: "🌊 A wave outward",
    aroundTheHunter: "📏 Around the Hunter",
    burstsOfStabs: "🔪 Bursts of stabs",
    volleys: "🎇 Volleys",
    pierces2: "➡️ Pierces",
    followThrough: "➡️ Follow-through",
    bounces2: "↪️ Bounces",
    bigSpells: "💥 Big spells",
    summons: "🐾 Summons",
    rechargesAfterItsSpell: "🔄 Recharges after its spell",
    reloads: "🔄 Reloads",
    knockback2: "💨 {v} knockback",
}, { vars: { v: "num(c.rate)", reach: "c.reach", width: "c.width", wave: "c.wave ? ', as a wave' : ''", thrusts: "c.thrusts", volley: "c.volley", pierce: "c.pierce", followThrough: "c.followThrough", bounces: "c.bounces", v2: "num(c.spell.damage)", radius: "c.spell.radius", mag: "c.mag", spell: "c.spell ? 'casts' : 'shots'", reload: "c.reload", knock: "c.knock" }, label: 'Text' });
section(Screens, 'app.archetypeMods', "Archetype mods (archetypeMods)", {
    attackSpeed: "attack speed",
    critChance: "+{v}% Crit chance",
    pierce: "+{pierce} pierce",
    boltVolleys: "{volley}-bolt volleys",
    shotsBeforeReloading: "{mag} shots before reloading",
    noBounces: "No bounces",
    leavesAnOrb: "Leaves an orb",
    spellEvery: "Spell every {v}",
    spellDamage: "spell damage",
    spellSize: "spell size",
    summonTime: "summon time",
    strikeDamage: "strike damage",
    summonMoveSpeed: "summon move speed",
}, { vars: { v: "Math.round(a.crit * 100)", pierce: "a.pierce", volley: "a.volley", mag: "a.mag" }, label: 'Text' });
section(Screens, 'app.titleWithFilter', "Title with filter (titleWithFilter)", {
    filter: "Filter",
}, { label: 'Text' });
section(Screens, 'app.nodeBonusLines', "Node bonus lines (nodeBonusLines)", {
    attackSpeed: "{v} attack speed",
    stunTime: "−{v} stun time",
    critChance: "{v} crit chance",
    critDamage: "{v} crit damage",
    range: "+{v} range",
    pierce: "+{v} pierce",
    areaSize: "{v} area size",
    bonusDamage: "{v} bonus damage",
    bloodBolts: "+{v} blood bolts",
    shieldCharge: "+{v} shield charge{s}",
    shieldChargeForEvery: "+{v} shield charge{s} for every other Hunter in the same area",
    materialDrops: "{v} material drops",
    tapDamage: "{v} tap damage",
    tapArea: "{v} tap area",
    cooldowns: "−{v} cooldowns",
    statusDuration: "{v} status duration",
    extraShot: "+{v} extra shot{s}",
    bounce: "+{v} bounce{s}",
    ghostChance: "{v} ghost chance",
}, { vars: { v: "pct(v)", s: "v === 1 ? '' : 's'" }, label: 'Text' });
section(Screens, 'app.evoStatLines', "Evo stat lines (evoStatLines)", {
    hp: "HP {v}",
    gold: "Gold {v}",
    dropChance: "Drop chance {v}",
    spawnsS: "Spawns {v}/s",
    hordeSize: "Horde size {v}",
    speed: "Speed {v}",
    splitChance: "Split chance {v}",
    burningSticks: "Burning sticks {v}",
    lungesAtHunters: "Lunges at Hunters",
    noLunge: "No lunge",
    lootChance: "Loot chance +{v}",
    riseChance: "Rise chance {v}",
    burstChance: "Burst chance {v}",
}, { vars: { v: "fmt(st.hp)" }, label: 'Text' });
section(Screens, 'app.openSettings.section', 'Settings · section headings', {
    feedback: 'Feedback',
    gameplay: 'Gameplay',
    notify: 'Notifications',
    audio: 'Audio',
    controls: 'Controls',
    text: 'Text',
    interface: 'Interface',
    battlefield: 'Battlefield',
    effects: 'Effects',
    performance: 'Performance',
    save: 'Save',
    dev: 'Dev',
}, { label: 'Heading' });
section(Screens, 'app.amountsBar', 'Train / Empower bar (amountsBar)', {
    train: 'Train',
    empower: 'Empower',
}, { label: 'Text' });

// ---- Battlefield banners, the Divine panel, minigames' play text and the store's fallback names ----

section("Screens", 'battle.constructor', "Constructor (constructor)", {
    theGuardianRetreats: "The Guardian retreats…",
    theTimeEaterIs: "The Time Eater is slain!",
    theTimeEaterPersists: "The Time Eater persists",
    areaUnlocked: "{area} unlocked!",
    sNowRoam: "{names} now roam!",
    isOver: "{eventDef} is over",
}, { vars: { area: "the area's name", names: "plural(enemyDef(e.enemy).name)", eventDef: "eventDef(e.event).name" }, label: 'Text' });
section("Screens", 'battle.update', "Update (update)", {
    theGuardianAppears: "THE GUARDIAN APPEARS",
    stunned: "STUNNED!",
}, { label: 'Text' });
section("Screens", 'divinePanel.constructor', "Constructor (constructor)", {
    divineAbilities: "✨ Divine Abilities",
    close: "Close",
}, { label: 'Text' });
section("Screens", 'divinePanel.update', "Update (update)", {
    you: "You",
    use: "Use {name}",
    goesOffByItself: "Goes off by itself",
    tapAnAbilityWhen: "Tap an ability when it's charged to use it. Toggle auto use",
    autoUse: "auto use",
    toHaveAbilitiesGo: "to have abilities go off automatically when fully charged.",
    noDivineAbilitiesYet: "No Divine abilities yet: they roll as a modification on gear (Refine or Enchant).",
    readyIn: "Ready in {v}",
    readyGoesOffBy: "Ready · goes off by itself",
    readyTapToUse: "Ready · tap to use",
}, { vars: { name: "a.dv.name", v: "fmtTime(cd)" }, label: 'Text' });
section("Screens", 'leaderboard.boardTitle', "Board title (boardTitle)", {
    expert: " · Expert",
}, { label: 'Text' });
section("Screens", 'cardHop.land', "Land (land)", {
    run: "Run ×{run}!",
}, { vars: { run: "run" }, label: 'Text' });
section("Screens", 'cardHop.draw', "Draw (draw)", {
    joker: "Joker",
    anyCard: "any card",
    nextUp: "Next up: {next}{v}",
    run: "·  run ×{run}",
}, { vars: { next: "next", v: "run > 1 ? ` · run ×${run}` : ''", run: "run" }, label: 'Text' });
section("Screens", 'forgeStrike.tap', "Tap (tap)", {
    perfect: "Perfect!",
    flawless: "Flawless! +{v}",
    forged: "Forged!",
    streakLost: "Streak lost",
}, { vars: { v: "3 * mult()" }, label: 'Text' });
section("Screens", 'forgeStrike.step', "Step (step)", {
    tooCold: "Too cold!",
    streakLost: "Streak lost",
}, { label: 'Text' });
section("Screens", 'puppetShow.draw', "Draw (draw)", {
    yourTurn: "Your turn!",
    watchThePuppet: "Watch the puppet…",
    tangledAgain: "Tangled! Again…",
    getReady: "Get ready…",
}, { label: 'Text' });
section("Screens", 'normStampede', "Norm's Stampede (normStampede)", {
    stretch: "Stretch {n}",
}, { vars: { n: "which stretch of the road, from 1 (a Golem ends each)" }, label: 'Text' });
section("Screens", 'runeMatch.tap', "Tap (tap)", {
    boardCleared: "Board cleared! +{pairs}",
}, { vars: { pairs: "pairs" }, label: 'Text' });
section("Screens", 'runeMatch.draw', "Draw (draw)", {
    rememberThem: "Remember them…",
}, { label: 'Text' });
section("Screens", 'song', "Ba'al's songs (song)", {
    title: "Song",
    medium: "Medium",
    hard: "Hard",
    veryHard: "Very hard",
    locked: "Reach the {area}",
    learnt: "🎵 New song for {game}: {song}!",
}, { vars: { area: "the area that opens it", game: "Ba'al's Pixie Serenade", song: "the song's name" }, label: 'Text' });
section("Screens", 'ricochet', "Wilhelm's Ricochet (ricochet)", {
    left: "{n} left",
    drag: "Drag to aim",
    split: "Split!",
    oneBullet: "+1 bullet",
    nice: "Nice shot!",
    amazing: "Amazing shot!",
    legendary: "LEGENDARY!",
    mother: "The mother falls!",
    cleared: "Nest cleared! +{n} bullets",
    all: "All {n} of them!",
}, { vars: { n: "how many" }, label: 'Text' });
section("Screens", 'spiritSlide', "Lilith's Spirit Slide (spiritSlide)", {
    metres: "{n} m",
    swipe: "Swipe to slide",
    thorns: "Thorns!",
    thinIce: "Thin ice!",
    ouch: "Ouch!",
    avalanche: "Avalanche!",
}, { vars: { n: "metres down the mountain" }, label: 'Text' });
section("Screens", 'golemWorks', "Reginald's Golem Works (golemWorks)", {
    seconds: "{n}s",
    drag: "Drag, then let go to drop",
    next: "Next",
    chain: "Chain ×{n}",
    shiftOver: "Shift's over!",
    overflow: "Overflowing!",
}, { vars: { n: "seconds left, or how many in a row" }, label: 'Text' });
section("Screens", 'store.REMOVE_ADS', "Remove ads (REMOVE_ADS)", {
    removeAds: "Remove Ads",
}, { label: 'Text' });
section("Screens", 'store.GEM_PACKS', "Gem packs (GEM_PACKS)", {
    pouchOfGems: "Pouch of Gems",
    bagOfGems: "Bag of Gems",
    chestOfGems: "Chest of Gems",
    troveOfGems: "Trove of Gems",
    hoardOfGems: "Hoard of Gems",
    vaultOfGems: "Vault of Gems",
}, { label: 'Text' });
section(Screens, 'app.boostDur', 'Boost tier times (boostDur)', { hr: '{hours} hr' }, { label: 'Text', vars: { hours: 'hours, e.g. 1.5' } });
section(Screens, 'app.span', 'Round times (span)', { hours: '{h} h' }, { label: 'Text', vars: { h: 'whole hours' } });

// ---- Screens: short labels (a number and a word) and the page's own labels ----

section("Screens", 'ui.openHunterDetail', "Hunter detail (openHunterDetail)", {
    hit: "{guard} hit{s}",
    strike: "{v} strike",
    damage: "{name} damage",
    size: "{name} size",
}, { vars: { guard: "guard", s: "guard > 1 ? 's' : ''", name: "def?.special?.name ?? txt('app.openHunterDetail.special')" }, label: 'Text' });
section("Screens", 'ui.treeView', "Tree view (treeView)", {
    pts: "{cost} pts",
}, { vars: { cost: "n.cost" }, label: 'Text' });
section("Screens", 'ui.render', "Render (render)", {
    item: "{v} item{s}",
}, { vars: { v: "all.length", s: "all.length === 1 ? '' : 's'" }, label: 'Text' });
section("Screens", 'ui.draw', "Draw (draw)", {
    choices: "{n} choices",
    overcharged: "{whole} / {max} · overcharged",
    full: "{max} / {max} · full",
}, { vars: { n: "n", whole: "whole", max: "max" }, label: 'Text' });
section("Screens", 'ui.openMonsterDetail', "Monster detail (openMonsterDetail)", {
    guaranteed: "{v} guaranteed{v2}",
}, { vars: { v: "Math.floor(st.dropChance)", v2: "st.dropChance % 1 ? ` + ${Math.round((st.dropChance % 1) * 100)}%` : ''" }, label: 'Text' });
section("Screens", 'ui.buildGearList', "Gear list (buildGearList)", {
    item: "{wornCount} item{s}",
    item2: "{on} item{s}",
    item3: "{v} item{s}",
}, { vars: { wornCount: "wornCount", s: "wornCount === 1 ? '' : 's'", on: "on ? `${txt('app.buildGearList.of', { shown, total })}` : total", v: "x.items.length" }, label: 'Text' });
section("Screens", 'ui.buildGear', "Gear (buildGear)", {
    recipe: "{on} recipe{s}",
}, { vars: { on: "on ? `${txt('app.buildGear.of', { v: list.length, v2: known.length })}` : known.", s: "known.length === 1 ? '' : 's'" }, label: 'Text' });
section("Screens", 'ui.buffAmount', "Buff amount (buffAmount)", {
    charge: "{n} / {cap} charge{s}{v}",
}, { vars: { n: "n", cap: "cap", s: "cap === 1 ? '' : 's'", v: "imm > 0 ? ` ${txt('app.buffAmount.immaculate', { imm })}` : ''" }, label: 'Text' });
section("Screens", 'ui.eventRewards', "Event rewards (eventRewards)", {
    unlocks: "unlocks {name}",
}, { vars: { name: "next.name" }, label: 'Text' });
section("Screens", 'ui.openQuests', "Quests (openQuests)", {
    done: "{filter} / {v} done",
}, { vars: { filter: "list.filter((q) => q.have >= q.need).length", v: "list.length" }, label: 'Text' });
section("Screens", 'ui.row', "Row (row)", {
    volume: "{label} volume",
}, { vars: { label: "label" }, label: 'Text' });
section("Screens", 'ui.gearCardHtml', "Gear card html (gearCardHtml)", {
    no: "no {v}",
    attacksS: "{v} attacks/s{vs}",
}, { vars: { v: "STAT_LABELS[k]", vs: "vs && otherSpeed && Math.abs(speed - otherSpeed) > 0.005 ? ` <span class=\"${spee" }, label: 'Text' });
section("Screens", 'ui.tweakText', "Tweak text (tweakText)", {
    attacks: "{v} attacks",
}, { vars: { v: "t.rate < 1 ? txt('app.tweakText.slower') : txt('app.tweakText.faster')" }, label: 'Text' });
section("Screens", 'ui.statTable', "Stat table (statTable)", {
    damage: "{v} damage",
}, { vars: { v: "ef.kind === 'summon' ? txt('app.statTable.summon') : ef.kind === 'pulse' ? txt('" }, label: 'Text' });
section("Screens", 'ui.archetypeMods', "Archetype mods (archetypeMods)", {
    stabs: "{thrusts} stabs",
    bounces: "{bounces} bounces",
}, { vars: { thrusts: "a.thrusts", bounces: "a.bounces" }, label: 'Text' });
section("Screens", 'ui.nodeBonusLines', "Node bonus lines (nodeBonusLines)", {
    damage: "{v} damage",
}, { vars: { v: "pct(v)" }, label: 'Text' });
section("Screens", 'ui.costLine', "Cost line (costLine)", {
    energy: "energy",
}, { label: 'Text' });
section("Screens", 'ui.dropsText', "Drops text (dropsText)", {
    and: "and",
}, { label: 'Text' });
section("Screens", 'ui.shell', "Shell (shell)", {
    currentArea: "Current Area",
    dps: "DPS",
}, { label: 'Text' });
section(Screens, 'ui.cooldownPos', 'Settings · cooldown icon positions', { top: 'Top', bottom: 'Bottom', left: 'Left', right: 'Right' }, { label: 'Option' });
section(Screens, 'ui.openSalvage', 'Salvage (openSalvage)', { handSelect: 'Hand select items to salvage. Selecting a stack of items will salvage **all** of that item. Access Mass Salvage quicker by holding the Salvage button in the Equipment menu.' }, { label: 'Text' });
section(Screens, 'ui.STAT_LABELS', 'Gear stat names (STAT_LABELS)', { damage: 'damage', range: 'range', crit: 'crit', guard: 'shield', gold: 'gold', drops: 'drops', pierce: 'pierce', knockback: 'knockback' }, { label: 'Text' });
section(M, 'menu.regression.bonus', 'Regression · Total bonuses: kinds', {
  gold: 'Gold',
  damage: 'Damage',
  shards: 'Memory Shards',
  spawn: 'Monster spawns',
  drops: 'Material drops',
  offline: 'Offline gains',
  energy: 'Energy',
  station: 'Stationed Hunters',
  trainCost: 'Training cost',
  recruitCost: 'Recruiting cost',
  empowerCost: 'Empower cost',
  enemyHp: 'Monster health',
  startGold: 'Starting gold',
}, { label: 'Bonus name' });
section(M, 'menu.regression.perk', 'Regression · Total bonuses: abilities (short)', {
  keepHunters: 'Hunters stay recruited',
  itemPrestige: 'Gear can be Prestiged',
  familiarFaces: 'Monsters unlock with gold alone',
  oldRivals: 'Guardian Challenges open sooner',
  autoEmpower: 'Monsters empower themselves',
  autoUnlock: 'Monsters unlock themselves',
  autoTrain: 'Hunters train themselves',
  autoForge: 'Worn gear stars itself up',
  keepEmpower: 'Monsters keep 25% of their Empower',
  keepEmpowerMore: 'Monsters keep 50% of their Empower',
  keepExpert: 'Expert buffs carry over',
  enhancedMods: 'Modifiers roll a rarity higher',
  ultimateMods: 'Modifiers roll two rarities higher',
  moreChoices1: '3 choices for every roll',
  moreChoices2: '4 choices for every roll',
  freeReroll: 'Every other roll is free',
  betterRolls: 'Every roll is rolled twice',
  divine1: 'Divine Modifications can roll',
  divine2: 'Divine Modifications roll more often',
  divine3: 'Divine Modifications roll more often still',
  goldenOdds1: 'Gold monsters come more often',
  goldenOdds2: 'Gold monsters come more often still',
  fullSalvage: 'Salvage returns everything',
  masterwork: 'Crafted gear starts at 2★',
  potionPotion: 'Elixirs add offline time',
  limitlessOffline: 'No cap on offline time',
  callToArms: 'Full energy starts swarms',
  daydreams: 'Full energy plays minigames',
  reflex: 'Your tap ability casts itself',
  oldHaunts: 'Runs start with three areas open',
  impendingDoom: 'Guardians: ×3 health and spoils',
  fullStation: 'Stationed Hunters deal +50% damage',
  bossRush: 'Boss Rush is open',
}, { label: 'Short line' });
section(Screens, 'ui.settings', 'Settings · Language', {
  language: 'Language',
  languageNote: 'The language the game is written in. Changing it restarts the game (your progress is saved first).',
  current: 'Current language: {name}',
}, { label: 'Text' });
// Each language's name in the language in use, under its own name on the Language setting's buttons.
section(Screens, 'ui.settings.lang', 'Settings · Language names', {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese (Brazil)',
  it: 'Italian',
  tr: 'Turkish',
  id: 'Indonesian',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese (Simplified)',
  zht: 'Chinese (Traditional)',
  ru: 'Russian',
  pl: 'Polish',
  vi: 'Vietnamese',
  th: 'Thai',
}, { label: 'Language name' });
section(Screens, 'ui.hunterTree', 'Skill trees · points', { skillPoints: 'skill points' }, { label: 'Plural' });
section(Screens, 'ui.monsterTree', 'Evolution trees · points', { evolutionPoints: 'evolution points' }, { label: 'Plural' });
