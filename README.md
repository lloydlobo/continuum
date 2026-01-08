# Continuum

A path-drawing puzzle game built with React and TypeScript.

## Overview

Continuum is a grid puzzle game where players draw a continuous path connecting numbered cells in sequence.
The path must fill every cell while avoiding walls between cells.

## Game Rules

- Draw a path starting from cell 1
- Connect numbered cells in order (1 → 2 → 3 → 4...)
- Fill every cell in the grid
- Cannot cross through walls between cells
- Complete when all numbered cells are connected in sequence

## Features

- **Interactive Grid**: Click and drag to draw paths
- **Visual Feedback**: Orange path while drawing, green when complete
- **Wall System**: Black borders indicate impassable walls
- **Multiple Puzzles**: JSON-based puzzle loading system
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS

## Technical Stack

- **React 19** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** for styling
- **Zod** for puzzle data validation
- **Canvas API** for smooth path rendering

## Architecture

### Core Components

- `App.tsx` - Main game component with puzzle loading
- `Game.tsx` - Alternative game implementation with hardcoded puzzle
- `main.tsx` - Entry point with component switching

### Engine System

- `engine/types.ts` - TypeScript schemas and interfaces
- `engine/loader.ts` - Puzzle loading from JSON files
- `engine/parser.ts` - Converts puzzle data to game state

### Puzzle Format

```json
{
  "id": 0,
  "size": 5,
  "clues": [
    {
      "cell": 0,
      "value": 1
    },
    {
      "cell": 6,
      "value": 2
    }
  ],
  "walls": [
    {
      "cell": 5,
      "dir": "bottom"
    }
  ]
}
```

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

## Game Controls

- **Mouse Down**: Start drawing from cell 1 or backtrack along path
- **Mouse Drag**: Continue drawing through adjacent cells
- **Clear Button**: Reset current puzzle
- **Undo Button**: Remove last path segment

## File Structure

```
src/
├── engine/          # Game engine and puzzle system
├── data/puzzles/    # JSON puzzle files
├── lib/            # Utility functions
├── App.tsx         # Main game component
└── main.tsx        # Application entry point
```
