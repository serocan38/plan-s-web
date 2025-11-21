# Plan-S Web

Satellite tracking and visualization application built with React, TypeScript, and Three.js.

## Features

- 🛰️ **Satellite Tracking** - Real-time satellite position tracking
- 🌍 **3D Globe Visualization** - Interactive Earth with satellite orbits
- 📊 **Pass Predictions** - Calculate satellite passes over your location
- ⏱️ **Next Pass** - Quick access to the next visible pass
- 🔄 **TLE Updates** - Automatic Two-Line Element updates from Space-Track
- 👥 **User Management** - Admin and regular user roles
- 🎨 **Modern UI** - Clean, responsive interface with dark theme

## Tech Stack

- **Frontend**: React 18, TypeScript
- **3D Graphics**: Three.js, React Three Fiber
- **UI Components**: Material-UI (MUI)
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **Real-time**: Socket.IO
- **Build Tool**: Create React App with CRACO

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

### Environment Variables

```env
REACT_APP_API_URL=http://localhost:3000/api
REACT_APP_WS_URL=http://localhost:3000
```

## Project Structure

```
src/
├── components/          # React components
│   ├── atoms/          # Basic UI elements (Button, Badge, etc.)
│   ├── molecules/      # Composite components (Card, TimeControl, etc.)
│   ├── organisms/      # Complex components (Header, Sidebar, Globe)
│   └── templates/      # Page layouts
├── context/            # React Context providers
├── pages/              # Page components
├── router/             # Routing configuration
├── services/           # API and service layer
├── types/              # TypeScript type definitions
└── utils/              # Utility functions
```

## Available Scripts

```bash
npm start       # Start development server
npm build       # Build for production
npm test        # Run tests
npm run lint    # Run Biome linter
```

## User Roles

- **Admin**: Full access - can add, edit, delete satellites and refresh TLEs
- **User**: View-only access - can view satellites and calculate passes

## Key Features

### Satellite Management
- Add satellites by NORAD ID or search catalog
- Edit satellite information
- Refresh TLE data from Space-Track
- Delete satellites (Admin only)

### Pass Predictions
- **Next Pass**: Quick view of the next visible satellite pass
- **All Passes**: Comprehensive list of upcoming passes
- Configurable minimum elevation and search duration

### 3D Visualization
- Interactive globe with real-time satellite positions
- Orbital paths visualization
- Ground track display
- Time control for future/past positions

