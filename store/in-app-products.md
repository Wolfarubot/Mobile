# In-app products

Create these exact product IDs in **both** App Store Connect and the Google Play Console. The game asks the store
for these IDs; a product that doesn't exist (or isn't approved yet) simply can't be bought. Prices in the game come
from the store, so set them there.

| Product ID | Type | Price (USD) | Display name | Description (shown by the store) |
| --- | --- | --- | --- | --- |
| `remove_ads` | Non-consumable | $4.99 | Remove Ads | No more ads, a bigger energy bar and doubled offline earnings. |
| `gems_50` | Consumable | $0.99 | Pouch of Gems | 50 Exalted Gems. |
| `gems_275` | Consumable | $4.99 | Bag of Gems | 275 Exalted Gems (250 + 25 bonus). |
| `gems_600` | Consumable | $9.99 | Chest of Gems | 600 Exalted Gems (500 + 100 bonus). |
| `gems_1300` | Consumable | $19.99 | Trove of Gems | 1,300 Exalted Gems (1,000 + 300 bonus). |
| `gems_3500` | Consumable | $49.99 | Hoard of Gems | 3,500 Exalted Gems (2,500 + 1,000 bonus). |
| `gems_7500` | Consumable | $99.99 | Vault of Gems | 7,500 Exalted Gems (5,000 + 2,500 bonus). |

Display names are at most 35 characters on Apple (30 on Google Play), and descriptions at most 55 characters on
Apple; all of the above fit.

## App Store Connect

1. **Business → Agreements:** sign the **Paid Apps** agreement and add bank and tax details. Until it's active, no
   product loads, even in TestFlight.
2. **Your app → Monetization → In-App Purchases → +:** pick the type, then enter the Reference Name (same as the
   display name), the Product ID and the price; add an English localisation (display name + description).
3. **Review information** for each product: the screenshot `store/screenshots-ios/iap-review-shop.png` (Remove Ads)
   or `iap-review-gems.png` (gem packs), and the note: "Menu > Shop. Remove Ads is on the Shop tab; gem packs are
   on the Exalted Gems tab."
4. When you submit the app version, tick the in-app purchases in its **In-App Purchases** section so they're
   reviewed with it (Apple requires this for the first ones).
5. **Testing:** TestFlight testers buy for free with the TestFlight sandbox; nothing is charged.

## Google Play Console

1. **Settings → Payments profile:** set up the merchant account (bank and tax).
2. **Monetize → Products → One-time products → Create:** the product ID, name, description and price, then
   activate it. Remove Ads and the gem packs are all one-time products; the game itself consumes the gem packs
   after granting them, so they can be bought again.
3. Play only lists products once a bundle that includes billing has been uploaded (any testing track counts):
   upload the new release bundle from the Android workflow (built after the purchases were added).
4. **Testing:** add your Google account under **Settings → License testing**; its purchases aren't charged.
