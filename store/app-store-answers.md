# App Store Connect answers

Answers for App Store Connect's forms, worked out from what the game actually does. Update them when the game starts
collecting something new (for example once real in-app purchases go in).

## URLs

| Field | Value |
| --- | --- |
| Privacy Policy URL (required) | https://variette-studios.github.io/pocket-hunter/privacy.html |
| Support URL (required) | https://variette-studios.github.io/pocket-hunter/ (the support page: contact email, FAQ, account deletion) |
| Marketing URL (optional) | https://variette-studios.github.io/pocket-hunter/ |
| Copyright | 2026 Variette Studios |
| Terms of use / EULA (optional) | https://variette-studios.github.io/pocket-hunter/terms.html (or keep Apple's standard EULA) |
| app-ads.txt (AdMob) | https://variette-studios.github.io/app-ads.txt (the root of the developer website) |

## App information

- **Name:** Pocket Hunter
- **Subtitle, promotional text, keywords, description:** see `listing.md`
- **Primary category:** Games, with the subcategories Role Playing and Casual
- **Secondary category:** Games › Action (optional)
- **Content rights:** "Yes, it contains third-party content, and I have the rights to use it." The art is licensed from CraftPix and similar packs.
- **Price:** Free

## App Privacy ("Data Types")

**Do you or your third-party partners collect data from this app?** Yes.

| Data type | Collected by | Linked to the player? | Used for tracking? | Purposes |
| --- | --- | --- | --- | --- |
| Contact Info › Email Address | Firebase sign-in (optional account) | Yes | No | App Functionality |
| Contact Info › Name | Google or Apple sign-in, when they share it | Yes | No | App Functionality |
| Identifiers › User ID | Firebase account ID | Yes | No | App Functionality |
| User Content › Gameplay Content | Cloud save; best minigame scores on the leaderboards (shown under a generated name); a copy of the save sent with Submit Feedback (optional, not linked to the account) | Yes | No | App Functionality |
| Purchases › Purchase History | Gem packs and Remove Ads, recorded in the save so nothing is granted twice | Yes | No | App Functionality |
| User Content › Other User Content | Submit Feedback message | No | No | App Functionality |
| Identifiers › Device ID | AdMob (the advertising ID, only if the player allows tracking) | Yes | **Yes** | Third-Party Advertising |
| Usage Data › Advertising Data | AdMob | Yes | **Yes** | Third-Party Advertising, Analytics |
| Usage Data › Product Interaction | AdMob | Yes | No | Third-Party Advertising, Analytics |
| Location › Coarse Location | AdMob (estimated from the IP address) | No | No | Third-Party Advertising, Analytics |
| Diagnostics › Crash Data, Performance Data, Other Diagnostic Data | AdMob SDK; device details in Submit Feedback | No | No | Analytics, App Functionality |

**Not collected:** precise location, contacts, photos, health, financial info, browsing history, search history,
sensitive info, audio.

Since tracking is used (AdMob with ATT), the label reads "Data Used to Track You: Identifiers, Usage Data." That is
expected for any app with AdMob, and it's why the game asks for tracking permission.

## Age rating questionnaire

| Question | Answer |
| --- | --- |
| Cartoon or Fantasy Violence | Frequent / Intense (slaying monsters is the whole game) |
| Realistic Violence | None |
| Prolonged Graphic or Sadistic Realistic Violence | None |
| Profanity or Crude Humor | None |
| Mature or Suggestive Themes | None |
| Horror / Fear Themes | Infrequent / Mild (graveyards, ghosts, liches in pixel art) |
| Medical or Treatment Information | None |
| Alcohol, Tobacco, or Drug Use or References | None (potions aren't drugs) |
| Simulated Gambling | None (the card minigame is solitaire-style, with no betting) |
| Sexual Content or Nudity / Graphic Sexual Content | None |
| Contests | No |
| Gambling (real money) | No |
| Loot boxes | No (gem packs are fixed amounts) |
| Unrestricted Web Access | No (links open the privacy policy in the browser, which is fine) |
| User-Generated Content / messaging / chat | No |
| Advertising | Yes |
| Parental controls / age assurance | No |

The expected rating is **9+**. Apple may show 12+ or 13+ if the violence answer counts as intense, and that's fine
for this game. Under "Made for Kids," choose **No**: a kids-category app can't use ad tracking.

## App Review information

- **Sign-in required?** No. Accounts are optional (Menu → Account) and only used for cloud saves, so no demo account is needed.
- **Account deletion:** in the app, under Menu → Account → Delete account. Apple requires this whenever accounts can be created.
- **Sign in with Apple:** offered next to Google, as Apple requires.
- **Notes for the reviewer:** "Pocket Hunter is an idle RPG. Rewarded ads are optional and appear only when the
  player taps an ad offer (Daily Check-in, energy refill, doubling offline earnings). Accounts are optional and only
  used to sync saves between devices."

## Export compliance

Already answered in the build (`ITSAppUsesNonExemptEncryption` = NO). The game only uses standard HTTPS, so App Store
Connect won't ask.
