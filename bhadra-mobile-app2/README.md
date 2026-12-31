# Apna Disposables native app

This is the release-configured native app (`in.bhadracottage.app`), with EAS
project `efcf6e28-7e42-40c4-9838-0932751c9384`. The sibling
`bhadra-mobile-app` is an earlier Expo Router prototype without the Android
release identifiers. Local release configuration does not prove which build is
currently uploaded to Google Play; inspect the testing track before releasing.

## Shared website data

The app uses `https://api.bhadracottage.in/api`, the same production backend as
the website. It does not create or connect directly to another database.
Authenticated cart, favorites, addresses, and orders use the existing session
cookie. Passwords and session tokens are not stored in AsyncStorage.

Guests have a persistent device-local cart and favorites. On sign-in, cart
merging uses a persisted operation ID so a retry cannot duplicate quantities.
An incomplete merge blocks account editing until synchronization succeeds.
Account data is cleared on sign-out or an expired session.

The active native screens are in `src/screens/CommerceScreens.js`; earlier
screen files are retained but are no longer registered in `App.js`.
Pricing uses real quantity tiers, never invented discounts. Cart quantity
inputs support a temporary empty draft and commit on blur or submit.
Checkout uses saved server addresses, terms consent, online Paytm payment, home
delivery or free store pickup. COD is disabled. Porter charges are separate; no
invented flat shipping charge or free-delivery threshold is applied. The
customer can edit quantities directly in checkout. Existing online orders can be
paid and checked inside the app; the backend payment-status endpoint is
authoritative. Check My Orders before retrying an interrupted payment.

## Google Maps setup

Address entry uses native Google Maps with a draggable exact-delivery pin and
current-location permission. Store pickup uses a fixed pin read from the backend.
Create separate Maps keys restricted for Android and iOS. Android must be
restricted to package `in.bhadracottage.app` plus the Play app-signing SHA-1;
iOS must be restricted to bundle `in.bhadracottage.app`.

Configure these values as EAS build secrets:

```text
GOOGLE_MAPS_ANDROID_API_KEY
GOOGLE_MAPS_IOS_API_KEY
```

`app.config.js` injects the keys into the native Android/iOS configuration.
Never commit either key. A new native build is required after changing these
values; Expo Go will not include the configured native Maps SDK.

## Google sign-in setup

Deploy the backend's new `/api/auth/google/native` endpoint before testing native
Google sign-in. The existing website Google challenge/nonce flow is unchanged.
The native endpoint verifies a Google-issued ID token against the existing web
client ID and retains password-proven linking for existing accounts. Browser
requests to this endpoint are rejected.

In the business-owned Google Cloud project, create an **Android OAuth client**
for `in.bhadracottage.app` using the **Google Play app-signing SHA-1** from
Play Console > App integrity. Add a separate Android client for the EAS build
certificate if testing a sideloaded APK. Do not substitute the upload
certificate for the Play app-signing certificate.

No OAuth client secret belongs in the app. The public web client ID is used by
the native Google SDK to request an ID token for the backend. A new native build
is necessary; Expo Go does not include this native module. The iOS URL-scheme
configuration must be replaced with a genuine iOS OAuth client before an iOS
release; only Android is supported by this release.

## Validation and release

Use Node.js 22. The development profile includes `expo-dev-client` and requires
an installed development build; Expo Go cannot run the native Google module.

```powershell
npm install
npm test
npm run check
npm run export:android
```

`check` checks JavaScript parsing and module resolution, not strict TypeScript
type safety. Android export validates the Metro/Hermes bundle; it is not a
signed APK/AAB or a device test.

Before a Play update, verify the current testing release, signing certificate,
account/session persistence, native Google sign-in, guest merge, cart quantity
editing, exact address pins, store pickup, and Paytm on a test device. Do not make
real payments for automated validation.

The local display version is `1.0.19`. EAS uses remote Android version codes and
`production.autoIncrement`; check the remote code before creating a build.
Keep the same EAS project, package, signing identity, and testing track.
Nothing in this update automatically submits or rolls out a Play release.
Never commit service-account JSON, signing keys, or passwords.
