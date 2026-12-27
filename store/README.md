# Store listing art

Graphics for the Google Play (and later App Store) listing. They aren't part of the game build.

| Folder | What | Size |
| --- | --- | --- |
| `icon/` | App icon (the pixel sword) | 512×512 PNG |
| `feature-graphics/` | Three feature graphic options: the party with the Demon Lord behind, a graveyard battlefield, and a Hunters-vs-Guardian showdown | 1024×500 PNG |
| `feature-graphics/app-store-3840x1646.png` | The party banner redrawn for the App Store's wide artwork (`tools/store-art/app-store-banner.cjs`) | 3840×1646 PNG |
| `feature-graphics/developer-header-4096x2304.png` (and a smaller `.jpg`) | The party banner redrawn for the Google Play developer page's header (`tools/store-art/developer-header.cjs`) | 4096×2304, no transparency |
| `studio/variette-studios-icon-512.jpg` | Variette Studios' own icon, for the Google Play developer page (`tools/store-art/studio-icon.cjs`) | 512×512 JPG |
| `screenshots-stylized/` | Eight marketing screenshots: a captioned, tilted phone with a ribbon across it and the game's sprites around it | 1080×1920 PNG |
| `listing.md` | The short and full descriptions for the listing (draft) | text |
| `screenshots-ios/` | The same eight captions for the App Store, built from the plain screenshots by `tools/store-art/ios-screenshots.cjs` | 1290×2796 PNG (6.9" iPhone) |
| `screenshots-plain/` | Seventeen plain screenshots straight from the game: battlefields, Guardian fights, a swarm, gear, skills, events, the world map and six minigames | 1080×1920 PNG |

Google Play takes up to 8 phone screenshots (at least 2), each under 8 MB with a long side of at most twice the short
side. All of these fit. Captions use the game's title font (Pixelify Sans, bold) with a heavy black outline, as on the
loading screen and in the game's text.

The App Store takes up to 10 iPhone screenshots per size; one 6.9" set (1290×2796) is enough, and Apple scales it down
for smaller iPhones. The game is iPhone only, so no iPad set is needed.

## Version numbers

The app's version goes **1.0, 1.1, 1.2…**: every TestFlight build gets the next one. Before starting a TestFlight
run, `node tools/release/bump-version.mjs` steps the last number up by one in the iOS project, the Android project
and `package.json` (npm writes it as 1.1.0), and the change is committed with the build. The build number under each
version is the workflow's run number. In App Store Connect, the version page you submit must carry the same version
as the build you pick.
