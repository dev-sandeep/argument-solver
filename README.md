# 1-Tap Argument Solver

A fun React Native (Expo) app that resolves arguments by spinning a decision wheel. **Runs fully offline** — no backend or database.

## Features

- **Spinner wheel** — 2–10 options, smooth spin with realistic deceleration, pointer fixed at top
- **Add / remove / edit options** — default options: Pizza, Burger
- **Resolve Fight** button — spins 5–8 full rotations over ~4 seconds
- **Result modal** — shows winner, random funny message, Spin Again / Share Result / Best of 3
- **Best of 3** — spins 3 times (logic), final winner is the one that won most often
- **Share** — uses React Native Share API
- **Haptic feedback** — spin start (medium impact), spin end (success notification)
- **Shake to spin** — Expo Device Motion (Accelerometer)
- **Confetti** — when winner is revealed

## Tech Stack

- React Native (Expo SDK 52)
- TypeScript
- React Native Reanimated (wheel animation)
- Expo Haptics
- Expo Sensors (Accelerometer for shake)
- react-native-svg (wheel segments)
- react-native-safe-area-context

## Installation

```bash
cd argument-solver
npm install
```

## Run the project

```bash
npm start
```

Then:

- Press **w** for web
- Scan QR code with Expo Go (Android/iOS) for device
- Or run `npm run ios` / `npm run android` with a simulator/emulator

## Project structure

```
argument-solver/
├── App.tsx                 # Root screen, state, layout
├── components/
│   ├── SpinnerWheel.tsx    # Wheel SVG + Reanimated rotation
│   ├── OptionList.tsx     # List with edit/remove
│   ├── AddOptionInput.tsx # Text input + Add button
│   ├── SpinButton.tsx     # "Resolve Fight" CTA
│   ├── ResultModal.tsx    # Winner + funny message + actions
│   └── Confetti.tsx       # Win celebration
├── hooks/
│   ├── useWheelSpin.ts    # Spin state, rotation animation, winner
│   └── useShakeDetection.ts
├── utils/
│   ├── wheelMath.ts       # Segment angles, rotation for winner
│   └── randomWinner.ts    # Random index, best-of-3, funny messages
├── constants/
│   └── colors.ts          # Palette, limits, messages
├── package.json
├── tsconfig.json
├── app.json
└── babel.config.js
```

## Requirements

- Node 18+
- npm or yarn

## Edge cases

- Fewer than 2 options: spin disabled, message to add options
- Duplicate option names: blocked with alert
- Empty add input: Add button disabled
- Spin button disabled while wheel is spinning

## Expandability

- State is local (useState); easy to add context or a small store later
- Components are modular and reusable
- Wheel math and random winner are in utils for tests or reuse
- Hooks can be extended (e.g. sound, themes) without changing UI structure
