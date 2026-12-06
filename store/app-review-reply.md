# App Review: information for Guideline 2.1

Apple asked for this on the first submission (Guideline 2.1, Information Needed). Paste it into the reply in App Store
Connect and into **App Review Information → Notes**, and attach the screen recording (see the end).

---

**1. Screen recording**

Attached: a recording on an iPhone running the latest iOS. It starts at launch and shows the main loop (tapping
monsters, training Hunters, crafting and equipping gear, an event and a minigame), creating an account and signing in
(Menu → Account), deleting the account (Menu → Account → Delete Account), and buying Exalted Gems and Remove Ads in the
Shop (Menu → Shop), with Restore Purchases.

**2. Purpose and audience**

Pocket Hunter is an idle RPG: the player's Hunter and a guild of recruitable Hunters fight endless monsters across
twelve areas, earning gold and materials to train Hunters, craft and upgrade gear, and take on Guardian bosses, events
and short minigames. Progress continues while the app is closed. It's a casual game for players 9 and up who enjoy
incremental and RPG games in short sessions: it gives a steady sense of progress a few minutes at a time, with deeper
systems (skill trees, gear modifiers, a prestige-style "Regression") for players who stay.

**3. How to use it**

No login or setup is needed: the game starts on first launch and saves on the device.
- Tap monsters on the battlefield; tap **Train** on the Hunters tab to grow stronger.
- **Inventory → Crafting** makes gear from monster materials; the **Bestiary** unlocks and Empowers monsters.
- The **Events** tab (it opens after a few minutes of play; an in-game pop-up says when) has swarms, Guardian
  Challenges and minigames.
- **Menu → Account** (optional): sign in with Apple, Google or an email address to back up the save in the cloud and
  appear on the minigame leaderboards. **Delete Account** is on the same screen.
- **Menu → Shop**: Exalted Gem packs, Remove Ads, and Restore Purchases.

No demo account is required; any reviewer can create one in Menu → Account with Sign in with Apple or an email address.

**4. External services**

- Firebase Authentication (Google): accounts (Sign in with Apple, Google Sign-In, email and password).
- Cloud Firestore (Google): cloud saves and the minigame leaderboards.
- Google AdMob, with Google's User Messaging Platform: optional rewarded ads, and the consent message where required.
- Apple StoreKit: In-App Purchases.
- Google Forms: the in-game Submit Feedback form (messages go only to the developer).
No AI services, data providers or other payment processors are used.

**5. Regional differences**

The game works the same in every region. The only differences: Google's ad consent message appears where the law
requires it (the EEA, the UK and Switzerland), and prices are shown in the local currency by the App Store.

**6. Regulated industries and third-party material**

The app is not in a regulated industry. Its art, music and sound effects are licensed asset packs (for example from
CraftPix), used under their commercial licences; nothing is used without permission.

**7. In-App Purchases**

- **Remove Ads** (non-consumable): no more ads, a bigger energy bar, offline gold and materials always doubled, and
  the Daily Check-in bonus without watching an ad. Restorable with Restore Purchases.
- **Exalted Gem packs** (consumable): Pouch (50), Bag (275), Chest (600), Trove (1,300), Hoard (3,500) and Vault
  (7,500) of Gems. Gems buy permanent upgrades and timed boosts in the Shop. Gems can also be earned free from Daily
  and Weekly Quests.

There are no subscriptions, loot boxes or random paid rewards: every pack gives a fixed amount.

---

## Recording checklist (on an iPhone, latest iOS)

1. Start recording (Control Center → Screen Recording), then launch Pocket Hunter from the Home Screen.
2. Play for a minute: tap monsters, open the Hunters tab and **Train**, open a Hunter's card.
3. **Inventory → Crafting**: craft something; show it in Equipment.
4. Open **Events** (if unlocked on the build you use) and start a minigame or event.
5. **Menu → Account**: create an account (Sign in with Apple, or email), show you're signed in.
6. **Menu → Shop**: buy a gem pack and Remove Ads (in a TestFlight build these are free test purchases, but Apple's
   purchase sheet still shows), then tap **Restore Purchases**.
7. **Menu → Account → Delete Account**: confirm, and show you're signed out.
8. Stop recording. Keep it under about 3 minutes; trim in Photos if needed.
