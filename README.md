# Company Lookup App

Mobile/web app for searching company registry data with Auth0 login, an Expo React Native frontend, and a .NET 8 backend API.

## Project Structure

```text
company-lookup-app-main/
  backend/                  .NET 8 API
  frontend/company-mobile/  Expo React Native app for web and Android
```

## Main Features

- Auth0 login, Google login, and signup.
- Company search from the Home screen.
- Company detail screen for selected search results.
- Home notifications for completed searches.
- Admin dashboard with user management, delete users, analytics, reports, permissions, audit logs, and API monitoring.
- Profile page with edit profile, email change, security, password change, recent activity, connected accounts, notifications, and privacy mode.
- Settings page with dark mode, notifications, analytics, password change, language selection, About, Terms, and Privacy.
- Languages currently listed: English, Norwegian, Urdu, Arabic.
- Mobile-safe storage through `services/storage.ts`.

## Backend Setup

Backend folder:

```powershell
cd C:\Users\Fast\Downloads\company-lookup-app-main\backend
```

Run the API:

```powershell
dotnet run
```

The backend listens on:

```text
http://localhost:5172
```

Quick test:

```powershell
Invoke-WebRequest http://localhost:5172
```

Expected response:

```text
API WORKING
```

The backend uses:

- .NET 8
- Entity Framework Core
- SQL Server LocalDB
- Auth0 JWT bearer auth
- Brreg external company registry API

Important backend files:

```text
backend/Program.cs
backend/Controllers/CompaniesController.cs
backend/Controllers/UsersController.cs
backend/Controllers/MeController.cs
backend/Data/AppDbContext.cs
backend/appsettings.json
```

## Frontend Setup

Frontend folder:

```powershell
cd C:\Users\Fast\Downloads\company-lookup-app-main\frontend\company-mobile
```

Install dependencies:

```powershell
npm install
```

Run web:

```powershell
npm run web
```

Common web URL:

```text
http://localhost:8081
```

Run Android:

```powershell
npm run android
```

If port `8081` is already used, run Expo on another port:

```powershell
npx expo start --android --port 8082
```

Important frontend files:

```text
frontend/company-mobile/app/index.tsx
frontend/company-mobile/app/(tabs)/home.tsx
frontend/company-mobile/app/admin.tsx
frontend/company-mobile/app/profile.tsx
frontend/company-mobile/app/settings.tsx
frontend/company-mobile/app/company/[orgnr].tsx
frontend/company-mobile/services/api.ts
frontend/company-mobile/services/authService.ts
frontend/company-mobile/services/authConfig.ts
frontend/company-mobile/services/storage.ts
```

## API URL

The frontend API base URL is currently set in:

```text
frontend/company-mobile/services/api.ts
```

Current value:

```ts
export const API_URL = "http://192.168.100.5:5172";
```

For Android emulator, `localhost` points to the emulator itself, not your PC. Use your PC LAN IP address, or configure emulator networking as needed.

## Auth0 Setup

Auth config is in:

```text
frontend/company-mobile/services/authConfig.ts
```

It includes:

```ts
domain
clientId
audience
```

The app prints the exact redirect URI in the Metro terminal:

```text
AUTH0 REDIRECT URI: ...
```

Add the exact printed value to Auth0.

In Auth0 Dashboard, open:

```text
Applications -> Your App -> Settings
```

Add callback URLs under **Allowed Callback URLs**.

Useful values for this project may include:

```text
companymobile://authorize, 
companymobile://callback, 
exp://192.168.100.5:8082/--/expo-auth-session, 
http://localhost:8081, 
http://localhost:8082, 
exp://192.168.100.5:8081, 
exp://127.0.0.1:8081, 
exp://localhost:8081
```

For Expo/AuthSession, always trust the exact value printed by:

```text
AUTH0 REDIRECT URI:
```

Add logout URLs under **Allowed Logout URLs**:

```text
exp://127.0.0.1:8082,
exp://192.168.100.5:8082,
http://localhost:8081,
http://localhost:8082
```

Add web origins under **Allowed Web Origins**:

```text
http://localhost:8081
http://localhost:8082
http://192.168.100.5:8082
```

If Auth0 shows `callback URL mismatch`, the `redirect_uri` being sent by the app is not exactly present in **Allowed Callback URLs**.

## Android Emulator Notes

Your SDK path is:

```text
D:\Andriod-SDK
```

Your emulator name is:

```text
Pixel_6
```

If Expo cannot connect to port `5554`, or the emulator quits while opening, manually start the emulator:

```powershell
D:\Andriod-SDK\emulator\emulator.exe -avd Pixel_6 -no-snapshot -gpu swiftshader_indirect
```

If it is stuck offline, wipe emulator data once:

```powershell
D:\Andriod-SDK\emulator\emulator.exe -avd Pixel_6 -wipe-data -no-snapshot -no-boot-anim -gpu swiftshader_indirect
```

Check devices:

```powershell
D:\Andriod-SDK\platform-tools\adb.exe devices
```

Expected:

```text
emulator-5554 device
```

If ADB is stuck:

```powershell
D:\Andriod-SDK\platform-tools\adb.exe kill-server
D:\Andriod-SDK\platform-tools\adb.exe start-server
D:\Andriod-SDK\platform-tools\adb.exe devices
```

If using Expo on port `8082`, reverse the port into the emulator:

```powershell
D:\Andriod-SDK\platform-tools\adb.exe reverse tcp:8082 tcp:8082
```

Open Expo project directly:

```powershell
D:\Andriod-SDK\platform-tools\adb.exe shell am start -n host.exp.exponent/.LauncherActivity -a android.intent.action.VIEW -d exp://127.0.0.1:8082
```

## Recommended Android Run Commands

In the frontend folder:

```powershell
$env:ANDROID_HOME='D:\Andriod-SDK'
$env:ANDROID_SDK_ROOT='D:\Andriod-SDK'
$env:Path='D:\Andriod-SDK\platform-tools;D:\Andriod-SDK\emulator;' + $env:Path
npx expo start --android --port 8082 --localhost
```

If Expo Go shows `Failed to download remote update`, make sure Metro is still running:

```powershell
Invoke-WebRequest http://localhost:8082
```

Expected status:

```text
200
```

Then retry:

```powershell
D:\Andriod-SDK\platform-tools\adb.exe reverse tcp:8082 tcp:8082
D:\Andriod-SDK\platform-tools\adb.exe shell am start -n host.exp.exponent/.LauncherActivity -a android.intent.action.VIEW -d exp://127.0.0.1:8082
```

## QA Checks

Run TypeScript:

```powershell
npx.cmd tsc --noEmit
```

Run lint:

```powershell
npm.cmd run lint
```

Both should pass.

## Recent Fixes Implemented

- Fixed Home search crash: `list.slice is not a function`.
- Search now safely handles non-array API responses.
- Search query is URL-encoded before hitting the backend.
- Home notifications open, mark as read, and clear.
- Searches create notification, report, and analytics data.
- Company detail route now shows real company details.
- Admin dashboard actions now open working panels.
- Manage Users loads, creates, and changes user roles through the backend API.
- Delete Users deletes through the backend API.
- Admin analytics, reports, permissions, audit logs, and API monitoring are functional.
- Profile edit now shows current email, validates changed email, and saves only after pressing Save.
- Profile security, password, recent activity, connected accounts, notifications, and privacy mode now work.
- Settings language selection works and persists.
- Norwegian was added to the language list.
- Settings password change now shows inline success/error messages.
- Settings popups were reduced in size and white space.
- Login background video was centered by using a full-screen absolute fill.
- Broken display text such as malformed back arrows was cleaned up.
- Shared mobile/web storage helper was added at `services/storage.ts`.

## Troubleshooting

### `callback URL mismatch`

Check the Metro terminal for:

```text
AUTH0 REDIRECT URI:
```

Copy the exact value into Auth0 **Allowed Callback URLs**.

### `No token found`

Login again through Auth0. If testing on Android, confirm Auth0 callback URLs include the exact emulator/Expo redirect URI.

### Backend user/admin actions fail

Confirm:

- Backend is running on `5172`.
- SQL Server LocalDB is available.
- Auth0 token is valid.
- `API_URL` in `services/api.ts` points to the backend from the device you are using.

### Android emulator refused port `5554`

Start the emulator manually and check ADB:

```powershell
D:\Andriod-SDK\emulator\emulator.exe -avd Pixel_6 -no-snapshot -gpu swiftshader_indirect
D:\Andriod-SDK\platform-tools\adb.exe devices
```

### Expo port already used

Use another port:

```powershell
npx expo start --android --port 8082
```

## Notes

- The Android SDK folder is named `Andriod-SDK` on this machine. Keep using that exact spelling in commands.
- The backend uses HTTP, not HTTPS, for local/mobile development.
- Expo Go and Auth0 are sensitive to exact callback URLs. Small differences in host, port, path, or scheme can break login.
