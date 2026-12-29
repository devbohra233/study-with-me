# RienvaStudy — Android & Google Play Store Release Guide

This project is configured with **Capacitor** (`com.rienvastudy.app`) for Android deployment.

## Included Native Features
- **Fullscreen / Immersive Mode** (`@capacitor/status-bar`) during Focus Mode and fullscreen toggle
- **Keep Screen Awake** (`@capacitor-community/keep-awake`) while the timer is running or Focus Mode is active
- **Local & Push Notifications** (`@capacitor/local-notifications`, `@capacitor/push-notifications`)
- **Splash Screen & Adaptive Icons** (`@capacitor/splash-screen`, `@capacitor/assets`)
- **Offline Support** via bundled web assets + service worker (`public/sw.js`)
- **Release Optimization**: R8 minification (`minifyEnabled true`) and resource shrinking (`shrinkResources true`) enabled in `android/app/build.gradle`

## 1. Sync Web Changes to Android
```powershell
npm run android:sync
```

## 2. Generate Your Release Keystore (One Time)
Keep this file **private and backed up** (it is gitignored):
```powershell
keytool -genkey -v -keystore android/rienvastudy-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias rienvastudy
```

## 3. Create `android/keystore.properties` (Gitignored)
```properties
storeFile=rienvastudy-release.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=rienvastudy
keyPassword=YOUR_KEY_PASSWORD
```

## 4. Build Signed APK & Play Store AAB
```powershell
cd android
.\gradlew.bat assembleRelease
.\gradlew.bat bundleRelease
```
Outputs:
- **APK**: `android/app/build/outputs/apk/release/app-release.apk`
- **AAB (Google Play)**: `android/app/build/outputs/bundle/release/app-release.aab`

## 5. Remote Push Notifications (Optional)
Local session-end notifications work out of the box. For remote FCM push notifications:
1. Create a Firebase project and register Android package `com.rienvastudy.app`.
2. Download `google-services.json` into `android/app/` (gitignored).
3. Run `npm run android:sync`.

## 6. Google Play Store Submission Checklist
- Upload `app-release.aab` to Play Console (Internal testing → Production).
- Prepare app screenshots (phone + tablet), feature graphic (`1024×500`), and short/full description.
- Add your hosted Privacy Policy URL.
- Complete Data Safety and Content Rating questionnaires.
- Set Target API level matching current Play Store requirements (`targetSdkVersion` in `android/variables.gradle`).
