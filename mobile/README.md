# Grocel for Android

The Android app wraps the same `index.html` as the web game with [Capacitor](https://capacitorjs.com). Package id: `com.biospyro.grocel`.

## Getting a build

Every pull request that touches the game, and every `v*` tag, runs the **Android build** workflow. Open the run in the Actions tab and download the `grocel-android` artifact. It holds:

- `app-release.aab`: the App Bundle you upload to Google Play.
- `app-debug.apk`: a test build you can install straight onto your own phone (allow "install unknown apps").

Each run numbers the build (versionCode) with the workflow run number, so every upload is higher than the last, as Google Play requires.

## Signing for Google Play (one time)

Google Play only accepts a signed `.aab`. Use **Play App Signing** (the default): Google keeps the real app key, and you keep an *upload key*.

1. Make the upload key on your own computer (Java's `keytool` comes with Android Studio or any JDK):

   ```
   keytool -genkeypair -v -keystore grocel-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```

   Keep `grocel-upload.jks` and its passwords somewhere safe (a password manager). Never commit it. If you lose it, Google can reset the upload key, but it takes a few days.

2. In GitHub, open the repo's **Settings > Secrets and variables > Actions** and add four secrets:

   | Secret | Value |
   | --- | --- |
   | `ANDROID_KEYSTORE_BASE64` | the file encoded as text: `base64 -w0 grocel-upload.jks` (Mac: `base64 -i grocel-upload.jks`) |
   | `ANDROID_KEYSTORE_PASSWORD` | the keystore password |
   | `ANDROID_KEY_ALIAS` | `upload` |
   | `ANDROID_KEY_PASSWORD` | the key password |

3. Run the workflow again (Actions > Android build > Run workflow). The `.aab` is now signed with your upload key and ready for Play Console.

Without these secrets the workflow still builds, but the `.aab` is unsigned and Google Play will refuse it.

## Building on your own computer

Needs Node 22, JDK 21 and Android Studio.

```
cd mobile
npm ci
npm run sync          # copies ../index.html into the app
npx cap open android  # opens Android Studio; press Run to try it on a phone or emulator
```

## Trophies and Play Games achievements

The game has its own trophies: one for each level (10 ponds, 5 ocean habitats) once every species there is identified (its field card unlocked, bosses included), plus three for collections. They work everywhere (web, desktop, Android) and are saved on the device with the rest of the game.

In the Android app each trophy can also unlock a Google Play Games achievement. That stays switched off until you fill in the ids below, so builds work fine before then.

### One-time setup (after your Play developer account is ready)

1. In Play Console, open the Grocel app, then **Grow users > Play Games Services > Setup and management > Configuration**. Choose "No, my game doesn't use Google APIs", name it Grocel, and create it.
2. Under **Credentials**, add an Android credential for package `com.biospyro.grocel`. Use the SHA-1 of the **app signing key** (Play Console > Test and release > App integrity). Add a second one with the SHA-1 of your upload key if you want debug or side-loaded builds to sign in too.
3. Under **Achievements**, create these 22, in this order. Use the names exactly as written, because the game finds each one by name. The icons are ready in `mobile/achievements/` (512 x 512 PNG). Points must add up to 1,000 or less (this table uses 990).

| Name | Description | Tier | Points | Resource name | Icon |
| --- | --- | --- | --- | --- | --- |
| Sunny Shallows surveyed | Identify every species in Pond 1: Sunny Shallows (17 species, bosses included). | Bronze | 10 | `achievement_sunny_shallows_surveyed` | `achievements/sunny_shallows_surveyed.png` |
| Lily Pad Cove surveyed | Identify every species in Pond 2: Lily Pad Cove (9 species, bosses included). | Bronze | 10 | `achievement_lily_pad_cove_surveyed` | `achievements/lily_pad_cove_surveyed.png` |
| Mossy Creek surveyed | Identify every species in Pond 3: Mossy Creek (10 species, bosses included). | Bronze | 10 | `achievement_mossy_creek_surveyed` | `achievements/mossy_creek_surveyed.png` |
| Moonlit Marsh surveyed | Identify every species in Pond 4: Moonlit Marsh (11 species, bosses included). | Bronze | 10 | `achievement_moonlit_marsh_surveyed` | `achievements/moonlit_marsh_surveyed.png` |
| Green Bloom surveyed | Identify every species in Pond 5: Green Bloom (12 species, bosses included). | Bronze | 10 | `achievement_green_bloom_surveyed` | `achievements/green_bloom_surveyed.png` |
| Leaf Litter Hollow surveyed | Identify every species in Pond 6: Leaf Litter Hollow (11 species, bosses included). | Silver | 30 | `achievement_leaf_litter_hollow_surveyed` | `achievements/leaf_litter_hollow_surveyed.png` |
| Iron Spring surveyed | Identify every species in Pond 7: Iron Spring (9 species, bosses included). | Silver | 30 | `achievement_iron_spring_surveyed` | `achievements/iron_spring_surveyed.png` |
| Stonewort Meadow surveyed | Identify every species in Pond 8: Stonewort Meadow (12 species, bosses included). | Silver | 30 | `achievement_stonewort_meadow_surveyed` | `achievements/stonewort_meadow_surveyed.png` |
| Eelgrass Channel surveyed | Identify every species in Pond 9: Eelgrass Channel (14 species, bosses included). | Silver | 30 | `achievement_eelgrass_channel_surveyed` | `achievements/eelgrass_channel_surveyed.png` |
| Crayfish Burrow surveyed | Identify every species in Pond 10: Crayfish Burrow (9 species, bosses included). | Silver | 30 | `achievement_crayfish_burrow_surveyed` | `achievements/crayfish_burrow_surveyed.png` |
| Rocky Tide Pool surveyed | Identify every species in Ocean 1: Rocky Tide Pool (11 species, bosses included). | Gold | 80 | `achievement_rocky_tide_pool_surveyed` | `achievements/rocky_tide_pool_surveyed.png` |
| Sponge Garden Reef surveyed | Identify every species in Ocean 2: Sponge Garden Reef (11 species, bosses included). | Gold | 80 | `achievement_sponge_garden_reef_surveyed` | `achievements/sponge_garden_reef_surveyed.png` |
| Coral Lagoon surveyed | Identify every species in Ocean 3: Coral Lagoon (12 species, bosses included). | Gold | 80 | `achievement_coral_lagoon_surveyed` | `achievements/coral_lagoon_surveyed.png` |
| Irukandji Shallows surveyed | Identify every species in Ocean 4: Irukandji Shallows (11 species, bosses included). | Gold | 80 | `achievement_irukandji_shallows_surveyed` | `achievements/irukandji_shallows_surveyed.png` |
| Cuttlefish Reef surveyed | Identify every species in Ocean 5: Cuttlefish Reef (10 species, bosses included). | Gold | 80 | `achievement_cuttlefish_reef_surveyed` | `achievements/cuttlefish_reef_surveyed.png` |
| Freshwater naturalist | Survey all 10 ponds to 100%. | Gold | 100 | `achievement_freshwater_naturalist` | `achievements/freshwater_naturalist.png` |
| Marine biologist | Survey all 5 ocean habitats to 100%. | Gold | 100 | `achievement_marine_biologist` | `achievements/marine_biologist.png` |
| First boss down | Beat your first boss. | Bronze | 10 | `achievement_first_boss_down` | `achievements/first_boss_down.png` |
| Boss hunter | Beat 10 bosses (substratum bosses count). | Silver | 20 | `achievement_boss_hunter` | `achievements/boss_hunter.png` |
| Animal at last | Evolve into a Hydra. | Silver | 20 | `achievement_animal_at_last` | `achievements/animal_at_last.png` |
| Out of the ponds | Beat the pond 10 boss. | Gold | 40 | `achievement_out_of_the_ponds` | `achievements/out_of_the_ponds.png` |
| Master naturalist | Earn every other trophy. | Platinum | 100 | `achievement_master_naturalist` | `achievements/master_naturalist.png` |

4. Back on the Achievements page, click **Get resources**. It shows an XML file with lines like `<string name="app_id">1234567890</string>` and `<string name="achievement_sunny_shallows_surveyed">CgkI...</string>`.
5. Open `mobile/android/app/src/main/res/values/games-ids.xml` (on GitHub you can edit it in the browser) and copy each id into the matching empty line. Copy only `app_id` and the `achievement_...` lines. Do not paste the whole file, because `package_name` is already defined elsewhere and the build would fail. If a resource name from Play Console differs from the table, rename the achievement or paste the id into the line that matches the trophy.
6. **Publish** the Play Games Services configuration (Play Console asks you to review it first), and add your testers' Google accounts under **Testers** while it is in testing.
7. Run the Android build again and install it. On first launch the phone signs in to Play Games by itself. Trophies already earned before this are sent to Play when the app starts, so nobody loses progress. The Trophies tab in the Field Guide gets a **Google Play achievements** button.

Nothing of this is tested on a real phone yet: the plugin code compiles in the Android build, but sign-in and unlocking can only be checked once the Play Games ids exist.

### Daily challenge leaderboard

The daily challenge works without this: each player's best scores are kept on their own device. Once you set up Play Games, the Android app also sends each daily score to a Google Play leaderboard and shows a **Leaderboard** button. The web, itch and desktop builds never show it.

The leaderboard opens on its **Today** view. Google resets daily leaderboards at midnight Pacific time, so the game changes its daily pond at the same moment and the two always match.

If you already did the achievements setup above, skip steps 1, 2 and 5 below.

1. Open the app, then **Grow users > Play Games Services > Setup and management > Configuration**. Choose "No, my game doesn't use Google APIs", give it the name Grocel, and create it.
2. Under **Credentials**, add an Android credential: package `com.biospyro.grocel`, and the SHA-1 of the **app signing key** (Play Console > Test and release > App integrity > App signing). Add a second credential with your **upload key** SHA-1 too, so builds you install yourself can sign in (`keytool -list -v -keystore grocel-upload.jks -alias upload`).
3. Under **Leaderboards**, create one: name "Daily challenge", score format Numeric, ordering **Larger is better**, no decimals. Leave limits empty.
4. Copy the ids into `mobile/android/app/src/main/res/values/games-ids.xml` (the same file the achievements use):
   - `app_id`: the numeric **Project ID** at the top of the Configuration page (the same number as `app_id` in **Get resources**).
   - `leaderboard_daily`: the leaderboard's id (starts with `Cgk`).
5. Add yourself under **Testers** and publish the Play Games configuration (**Review and publish**). Until it is published, only testers can sign in.

Commit `games-ids.xml` and the next build has the leaderboard. Leaving `leaderboard_daily` empty hides the leaderboard; leaving `app_id` empty keeps Play Games switched off entirely, so the app never asks players to sign in.

## Full-game unlock ($2.99, Google Play Billing)

The Android app is free to try: Ponds 1 and 2 (bosses, substratum, Forks 1 and 2, Field Guide cards, saves and their trophies) are free.
Pond 3 and later, Ocean New Game+, the Organism Builder and the Daily Challenge need one non-consumable in-app product.
The web and desktop builds are never gated.

- Play Console > Monetize with Play > Products > One-time products: product id `grocel_full_unlock`, $2.99, active.
- `BillingPlugin.java` (Play Billing Library 8) gives the game `queryProduct`, `purchase` and `restorePurchases`. A purchase is
  acknowledged as soon as Play reports it PURCHASED (Play refunds unacknowledged purchases after 3 days), and every
  `restorePurchases` acknowledges anything still unacknowledged.
- The game caches the unlock in localStorage `pd-unlock1` so it works offline, and asks Play again on every launch and resume.
  If Play answers "not owned" (a refund) the cache is cleared; if Play can't be reached the cache is kept.
- Settings has "Restore purchase", and so does the unlock window.
- Testing: add tester accounts under Play Console > Setup > License testing so they can buy with Google's test card for $0.
  In a browser, `index.html?demo=1` turns the gate on with a pretend store (`?demo=1&owned=1` pretends the account owns it).

## Notes

- three.js is bundled, so the game runs offline. The Google fonts load when online and fall back to system fonts offline.
- The app is landscape only, full screen, and keeps the screen on while open.
- The Android Back button works like Esc (closes menus, opens the pause menu) and closes the app from the start screen.
- `icon/render.js` redraws the launcher icons, splash screens and the Play Store icon and feature graphic (in `icon/store/`).
