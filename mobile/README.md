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

## Daily challenge leaderboard (Google Play Games, optional)

The daily challenge works without this: each player's best scores are kept on their own device. Once you set up Play Games, the Android app also sends each daily score to a Google Play leaderboard and shows a **Leaderboard** button. The web, itch and desktop builds never show it.

The leaderboard opens on its **Today** view. Google resets daily leaderboards at midnight Pacific time, so the game changes its daily pond at the same moment and the two always match.

One-time setup in [Play Console](https://play.google.com/console) (the app must already exist there):

1. Open the app, then **Grow users > Play Games Services > Setup and management > Configuration**. Choose "No, my game doesn't use Google APIs", give it the name Grocel, and create it.
2. Under **Credentials**, add an Android credential: package `com.biospyro.grocel`, and the SHA-1 of the **app signing key** (Play Console > Test and release > App integrity > App signing). Add a second credential with your **upload key** SHA-1 too, so builds you install yourself can sign in (`keytool -list -v -keystore grocel-upload.jks -alias upload`).
3. Under **Leaderboards**, create one: name "Daily challenge", score format Numeric, ordering **Larger is better**, no decimals. Leave limits empty.
4. Copy two ids into `mobile/android/app/src/main/res/values/games.xml`:
   - `game_services_project_id`: the numeric **Project ID** at the top of the Configuration page.
   - `leaderboard_daily`: the leaderboard's id (starts with `Cgk`).
5. Add yourself under **Testers** and publish the Play Games configuration (**Review and publish**). Until it is published, only testers can sign in.

Commit `games.xml` and the next build has the leaderboard. Leaving either id empty keeps Play Games switched off, so the app never asks players to sign in.

## Notes

- three.js is bundled, so the game runs offline. The Google fonts load when online and fall back to system fonts offline.
- The app is landscape only, full screen, and keeps the screen on while open.
- The Android Back button works like Esc (closes menus, opens the pause menu) and closes the app from the start screen.
- `icon/render.js` redraws the launcher icons, splash screens and the Play Store icon and feature graphic (in `icon/store/`).
