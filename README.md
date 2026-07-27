# SuryaLogix Assignment

A React Native CLI application developed as part of the SuryaLogix technical assignment. The application demonstrates Bottom Tab Navigation, data visualization using charts, tabular data display, and Firebase Cloud Messaging (FCM) integration for push notifications.

---

## Features

- Bottom Tab Navigation
- Interactive Chart
- Data Table
- Firebase Cloud Messaging (FCM)
- Local Notifications using Notifee
- Android Support
- Built with React Native CLI

---

## Tech Stack

### Framework
- React Native CLI
- React 19
- JavaScript (ES6+)

### Navigation
- React Navigation
- Bottom Tab Navigator

### Charts & UI
- React Native Chart Kit
- React Native SVG
- React Native Vector Icons

### Notifications
- Firebase Cloud Messaging (FCM)
- Notifee

### Native Libraries
- React Native Gesture Handler
- React Native Reanimated
- React Native Safe Area Context
- React Native Screens

### Development Tools
- Android Studio
- Visual Studio Code
- npm
- Gradle

---

## Project Structure

```
RNAssignment
│
├── android/
├── ios/
├── src/
│   ├── navigation/
│   │   └── BottomTabs.jsx
│   │
│   ├── screens/
│   │   ├── ChartScreen.jsx
│   │   └── TableScreen.jsx
│   │
│   └── services/
│       ├── firebase.js
│       ├── notificationService.js
│       └── solarData.js
│
├── App.tsx
├── index.js
└── package.json
```

---

## Prerequisites

- Node.js
- npm
- Android Studio
- Java Development Kit (JDK)
- React Native CLI

---

## Installation

Clone the repository:

```bash
git clone https://github.com/AjayRatadiya/SuryaLogixAssignment.git
```

Navigate to the project:

```bash
cd SuryaLogixAssignment
```

Install dependencies:

```bash
npm install
```

---

## Firebase Setup

This project uses Firebase Cloud Messaging (FCM).

Since the Firebase configuration file is excluded from version control, add your own Firebase configuration file before running the project.

Place the following file inside:

```
android/app/google-services.json
```

---

## Running the Application

Start Metro:

```bash
npx react-native start
```

Run on Android:

```bash
npx react-native run-android
```

---

## Push Notifications

The application supports:

- Firebase Cloud Messaging (FCM)
- Foreground notifications
- Background notifications
- Local notifications using Notifee

---

## Repository

**GitHub:**  
https://github.com/AjayRatadiya/SuryaLogixAssignment

---

## Author

**Ajay Ratadiya**

GitHub: https://github.com/AjayRatadiya

---

## License

This project was developed for educational and assessment purposes.
