import { editableTree, registerText } from './textRegistry';
import { JOURNAL } from './journal';

// The Journal's pages (written in the Journal editor, which rewrites journal.ts, so registered here).
editableTree('Story', 'journal', JOURNAL, { title: 'Title', body: 'Text' }, () => 'Journal');

/**
 * The game's lines that are built while it runs (a quest's goal, a stat line, a boost's effect, a perk), each with
 * the {placeholders} the game fills in: one page per function in the Text editor, under "Game text". The names and
 * descriptions in the data itself are registered where the data is (balance.ts, editableData / editableTree).
 */
function section(group: string, id: string, name: string, fields: Record<string, string>, opts: { vars?: Record<string, string>; label?: string } = {}): void {
  for (const [field, base] of Object.entries(fields)) registerText({ key: `${id}.${field}`, group, section: name, label: opts.label ?? 'Text', base, vars: opts.vars });
}

// ---- Built while the game runs (src/core/balance.ts) ----

const Gametext = 'Game text';
section(Gametext, 'game.PREMIUM_UPGRADES_text', "Premium · upgrades · text (PREMIUM_UPGRADES_text)", {
    offlineGains: "+{v} offline gains",
    goldFromKills: "+{v} gold from kills",
    materialDropChance: "+{v} material drop chance",
    damageForEveryHunter: "+{v} damage for every Hunter",
    timedMinigameBuffsGain: "Timed minigame buffs gain and hold {v} more",
    chargeMinigameBuffsGain: "Charge minigame buffs gain {v} more charge{s} a play and hold {v2} more",
    energyComesBackFaster: "Energy comes back {v} faster",
    energyBarHoldsMore: "Energy bar holds {v} more",
}, { vars: { v: "pctOf(v)", s: "v === 1 ? '' : 's'", v2: "3 * v" }, label: 'Text' });
section(Gametext, 'game.BOOSTS_text', "Boosts · text (BOOSTS_text)", {
    goldFromKills: "+{v} gold from kills",
    damageForEveryHunter: "+{v} damage for every Hunter",
    materialDropChance: "+{v} material drop chance",
}, { vars: { v: "pctOf(v)" }, label: 'Text' });
section(Gametext, 'game.questText', "Quest text (questText)", {
    playAndEarnOr: "Play {name} and earn {rank} or better",
    playMinigameEarnOr: "Play {n} minigame{s} (earn {rank} or better)",
    surviveThe: "Survive the {name} ({where})",
    surviveSwarm: "Survive {n} swarm{s}",
    beatTheGuardian: "Beat the {where} Guardian",
    beatGuardianChallenge: "Beat {n} Guardian Challenge{s}",
    slayMonsters: "Slay {v} monsters",
    finishAllYourDaily: "Finish all your daily quests on {n} day{s}",
    earnOrBetterIn: "Earn {rank} or better in minigames {n} time{s}",
    earnOrBetterIn2: "Earn {rank} or better in {n} different minigame{s}",
}, { vars: { name: "ev.name", rank: "rank", n: "n", s: "s", where: "where", v: "n.toLocaleString('en-US')" }, label: 'Text' });
section(Gametext, 'game.perkLine', "Perk line (perkLine)", {
    moreAtOnce: "+{v} more at once",
    moreCast: "{v} more cast{s}",
    chanceOfASecond: "{v} chance of a second cast",
    strengthOfExtraCasts: "{v} strength of extra casts",
    notesAtOfThe: "notes at {v} of the wave",
    aWaveAttackSooner: "a wave {v} attack{s} sooner",
    songSpeedForOthers: "{v} song speed for others",
    sSlowFromWaves: "{v}s slow from waves",
    potionCooldowns: "−{v} potion cooldowns",
    damageTakenInPuddles: "{v} damage taken in puddles",
    landingBurst: "{v} landing burst",
    rainArrows: "{v} rain arrows",
    rainRicochet: "{v} rain ricochet{s}",
    sSlow: "{v}s slow",
    damageToRainedOn: "{v} damage to rained-on monsters",
    bleedAtOfA: "bleed at {v} of a strike",
    attackSpeedPerWolf: "{v} attack speed per wolf",
    summonDuration: "{v} summon duration",
    aBigSummonEvery: "a big summon every 3rd call",
    burningGroundS: "burning ground ({v}/s)",
    damageToBurning: "{v} damage to burning",
    deathBlasts: "{v} death blasts",
    dagger: "+{v} dagger{s}",
    daggerBounce: "+{v} dagger bounce{s}",
    damageTakenWhenMarked: "{v} damage taken when marked",
    flurryDepth: "+{v} flurry depth",
    daggerPierce: "+{v} dagger pierce",
    spearAttackSooner: "spear {v} attack{s} sooner",
    blocksStrikeBack: "blocks strike back",
    oathShieldRecharge: "{v} Oath shield recharge",
    radiantBurstChance: "{v} Radiant burst chance",
    oathBlocksStrikeBack: "Oath blocks strike back",
    summonGearCooldowns: "−{v} summon gear cooldowns",
    partingBurst: "{v} parting burst",
    critsOnCrackedArmour: "{v} crits on cracked armour",
    aftershockAt: "aftershock at {v}",
    spark: "+{v} spark{s}",
    crackedTime: "×{v} cracked time",
    reloadTime: "−{v} reload time",
    round: "+{v} round{s}",
    swapShot: "{v} Swap Shot{s}",
    copyDuration: "{v} copy duration",
    attackSpeedWithA: "{v} attack speed with a copy out",
    copyExplosions: "×{v} copy explosions",
    copyDamage: "{v} copy damage",
    crashesAt: "crashes at {v}",
    sPerStrike: "−{v}s per strike",
    sStun: "{v}s stun",
    strikesAllRound: "strikes all round",
    sHold: "+{v}s hold",
    damageTakenWhileHeld: "{v} damage taken while held",
    sWall: "+{v}s wall",
    aSpikedWall: "a spiked wall",
    spikeFromAKill: "{v} spike from a kill",
    ghostAtOnce: "+{v} ghost{s} at once",
    ghostsSeekCrowds: "ghosts seek crowds",
    ghostsHauntMoreSpot: "ghosts haunt {v} more spot{s}",
    attackSpeedPerGhost: "{v} attack speed per ghost",
    sPerBleedingKill: "−{v}s per bleeding kill",
    damageToBleeding: "{v} damage to bleeding",
    pulse: "+{v} pulse{s}",
    damageTakenInRunes: "{v} damage taken in runes",
    aLightningPulse: "a Lightning pulse",
    charmedDamage: "{v} charmed damage",
    heartbreakBurst: "{v} heartbreak burst",
    dazesGuardiansS: "dazes Guardians {v}s",
    sOnDoubles: "−{v}s on doubles",
    noSnakeEyesDaze: "no snake-eyes daze",
    aThirdDie: "a third die",
    anyDoublesHitEverything: "any doubles hit everything",
    chanceToRaise: "{v} chance to raise",
    crumblingBurst: "{v} crumbling burst",
    aDeathKnight: "a Death Knight",
    burningLineS: "burning line ({v}/s)",
    sweep: "{v}° sweep",
    aLingeringBeam: "a lingering beam",
    damageTakenAfterThe: "{v} damage taken after the beam",
    timeSlip: "{v} Time Slip",
    riftsPull: "rifts pull",
    riftDuration: "{v} rift duration",
    favoursTheStrongest: "favours the strongest",
    damageTakenAfterA: "{v} damage taken after a recall",
    recallsCarryCapstones: "recalls carry capstones",
    cooldownsInHisArea: "−{v} cooldowns in his area",
    shieldForTheOthers: "+{v} shield for the others here",
    turretAttackSpeed: "{v} turret attack speed",
}, { vars: { v: "v", s: "v === 1 ? '' : 's'" }, label: 'Text' });
section(Gametext, 'game.guardianName', "Guardian name (guardianName)", {
    ancient: "Ancient {name}",
}, { vars: { name: "def.name" }, label: 'Text' });
section(Gametext, 'game.hunterPerk', "Hunter perk (hunterPerk)", {
    damageVs: "+{v}% damage vs {v2}",
    gold: "+{v}% gold",
    drops: "+{v}% drops",
    damageFromSummons: "×{mult} damage from {v} summons",
    attackSpeedToHunters: "+{v}% attack speed to Hunters beside him",
    goldInHisArea: "+{v}% gold in his area",
    lootInHisArea: "×{v} loot in his area",
    killsInHisArea: "kills in his area pay double ({v}%) or nothing ({v2}%)",
    toTheGearOf: "+{tinker}★ to the gear of every Hunter in his area",
    shorterCooldownsForEvery: "{v}% shorter cooldowns for every Hunter in his area",
}, { vars: { v: "Math.round((h.bane.mult - 1) * 100)", v2: "ARCHETYPES[h.bane.archetype].name", mult: "h.summonBonus.mult", tinker: "h.tinker" }, label: 'Text' });
section(Gametext, 'game.hunterAbilities', "Hunter abilities (hunterAbilities)", {
    dealBonusDamageTo: "Deal {v}% bonus damage to {v2} type monsters (more through their skill trees).",
}, { vars: { v: "Math.round((h.bane.mult - 1) * 100)", v2: "ARCHETYPES[h.bane.archetype].name" }, label: 'Text' });
section(Gametext, 'game.bonusSlotText', "Bonus slot text (bonusSlotText)", {
    anOffHandWeapon: "an off-hand weapon slot ({v}), which attacks on its own at half speed with its full stats",
    aSecondArmorSlot: "a second armor slot: both armors count in full",
    aSecondAccessorySlot: "a second accessory slot ({v})",
    aSecondAccessorySlot2: "a second accessory slot (any accessory)",
}, { vars: { v: "sl.only!.replace(' only', '')" }, label: 'Text' });
section(Gametext, 'game.GEAR_STATS', "Gear stats (GEAR_STATS)", {
    damage: "+{v}% damage",
    attackSpeed: "+{v}% attack speed",
    range: "+{v} range",
    crit: "+{v}% crit",
    stunTime: "−{v}% stun time",
    shield: "+{v} shield",
    gold: "+{v}% gold",
    drops: "+{v}% drops",
    areaSize: "+{v}% area size",
    pierce: "+{v} pierce",
    abilityCooldowns: "−{v}% ability cooldowns",
    critDamage: "+{v}% crit damage",
    statusPower: "+{v}% status power",
    abilityPower: "+{v}% ability power",
    statusChance: "+{v}% status chance",
    damageWithBows: "+{v}% damage with bows",
    damageWithGuns: "+{v}% damage with guns",
    damageWithMeleeWeapons: "+{v}% damage with melee weapons",
    damageWithMagicWeapons: "+{v}% damage with magic weapons",
    knockback: "+{v}% knockback",
    flurry: "{v}% Flurry",
    rallyDamage: "+{v}% Rally damage",
}, { vars: { v: "Math.round(v * 100)" }, label: 'Text' });
section(Gametext, 'game.REFINES_text', "Refines · text (REFINES_text)", {
    attackSpeed: "+{v} attack speed",
    damage: "+{v} damage",
    critChance: "+{v} crit chance",
    knockback: "+{v} knockback",
    pierce: "+{v} pierce",
    projectilesBounceOnTo: "projectiles bounce on to {v} more monster{s} nearby",
    t1ProjectilePerShot: "+1 projectile per shot, at {v} of its damage",
    magazineSize: "+{v} magazine size",
    shieldCharge: "+{v} shield charge{s}",
    stunTime: "−{v} stun time",
    areaSize: "+{v} area size",
    range: "+{v} range",
    meleeReach: "+{v} melee reach",
    gold: "+{v} gold",
    materials: "+{v} materials",
    reloadAndRechargeTime: "−{v} reload and recharge time",
    critDamage: "+{v} crit damage",
}, { vars: { v: "pct(v)", s: "v === 1 ? '' : 's'" }, label: 'Text' });
section(Gametext, 'game.infusion_text', "Infusion · text (infusion_text)", {
    addsDamageHitsSplit: "adds {v} damage (+{v2}; hits split between the weapon's types){v3}",
    chanceTo: ", {v} chance to {v2}",
}, { vars: { v: "DAMAGE_TYPES[t].name", v2: "pct(p)", v3: "DAMAGE_TYPES[t].effect ? `, ${pct(c)} chance to ${DAMAGE_TYPES[t].effect!.split(" }, label: 'Text' });
section(Gametext, 'game.spellEnchant_text', "Spell enchant · text (spellEnchant_text)", {
    chanceOnAttackTo: "{v} chance on attack to cast {v2}: {v3}{v4} ({v5})",
}, { vars: { v: "pct(c)", v2: "SPELLS[id].name", v3: "SPELLS[id].desc.charAt(0).toLowerCase()", v4: "SPELLS[id].desc.slice(1, -1)", v5: "dmg(p, t)" }, label: 'Text' });
section(Gametext, 'game.hits', "Hits (hits)", {
    aHit: "{v}× a hit",
}, { vars: { v: "Math.round(p * 100) / 100" }, label: 'Text' });
section(Gametext, 'game.baneEnchant_text', "Bane enchant · text (baneEnchant_text)", {
    damageAgainstS: "+{v} damage against {v2}s{v3}",
    andFromSummons: "(and from {v} summons)",
}, { vars: { v: "pct(v)", v2: "ARCHETYPES[a].name", v3: "summonOf(a) ? ` (and from ${ARCHETYPES[a].name} summons)` : ''" }, label: 'Text' });
section(Gametext, 'game.uniqueEnchant_text', "Unique enchant · text (uniqueEnchant_text)", {
    everySeconds: "Every {cooldown} seconds, {desc} ({v})",
}, { vars: { cooldown: "u.cooldown", desc: "u.desc", v: "dmg(p, t)" }, label: 'Text' });
section(Gametext, 'game.ENCHANTS_text', "Enchants · text (ENCHANTS_text)", {
    t1ProjectilePerShot: "+1 projectile per shot, at {v} of its damage",
    projectilesPierceMoreMonster: "projectiles pierce {c} more monster{s}",
    projectilesBounceOnTo: "projectiles bounce on to {c} more monster{s} nearby",
    statusEffectChance: "+{v} status effect chance",
    chanceAMonsterThe: "{v} chance a monster the wearer kills bursts into flame ({v2})",
    chanceOnAttackTo: "{v} chance on attack to call lightning on 2 monsters ({v2})",
    chanceOnAttackFor: "{v} chance on attack for a burst of frost around the wearer ({v2})",
    chanceOnAttackFor2: "{v} chance on attack for a burst of fire around the wearer ({v2})",
    chanceOnAttackFor3: "{v} chance on attack for a splash of acid around the wearer ({v2})",
    chanceOnAttackFor4: "{v} chance on attack for a cloud of poison around the wearer ({v2})",
    chanceOnAttackFor5: "{v} chance on attack for a burst of void around the wearer, drawing the monsters together ({v2})",
    chanceOnAttackTo2: "{v} chance on attack to call holy light down on 2 monsters ({v2})",
    chanceAMonsterThat: "{v} chance a monster that reaches the wearer takes damage ({v2})",
    chanceToSlipA: "{v} chance to slip a monster entirely",
    statusEffectStrengthDamaging: "+{v} status effect strength (damaging effects hit harder; the others last longer or pull harder)",
    abilityCooldowns: "−{v} ability cooldowns",
    areaSizeEveryArea: "+{v} area size (every area effect: specials, blasts, puddles, slams, auras)",
    summonDuration: "+{v} summon duration",
    effectDurationStatusEffects: "+{v} effect duration (status effects, summons, puddles, orbs, zones, Arrow Rain and every other effect that lasts)",
    chanceOnAttackTo3: "{v} chance on attack to send out a wave of the sword's element, through every monster in its path ({v2})",
    chanceOnAttackFor6: "{v} chance on attack for a giant phantom sword of its element to cleave a wide arc far out ({v2})",
    chanceOnAttackFor7: "{v} chance on attack for a giant phantom hammer of its element to slam down out in front, knocking monsters far back ({v2})",
    chanceOnAttackFor8: "{v} chance on attack for a giant spear of its element to stab out twice as far and wide ({v2})",
    chanceOnAttackFor9: "{v} chance on attack for a giant glaive of its element to cleave much further out ({v2})",
    chanceASlamIs: "{v} chance a slam is followed at once by a second slam of the hammer's element ({v2})",
    chanceOnAttackTo4: "{v} chance on attack to throw a big dagger of its element that pierces everything in its path ({v2})",
    chanceEachThrownDagger: "{v} chance each thrown dagger explodes where it hits, in its element ({v2} to everything around)",
    chanceOnAttackTo5: "{v} chance on attack to spin, hitting everything all the way around and drawing monsters in ({v2})",
    chanceToStrikeA: "{v} chance to strike a monster that reaches the wearer with a critical hit first ({v2}); if it dies, no stun",
    damageToMonstersBelow: "+{v} damage to monsters below {v2}% HP, and each hit has {v3} chance to finish one off (not Guardians)",
    chanceASlamCracks: "{v} chance a slam cracks the ground in a line, the fissure hurting monsters on it every {fissureTick} seconds for {fissureLife} seconds ({v2})",
    eachThrustInA: "each thrust in a row at the same monster hits +{v} harder (up to {momentumMax} times); a new target starts over",
    chanceAKillGives: "{v} chance a kill gives +{v2} attack speed for {frenzyTime} seconds (or, while stunned, takes {stunCut}s off the stun)",
    theFirstShotOf: "the first shot of each magazine deals +{v} damage",
    theLastShotOf: "the last shot of each magazine deals +{v} damage",
    chanceEachShotExplodes: "{v} chance each shot explodes where it hits ({v2} to everything around)",
    chanceAnArrowIs: "{v} chance an arrow is charged with the bow's element, bursting with its own effect where it hits ({v2}): Fire explodes, Frost shatters into shards, Acid pools, Poison spreads a plague, Lightning chains, Radiant flares, Arcane splits, Decay raises the dead, Void pulls them in, Physical barbs make them bleed",
    chanceAnArrowExplodes: "{v} chance an arrow explodes where it hits ({v2} to everything around)",
    chanceAShotEmpties: "{v} chance a shot empties the rest of the magazine at once, in a quick spray",
    shotsDealMoreDamage: "shots deal more damage the closer the monster is (up to +{v} right up close)",
    aShotPiercesOne: "a shot pierces one more monster for every monster it kills",
    critChanceForEvery: "+{v} crit chance for every second since the last reload (up to +{v2})",
    chanceABoltThat: "{v} chance a bolt that misses bounces once toward the nearest monster",
    chanceABoltSlows: "{v} chance a bolt slows the monster it hits to half speed for {v2} seconds",
    chanceToLooseA: "{v} chance to loose a second arrow at another monster nearby",
    eachKillGivesAttack: "each kill gives +{v} attack speed (up to {quickDrawMax} times), fading {quickDrawTime}s after the last kill",
    chanceAnArrowArcs: "{v} chance an arrow arcs up and comes down as a rain of {rainArrows} arrows around its target ({v2} each)",
    chanceAnArrowMarks: "{v} chance an arrow marks the monster: every Hunter deals +{v2} damage to it for {markTime} seconds",
    chanceABoltPins: "{v} chance a bolt pins the monster in place for {v2} seconds (not Guardians)",
    chanceABoltDrags: "{v} chance a bolt drags the monster part of the way back toward the Hunter, away from the others (not Guardians)",
    divineModification: "Divine Modification",
    chanceABlockedHit: "{v} chance a blocked hit blasts everything nearby ({v2})",
}, { vars: { v: "pct(c)", c: "c", s: "c === 1 ? '' : 's'", v2: "dmg(p, t)", v3: "pct(c)", fissureTick: "MELEE_ARTS.fissureTick", fissureLife: "MELEE_ARTS.fissureLife", momentumMax: "MELEE_ARTS.momentumMax", frenzyTime: "MELEE_ARTS.frenzyTime", stunCut: "MELEE_ARTS.stunCut", quickDrawMax: "MELEE_ARTS.quickDrawMax", quickDrawTime: "MELEE_ARTS.quickDrawTime", rainArrows: "MELEE_ARTS.rainArrows", markTime: "MELEE_ARTS.markTime" }, label: 'Text' });
section(Gametext, 'game.describeEffect', "Describe effect (describeEffect)", {
    thornsMonstersThatReach: "Thorns: monsters that reach you take {dmg} damage.",
    shieldBurstEachBlock: "Shield burst: each block blasts {dmg} damage at everything nearby.",
    evasionChanceToSlip: "Evasion: {v}% chance to slip past a monster that reaches you, without being stunned or using a shield (and Flurry with your next attack).",
    pulseEverySecondsA: "Pulse: every {cooldown} seconds, a burst of {dmg} damage around you.",
    everySecondsSummonsS: "Every {cooldown} seconds, summons {count} {name} ({v} {v2}) that charge through the monsters for {duration} seconds, {v3} every one they pass for {dmg} damage.",
    waveMeleeAttacksHave: "Wave: melee attacks have a {v}% chance to send out a wave of {dmg} damage.",
    lightningStrikeEverySeconds: "Lightning strike: every {cooldown} seconds, lightning strikes {targets} monsters for {dmg} damage.",
    chillAuraMonstersNear: "Chill aura: monsters near you move at half speed.",
    damage: "{v}: {v2} ({dmg} damage)",
    everySecondsDamage: "{v}: every {cooldown} seconds, {v2} ({dmg} damage).",
    potionEverySecondsGain: "Potion: every {cooldown} seconds, gain {v} for {duration} seconds.",
}, { vars: { dmg: "dmg", v: "Math.round(effectChance(e, stars, def) * 100)", cooldown: "e.cooldown", count: "e.count", name: "e.name", v2: "SUMMON_TYPES[e.type].name", duration: "e.duration", v3: "SUMMON_TYPES[e.type].verb", targets: "e.targets" }, label: 'Text' });
section(Gametext, 'game.attunedName', "An attuned weapon's name, by damage type", {
    fire: "Burning {weapon}",
    frost: "Frozen {weapon}",
    lightning: "Charged {weapon}",
    radiant: "Holy {weapon}",
    arcane: "Mystic {weapon}",
    acid: "Corrosive {weapon}",
    poison: "Venomous {weapon}",
    decay: "Withering {weapon}",
    void: "Voidbound {weapon}",
}, { vars: { weapon: "the weapon's own name" }, label: 'Text' });
section(Gametext, 'game.ITEMS_describe', "Items · describe (ITEMS_describe)", {
    t2hOfflineTime: "+2h offline time",
    t1hOfflineTime: "+1h offline time",
    unlocksRegression: "Unlocks Regression",
    totem: "Defeat the Guardian of {area} to charge it. While it stands, the monsters there have the health and gold of your newest area. Only one Totem can stand at a time, and it crumbles once its charge runs out.",
    attunement: "Lets you attune a weapon to {type}: all its damage becomes {type}. Tap a weapon in Equipment to attune it, and change it back whenever you like.",
    totemUnbound: "Defeat the Unbound Guardian of {area} to charge it. While it stands, the monsters there have the health and gold of your newest Unbound area. Only one Totem can stand at a time, and it crumbles once its charge runs out.",
}, { vars: { area: "areaDef(area).name", type: "a damage type's name" }, label: 'Text' });
section(Gametext, 'game.EXPERT_BUFFS_pick', "Expert · buffs · pick (EXPERT_BUFFS_pick)", {
    selectAMonsterAs: "Select a monster as the target. All kills against this monster are counted twice for Item Prestige feats.",
    selectAnAreaAs: "Select an area as the target. Every kill there has a {v}% chance to count twice for Item Prestige kill feats.",
    selectAMonsterAs2: "Select a monster as the target. Each kill against it has a {v}% chance of double gold and materials.",
    selectAGuardianYou: "Select a Guardian you have beaten. Wilhelm slays it on his own: its gold, materials and piece drop at once, and it counts toward every Item Prestige feat that asks for that Guardian.",
}, { vars: { v: "Math.round(EXPERT_HYMN_DOUBLE * Math.max(1, n) * 100)" }, label: 'Text' });
section(Gametext, 'game.EXPERT_BUFFS_desc', "Expert · buffs · desc (EXPERT_BUFFS_desc)", {
    theMonsterYouMark: "The monster you mark: each kill counts twice toward Item Prestige kill feats.",
    inTheAreaYou: "In the area you choose: every kill has a {v}% chance to count twice toward Item Prestige kill feats.",
    goldMonstersAppearAs: "Gold monsters appear ×{v} as often, in every area.",
    theMonsterYouChoose: "The monster you choose: each kill has a {v}% chance of double gold and materials.",
    wilhelmSlaysAGuardian: "Wilhelm slays a Guardian you have beaten (the one you choose) on his own: its gold, materials and piece drop at once, and it counts toward every Item Prestige feat that asks for that Guardian, worn or not.",
    theForgeBlessingCharges: "The Forge Blessing charges this play earns are Immaculate (gold on the bar): each rolls one more time for a perfect Refine.",
    theRuneBlessingCharges: "The Rune Blessing charges this play earns are Immaculate (gold on the bar): each rolls one more time for a perfect Enchant.",
    eachChargeYourNext: "Each charge: your next Guardian kill counts ×{eXPERT_GIANT_MULT}, in gold, materials and kills.",
    eachChargeYourNext2: "Each charge: your next star upgrade costs {v}% (gold and materials).",
    eachUpgradeOrModification: "Each upgrade or modification spends a charge, with a {v}% chance it costs nothing.",
    eachChargeTriplesThe: "Each charge triples the gold and materials of an hour of your next time away (before Stardust doubles the next).",
}, { vars: { v: "Math.round(EXPERT_HYMN_DOUBLE * n * 100)", eXPERT_GIANT_MULT: "EXPERT_GIANT_MULT" }, label: 'Text' });
section(Gametext, 'game.areaTag', "Under an Unbound area's name (areaTag)", {
    unbound: "Unbound",
    bound: "Bound",
}, { label: 'Text' });
section(Gametext, 'game.unboundAreaDef', "Unbound area def (unboundAreaDef)", {
    bound: "Bound {name}",
    unbound: "Unbound {name}",
}, { vars: { name: "base.name" }, label: 'Text' });

// ---- Battle words, the look editor, Item Prestige and titles (field.ts, mainLook.ts, prestigeText.ts, prestige.ts, game.ts) ----

section("Game text", 'field.POTION_WORD', "Potion word (POTION_WORD)", {
    might: "MIGHT!",
    haste: "HASTE!",
    farsight: "FARSIGHT!",
    keen: "KEEN!",
    steady: "STEADY!",
    shielded: "SHIELDED!",
    greed: "GREED!",
    fortune: "FORTUNE!",
    surge: "SURGE!",
    pierce: "PIERCE!",
    quicken: "QUICKEN!",
    fury: "FURY!",
    fester: "FESTER!",
    empower: "EMPOWER!",
    afflict: "AFFLICT!",
    trueAim: "TRUE AIM!",
    hotShot: "HOT SHOT!",
    brawn: "BRAWN!",
    arcana: "ARCANA!",
    heave: "HEAVE!",
    flurry: "FLURRY!",
    rally: "RALLY!",
}, { label: 'Text' });
section("Game text", 'field.rise', "Rise (rise)", {
    rises: "RISES!",
}, { label: 'Text' });
section("Game text", 'field.stepMove', "Step move (stepMove)", {
    charge: "CHARGE!",
}, { label: 'Text' });
section("Game text", 'field.runDice', "Run dice (runDice)", {
    snakeEyes: "SNAKE EYES",
    jackpot: "JACKPOT!",
    doubles: "{total}! DOUBLES",
}, { vars: { total: "total" }, label: 'Text' });
section("Game text", 'field.counterCooldowns', "Counter cooldowns (counterCooldowns)", {
    sSoundWave: "{name}'s Sound Wave",
    sHolySpear: "{name}'s Holy Spear",
}, { vars: { name: "def.name" }, label: 'Text' });
section("Game text", 'field.cooldowns', "Cooldowns (cooldowns)", {
    flameBurst: "Flame Burst",
    frostNova: "Frost Nova",
    meltingMiasma: "Melting Miasma",
    divine: "{owner}{name} (Divine){held}",
    autoUseOffTap: ": auto use off, tap to use once charged",
    goesOffByItself: ": goes off by itself once charged",
}, { vars: { owner: "owner", name: "d.dv.name", held: "held ? ': auto use off, tap to use once charged' : ': goes off by itself once ch" }, label: 'Text' });
section("Game text", 'field.weaponStatus', "Weapon status (weaponStatus)", {
    summoning: "SUMMONING!",
    recharging: "RECHARGING!",
    reloading: "RELOADING!",
}, { label: 'Text' });
section("Game text", 'field.extraShots', "Extra shots (extraShots)", {
    fan: "FAN!",
}, { label: 'Text' });
section("Game text", 'field.runSummonAbility', "Run summon ability (runSummonAbility)", {
    snatched: "Snatched!",
}, { label: 'Text' });
section("Game text", 'field.valkyrieWard', "Valkyrie ward (valkyrieWard)", {
    guarded: "Guarded!",
}, { label: 'Text' });
section("Game text", 'field.slain', "Slain (slain)", {
    gold: "×{gOLDEN_GOLD} GOLD!",
    bust: "BUST",
}, { vars: { gOLDEN_GOLD: "GOLDEN_GOLD" }, label: 'Text' });
section("Game text", 'field.landDivine', "Land divine (landDivine)", {
    minOfEarnings: "+{v} min of earnings",
}, { vars: { v: "Math.round(ef.sec / 60)" }, label: 'Text' });
section("Game text", 'mainLook.LOOK_CLASSES', "Look classes (LOOK_CLASSES)", {
    warrior: "Warrior",
    mage: "Mage",
    archer: "Archer",
}, { label: 'Text' });
section("Game text", 'mainLook.SKIN_TONES', "Skin tones (SKIN_TONES)", {
    tone1: "Tone 1",
    tone2: "Tone 2",
    tone3: "Tone 3",
    tone4: "Tone 4",
    tone5: "Tone 5",
    tone6: "Tone 6",
    tone7: "Tone 7",
    tone8: "Tone 8",
}, { label: 'Text' });
section("Game text", 'mainLook.EYE_COLORS', "Eye colors (EYE_COLORS)", {
    blue: "Blue",
    sky: "Sky",
    green: "Green",
    hazel: "Hazel",
    amber: "Amber",
    brown: "Brown",
    dark: "Dark",
    grey: "Grey",
    violet: "Violet",
    red: "Red",
}, { label: 'Text' });
section("Game text", 'mainLook.HAIR_COLORS', "Hair colors (HAIR_COLORS)", {
    natural: "Natural",
    black: "Black",
    darkBrown: "Dark brown",
    brown: "Brown",
    auburn: "Auburn",
    ginger: "Ginger",
    blonde: "Blonde",
    platinum: "Platinum",
    white: "White",
    grey: "Grey",
    red: "Red",
    pink: "Pink",
    purple: "Purple",
    blue: "Blue",
    green: "Green",
}, { label: 'Text' });
section("Game text", 'prestigeText.prestigeFeatText', "Prestige feat text (prestigeFeatText)", {
    the: "the {item}",
    withEquipped: "with {it} equipped",
    regressTimes: "Regress {count} times",
    defeatInThe: "Defeat {v} {who} in the {areaDef} {worn}",
    playTimes: "Play {v} {v2} times",
    earnStarsIn: "Earn {v} stars in {v2}",
    scorePointsInAll: "Score {v} points in all in {v2}",
    defeatGoldMonstersIn: "Defeat {v} gold monsters in the {areaDef} {worn}",
    winSwarmsOrGuardian: "Win {v} swarms or Guardian fights in the {areaDef} without being stunned, {worn}",
    slayTheTheS: "Slay the {enemyDef}, the {areaDef}'s Guardian, {v} times {worn} (each Hunter wearing one in the fight counts)",
    landHitsOfA: "Land {v} hits of {mult}× a monster's health or more {worn}",
    hitOrMoreMonsters: "Hit {targets} or more monsters with one attack {v} times {worn}",
    defeatMonsters: "Defeat {v} {v2} monsters {worn}",
    causeStatusEffects: "Cause {v} {v2} ({v3} status effects) {worn}",
    defeatMonstersInThe: "Defeat {v} monsters in the {areaDef} on each of {hunters} different Hunters {worn}",
    keepOnAHunter: "Keep {it} on a Hunter stationed away from you for {v} hours in all",
    defeatMonstersInThe2: "Defeat {v} monsters in the {areaDef} with the whole {name} ({v2}) equipped on one Hunter",
    takeTo5With: "Take {it} to 5★ with a perfect modifier in every slot",
    salvage: "Salvage {v} {v2}",
    gatherAcrossEveryRun: "Gather {v} {materialDef} across every run",
    wearItsUnboundCopy: "Wear {it} (its Unbound copy) through {count} Regressions",
}, { vars: { item: "item", it: "it", count: "f.count", v: "bigText(f.count)", who: "who", areaDef: "areaDef(f.area).name", worn: "worn", v2: "bigText(f.count)", enemyDef: "enemyDef(GUARDIAN_ENEMY[f.area]).name", mult: "f.mult", targets: "f.targets", v3: "DAMAGE_TYPES[f.dtype].name", hunters: "f.hunters", name: "set?.name ?? 'set'", materialDef: "materialDef(f.material).name" }, label: 'Text' });
section("Game text", 'prestigeText.STAT_WORDS', "Stat words (STAT_WORDS)", {
    critChance: "crit chance",
    critDamage: "crit damage",
    attackSpeed: "attack speed",
    areaSize: "area size",
    abilityPower: "ability power",
    effectDuration: "effect duration",
    cooldownSpeed: "cooldown speed",
    statusEffectChance: "status effect chance",
    meleeDamage: "melee damage",
    bowAndCrossbowDamage: "bow and crossbow damage",
    gunDamage: "gun damage",
    magicDamage: "magic damage",
    gold: "gold",
    damage: "damage",
    knockback: "knockback",
}, { label: 'Text' });
section("Game text", 'prestigeText.GROUP_WORDS', "Group words (GROUP_WORDS)", {
    bowsAndCrossbows: "bows and crossbows",
    meleeWeapons: "melee weapons",
    magicWeapons: "magic weapons",
    guns: "guns",
    armorPieces: "{v} pieces",
}, { label: 'Text' });
section("Game text", 'game.hunterName', "Hunter names with titles", {
    titled: "{name} the {title}",
    title: "the {title}",
    titleLevel: "the {title} · Lv {lv}",
}, { label: 'Text' });
section("Game text", 'game.hitText', "Weapon damage", {
    damage: "{v} damage",
    baseDamage: "{v} base damage",
}, { label: 'Text' });
section("Game text", 'prestigeText.prestigeBonusText', "Prestige bonus text (prestigeBonusText)", {
    dealDamage: "{v} deal +{v2} damage",
    giveMoreOfTheir: "{v} give +{v2} more of their stats",
    rangedDamage: " ranged damage",
    stunTime: "−{v} stun time",
    range: "+{v} range",
    with: "with {v}",
    in: "in {v}",
    allHunters: "All Hunters: {what}",
}, { vars: { v: "pluralOf(WEAPON_CLASSES[b.cls].name)", v2: "pctText(b.v)", what: "what" }, label: 'Text' });
section("Game text", 'prestige.PRESTIGE_SETS', "Prestige sets (PRESTIGE_SETS)", {
    boneSet: "Bone set",
    boneKnightSet: "Bone Knight set",
    gloomSet: "Gloom set",
    emberSet: "Ember set",
    mithrilSet: "Mithril set",
    frostboundSet: "Frostbound set",
    ascendantSet: "Ascendant set",
    valkyrieSet: "Valkyrie set",
    meteorSet: "Meteor set",
    voidSet: "Void set",
}, { label: 'Text' });
section("Game text", 'game.titleOf', "Title of (titleOf)", {
    slayer: "Slayer",
    hunter: "Hunter",
}, { label: 'Text' });
section("Game text", 'prestigeText.bigText', 'Big numbers in feats (bigText)', {
    million: '{v} million',
    millionOne: '{v} million',
    millionOf: '{v} million',
    millionOneOf: '{v} million',
}, { vars: { v: 'millions, e.g. 7.5 (One: exactly 1; Of: with a noun after it, "10 million Green Slimes")' } });
section("Game text", 'prestigeText.words', 'Words in Item Prestige feats', { monsters: 'monsters', golems: 'golems', or: 'or', set: 'set' });
section("Game text", 'game.perkLine', 'Perk line (perkLine): turrets', { turret: '{v} turret', turrets: '{v} turrets' });
