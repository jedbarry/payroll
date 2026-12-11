# iPhone App Expired (Weekly Fix)

The app is signed with a free Apple "Personal Team" (`J E (Personal Team)`, team `XLNQS68NA6`). Free-team provisioning profiles last **7 days**. After that the app stops opening on the phone and `expo run:ios` fails.

## Symptoms

- Build error:
  `No profiles for 'com.anonymous.payroll' were found ... To enable automatic signing, pass -allowProvisioningUpdates to xcodebuild.`
- Or the app is installed but will not open.

`npx expo run:ios` does not pass `-allowProvisioningUpdates`, so it cannot renew the profile itself.

## Fix (run from the project root, phone plugged in and unlocked)

### 1. Renew the profile

```bash
cd ios && xcodebuild -workspace payroll.xcworkspace -scheme payroll -configuration Release \
  -destination 'id=00008110-001949510221801E' -allowProvisioningUpdates build
cd ..
```

Wait for `** BUILD SUCCEEDED **`.

### 2. Install on the phone

```bash
npx expo run:ios --device 00008110-001949510221801E --configuration Release
```

### 3. Trust the profile on the phone

The install works, but the automatic launch fails with:
`Unable to launch com.anonymous.payroll because ... its profile has not been explicitly trusted by the user.`

On the iPhone: **Settings → General → VPN & Device Management** → tap your Apple ID → **Trust**. Then open Payroll.

No rebuild is needed after trusting.

## Notes

- Opening `ios/payroll.xcworkspace` in Xcode and pressing **⌘R** also renews the profile, but it failed once (reason not found); the `xcodebuild` command above worked.
- `00008110-001949510221801E` is the iPhone's device ID ("Jed ip13"). If the phone changes, list devices with `xcrun devicectl list devices`.
- Permanent fix: the Apple Developer Program ($99/yr) gives 1-year profiles.
