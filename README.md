# ECC Student Success Hub

A React Native (Expo) mobile application for **Excelsior Community College (ECC)**
students. The app helps students read college announcements, organize academic
tasks, and manage basic application settings - all in a friendly blue-and-gold
interface with full dark-mode support.

> **Course:** CSYS2101 - Introduction to Mobile Application Development
> **Programme:** Management Information System (Year Group 2)
> **Institution:** Council of Community Colleges of Jamaica - Excelsior Community College
> **Semester:** I, 2026/2027 - Coursework I: Group Project

---

## 1. Development team and contributions

| Member | Full name | Contribution |
|--------|-----------|--------------|
| Member 1 | **Damonique Riley** | Project lead; navigation architecture (App.js), Welcome and Dashboard screens, reusable component library |
| Member 2 | **Justin Johnson** | Task Planner + Add/Edit Task screens, task validation, AsyncStorage persistence and seed data |
| Member 3 | **Kemario Bailey** | Announcements list + details screens, online API service, search/refresh/error states |
| Member 4 | **Antwon Scott** | Theme system (Context API), Settings screen, notifications permission flow, documentation and QA |

*The same names appear in the author header of every source file and in the
About section of the Settings screen. Every source file begins with a header
comment listing what that file does.*

---

## 2. Features

- **Welcome screen** - app name, purpose statement, "Get Started" button and an
  Animated entrance sequence (logo spring + staggered fade/slide).
- **Dashboard** - personalized time-of-day greeting, incomplete-task counter,
  the next 3 tasks by due date, the 3 most recent announcements, and working
  links to the full Tasks and Announcements screens.
- **Announcements** - retrieved from a real online REST API; includes loading,
  error (with retry), empty, pull-to-refresh and live search states. Selecting
  an announcement opens a full Details screen.
- **Task Planner** - create, view, edit, complete and delete tasks. Each task
  has a title, course/module, due date, priority and completion status, and the
  list filters by **All / Active / Completed** with live counts.
- **Add or Edit Task** - TextInputs + selection chips, validation of required
  fields, rejection of invalid due dates (with clear messages), and success /
  error feedback banners.
- **Settings** - dark-mode Switch (shared app-wide through Context API),
  notification-permission control (expo-notifications), personal name for the
  greeting, and an About section.
- **Data** - tasks, theme, name and notification preferences persisted with
  AsyncStorage; `useState`/`useEffect` drive every screen.
- **Micro-interactions** - press-scale buttons, bouncing completion checkbox,
  sliding feedback banners and an animated FAB.
- **Design** - StyleSheet + Flexbox everywhere, reusable components, accessible
  labels, 44-52dp touch targets, readable contrast in both themes.

---

## 3. Running the app

### Prerequisites
- Node.js 18 or newer
- The **Expo Go** app on your Android phone (Play Store), or an Android emulator

### Steps
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3a. Scan the QR code with Expo Go (Android), or
# 3b. Press "a" to launch on an Android emulator.
```

Announcements require an **internet connection** (the app calls a public REST
API). Everything else works offline.

---

## 4. Hosting your own announcements API (optional but recommended)

The app ships pointing at a public test API so it works out of the box. To
serve **genuine ECC announcements** from your own GitHub repository:

1. Push this project (including `announcements-api.json`) to your GitHub repo.
2. Open `announcements-api.json` on GitHub, press **Raw**, and copy the URL
   (looks like `https://raw.githubusercontent.com/<user>/<repo>/main/announcements-api.json`).
3. In `src/data/announcementService.js`, set:
   ```js
   const USE_SELF_HOSTED_URL = true;
   const SELF_HOSTED_URL = 'https://raw.githubusercontent.com/<user>/<repo>/main/announcements-api.json';
   ```
4. Reload the app - the same networking code now serves 12 real ECC
   announcements, and turning off Wi-Fi still demonstrates the error state.

---

## 5. Project structure

```
ECC-Student-Success-Hub/
├── App.js                     # Root: ThemeProvider + navigation stack
├── index.js                   # Entry point (registers App)
├── app.json                   # Expo config: name, icon, splash, package id
├── announcements-api.json     # Self-hostable announcement dataset
├── assets/                    # App icon, adaptive icon, splash, favicon
└── src/
    ├── theme/
    │   ├── colors.js          # Brand + light/dark palettes
    │   └── ThemeContext.js    # Context API provider + useTheme hook
    ├── data/
    │   ├── announcementService.js  # Real API fetch, mapping, cache, search
    │   └── seedTasks.js       # First-launch sample tasks
    ├── utils/
    │   ├── storage.js         # AsyncStorage helpers (all keys)
    │   ├── dateUtils.js       # Greeting, date validation, formatting
    │   └── taskValidation.js  # Form validation rules
    ├── components/            # Reusable UI pieces
    │   ├── AppButton.js       # Themed button w/ press-scale micro-interaction
    │   ├── FeedbackBanner.js  # Success/error toast
    │   ├── Card.js            # Surface container
    │   ├── SectionHeader.js   # Title + "View all" link
    │   ├── TaskCard.js        # Task row + bounce checkbox
    │   ├── AnnouncementCard.js# Announcement row
    │   ├── FilterTabs.js      # All/Active/Completed control
    │   ├── PriorityBadge.js   # High/Medium/Low chip
    │   └── EmptyState.js      # Empty/error placeholder
    └── screens/
        ├── WelcomeScreen.js
        ├── DashboardScreen.js
        ├── AnnouncementsScreen.js
        ├── AnnouncementDetailsScreen.js
        ├── TaskPlannerScreen.js
        ├── AddEditTaskScreen.js
        └── SettingsScreen.js
```

---

## 6. Submitting to GitHub and building for Android (summary)

```bash
# Initialize the repository and push (see the Android Release Guide PDF
# for the full walkthrough and the screenshots that count as evidence)
git init
git add .
git commit -m "ECC Student Success Hub - Coursework I submission"
git branch -M main
git remote add origin https://github.com/<your-team>/ecc-student-success-hub.git
git push -u origin main
```

For the release build:

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview   # APK for demo
eas build --platform android --profile production # AAB for Play Store
```

The build dashboard on expo.dev provides the build-evidence screenshots for
the rubric. Full step-by-step instructions are in the accompanying
**Android Release Guide** document.

---

## 7. Manual testing checklist (used by the team before submission)

- [ ] Welcome animation plays; Get Started opens the Dashboard
- [ ] Greeting shows the correct time of day and saved name
- [ ] Dashboard shows incomplete count, next 3 tasks, 3 latest announcements
- [ ] "View all" links open Tasks and Announcements
- [ ] Announcements: loading spinner, list of 10+, search, pull-to-refresh,
      error state with retry (airplane mode), empty search results
- [ ] Announcement Details opens from list and dashboard
- [ ] Tasks: create, edit, complete (bounce), delete (with confirmation)
- [ ] Filters All/Active/Completed show correct counts
- [ ] Validation: empty fields rejected; bad dates (e.g. 2026-02-31) rejected
- [ ] Success banner appears after save; task appears in the planner
- [ ] Dark mode switches instantly everywhere and survives an app restart
- [ ] Notification switch requests Android permission; declined shows guidance
- [ ] Back navigation works from every pushed screen
