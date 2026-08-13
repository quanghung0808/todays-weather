# 🌤️ Today's Weather App

A modern, responsive Weather Application built with **React 19**, **TypeScript**, **TailwindCSS 4**, **Zustand**, **React Hook Form**, and **Zod**.

🎬 **[Watch Live Video Demo](https://drive.google.com/file/d/1LPxJhTMq6nK2DNVKJSlm0gH1j2v1vDhu/view?usp=sharing)**

---

## ✨ Features

- 🔍 **Geocoding Search & Autocomplete**: Real-time search bar with debounced suggestions, country flags, and keyboard navigation.
- 🌤️ **Weather Details**: Current temp (`26°`), daily range (`H: 29° L: 26°`), city/country (`Johor, MY`), condition (`Clouds`), humidity (`58%`), and 24-hour timestamp (`01:09:2022 09:41am`).
- 📜 **Search History**: Persistent local storage of up to 20 past searches with single-click search re-triggering and item deletion.
- 🌍 **Device Geolocation**: Auto-detects user coordinates on launch with fallback location search.
- 🎨 **Adaptive Themes**: Light & Dark mode support with smooth glassmorphism design and zero FOUC on reload.
- 🧪 **Comprehensive Tests**: 26 unit tests across 9 test files covering components, store, hooks, and API.

---

## 🛠️ Tech Stack

- **Core**: React 19, TypeScript, Vite
- **Styling**: TailwindCSS 4, Base-UI / shadcn UI primitives, Lucide Icons
- **State & Forms**: Zustand (with LocalStorage persist), React Hook Form, Zod
- **API**: OpenWeatherMap Weather & Direct Geocoding APIs, Axios
- **Testing**: Vitest, React Testing Library, JSDOM

---

## 🚀 Quick Start

### 1. Installation

```bash
git clone https://github.com/quanghung0808/todays-weather.git
cd todays-weather
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and add your OpenWeather API key:

```bash
cp .env.example .env
```

```env
VITE_OPENWEATHER_API_KEY=your_api_key_here
```

### 3. Run Commands

```bash
# Start development server
npm run dev

# Run unit tests
npm test -- --run

# Build for production
npm run build
```

---

## 📁 Project Structure

```text
src/
├── api/          # OpenWeather API client & 5-min caching
├── components/   # UI primitives & Weather domain components
├── hooks/        # Custom React hooks (useDebounce)
├── lib/          # Utility functions (date, location, cn)
├── store/        # Zustand state store with persistence
├── theme/        # Theme context provider
├── types/        # TypeScript interfaces & entity definitions
├── App.tsx       # Main dashboard layout
└── main.tsx      # Application root entry point
```

---

## 📄 License

MIT
