/**
 * Each accessory without a role of its own (ACC_TYPES) still has a type, from the Item Forge: a tag naming what
 * it leans toward (TRINKET_TYPES). Tags only: a type changes no stats.
 */
import type { TrinketType } from './balance';

export const TRINKETS: Record<TrinketType, string[]> = {
  belt: [
    'goldTooth', 'satchel', 'ropeBelt', 'regalSash', 'gravediggerBelt', 'cryptKey', 'stringBelt', 'abyssPearl',
    'umbralBelt', 'minersLamp', 'minersBelt', 'prospectorPick', 'venomBelt', 'coldsteelBelt', 'summitCharm',
    'skysteelBelt', 'cloudPurse', 'titanBelt', 'opalBelt', 'stardustPouch', 'mitePouch', 'adamantBelt',
    'brokenHourglass', 'soulBelt',
  ],
  ring: [
    'soulRing', 'dewdropRing', 'boneCharm', 'marionetteRing', 'boneSignet', 'deathMask', 'eldritchRing',
    'watcherRing', 'cinderRing', 'quartzRing', 'mithrilBand', 'cobaltBand', 'frostRing', 'aquamarineRing',
    'skystoneRing', 'featherRing', 'thunderRing', 'opalRing', 'starRing', 'constellationCharm', 'meteorRing',
    'voidRing', 'prismRing',
  ],
  bracers: [
    'twigBracers', 'thornBracers', 'batwingBracers', 'wrappedBracers', 'bandolier', 'gloomsilkGloves', 'clawBracers',
    'chitinBracer', 'emberBracers', 'scaleBracers', 'furGloves', 'frostBracers', 'featherCharm', 'skystoneBracers',
    'stormCharm', 'thunderBracers', 'cometTail', 'meteorBracers', 'chimeraHeart', 'shadeBracers',
  ],
  charm: [
    'fangTalisman', 'slimeVial', 'rootCharm', 'golemRune', 'cultistMark', 'wardstone', 'hauntWard', 'demonHorn',
    'dragonscaleCharm', 'spiritWard', 'dragonTooth', 'griffinTalon', 'skyWard', 'knightsCrest', 'cloudJellyLocket',
    'starforgedRune', 'starfallWard', 'lichward', 'voidSigil',
    'sparkCharm', 'crossboneCharm', 'jailerCharm', 'coffinNail', 'gloopCharm', 'nightfangCharm',
    'impCharm', 'nightshadeCharm', 'moltenCharm', 'cinderpeltCharm', 'chainlinkCharm', 'flamestoneCharm',
    'duelistCharm', 'broodCharm', 'skullCharm', 'morelCharm', 'icegelCharm', 'antlerCharm',
    'pentacleCharm', 'icicleCharm', 'archerCharm', 'edelweissCharm', 'wyrmeyeCharm', 'gargoyleCharm',
    'tentacleCharm', 'dropletCharm', 'ribcageCharm', 'infernalCharm', 'galestoneCharm', 'pilgrimCharm',
    'cloudbloomCharm', 'colossusCharm', 'evilEyeCharm', 'bonehandCharm', 'horseshoeCharm', 'brimstoneCharm',
    'thunderbloomCharm', 'stormdrakeCharm', 'stormforgedCharm', 'mawCharm', 'starjellyCharm', 'foxtailCharm',
    'grimCharm', 'demonstarCharm', 'stargazerCharm', 'starbloomCharm', 'drakehornCharm', 'starspawnCharm',
    'oozeCharm', 'chimeraCharm', 'riftshardCharm', 'usurperCharm', 'voidbloomCharm', 'voidwyrmCharm',
    'obsidianCharm', 'mimicCharm',
  ],
  cloak: [
    'emberOrb', 'frostCharm', 'mossCloak', 'graveLantern', 'mourningCloak', 'featherCowl', 'gloomHood', 'ashCloak',
    'dragonhideCloak', 'wyrmCrest', 'ectoLantern', 'glacierCloak', 'windCloak', 'stormCloak', 'meteorCore',
    'nebulaCloak', 'riftCloak',
  ],
  crown: [
    'flameBrand', 'calciumCirclet', 'watcherCirclet', 'soulforgedCrown', 'winterCrown', 'ascendantCirclet',
    'featherCrown', 'thunderlordCrown', 'cosmicCrown', 'soulAmulet',
  ],
  amulet: [
    'thunderTotem', 'bloodPendant', 'wispLantern', 'topazAmulet', 'venomNecklace', 'sapphireAmulet',
    'orichalcumTorque', 'stormstoneAmulet', 'starAmulet', 'eclipseAmulet',
  ],
  helmet: [
    'leatherCap', 'hornedHelm', 'boneHelm', 'cryptHelm', 'shadowVisor', 'demonHelm', 'cobaltHelm', 'snowflakeBrooch',
    'furHood', 'plumedHelm', 'stormHelm', 'starHelm', 'voidHelm', 'timeEaterCrown',
  ],
  lens: [
    'hawkeyeLens', 'eyeAmulet', 'eagleEye', 'lightningRod', 'astrolabe', 'riftCompass', 'horrorEye',
  ],
  instrument: [
    'puppetDoll', 'duskmothFlute', 'impGong', 'koboldDrum', 'frostfangHorn', 'griffinCall', 'valkyrieHorn',
    'cometChime', 'shadeBell',
  ],
  potion: [
    'slimeTonic', 'sapBrew', 'luckyBrew', 'pixieDraught', 'sporeElixir', 'dewdropDraught', 'bloodTonic',
    'wraithDraught', 'nightwingDraught', 'graveDust', 'embalmerTonic', 'mummyBrew', 'eyeDrops', 'nightTonic',
    'umbralElixir', 'fireTonic', 'brimstoneDraught', 'hellfireTincture', 'antivenom', 'miningDraught', 'cobaltTonic',
    'frostTonic', 'ectoDraught', 'glacierElixir', 'cloudTonic', 'summitDraught', 'skywardDraught', 'stormTonic',
    'galeDraught', 'thunderBrew', 'stardustTonic', 'cometDraught', 'nebulaElixir', 'voidTonic', 'soulDraught',
    'shadeDraught',
  ],
};
