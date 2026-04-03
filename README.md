# Vue Quiz App

A modern, interactive quiz application built with Vue 3, TypeScript, and Tailwind CSS.

## Features

- **3 Levels** with 5 questions each (15 total)
- **Timed Challenges** - 5-minute global countdown timer
- **Scoring System** - 20 points per correct answer
- **Pass Thresholds** - Level 1: 40pts, Level 2: 60pts, Level 3: 80pts
- **Sound Effects** - Audio feedback for answers and events
- **Smooth Animations** - Transitions, confetti, and micro-interactions
- **Responsive Design** - Works on desktop and mobile
- **Score History** - Persistent storage of your best scores

## Tech Stack

- Vue.js 3 (Composition API + `<script setup>`)
- TypeScript
- Tailwind CSS
- Pinia (State Management)
- Vue Router
- Axios (with mock adapter)
- Web Audio API (sound effects)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
```

### Type Checking

```bash
npm run typecheck
```

## Project Structure

```
src/
├── assets/          # Static assets and mock data
├── components/      # Reusable Vue components
├── composables/      # Vue composables (reusable logic)
├── router/          # Vue Router configuration
├── stores/           # Pinia stores
├── types/           # TypeScript type definitions
└── views/            # Page components
```

## License

MIT
