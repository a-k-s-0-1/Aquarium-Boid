# Aquarium Boids Simulation

A mesmerizing, real-time ecosystem simulation built with React and HTML5 Canvas, implementing the classic Boids algorithm with advanced predator-prey dynamics.

## Features

- **Flocking Behavior (Boids)**: The simulation uses the three core rules of the Boids algorithm to create realistic, emergent schooling behaviors among the "fish" (prey):
  - **Separation**: Steer to avoid crowding local flockmates.
  - **Alignment**: Steer towards the average heading of local flockmates.
  - **Cohesion**: Steer to move towards the average position of local flockmates.

- **Predator & Prey Ecosystem**:
  - **Evasion & Chasing**: Predators actively seek out and consume nearby fish, gaining energy. Fish detect predators within their visual range and scatter to evade them.
  - **Reproduction**: Fish have a steady, organic reproduction rate to maintain population. Predators reproduce only when they have consumed enough prey and gathered sufficient energy.
  - **Starvation & Cannibalism**: Predators constantly burn energy. If their energy drops below zero, they starve and die. If the ecosystem runs out of fish, desperate predators turn to cannibalism, hunting each other where the strongest (highest energy) survives.

- **Minimalist Control Interface**:
  - A collapsible sidebar provides real-time control over the simulation parameters (alignment, cohesion, separation weights, visual ranges, speeds, and reproduction rates).
  - Real-time population tracking displays the current count of both fish and predators.

## Technologies Used

- **React & TypeScript**: For the UI components, state management, and type-safe physics engine.
- **HTML5 Canvas**: For highly performant, 60FPS 2D rendering of the ecosystem.
- **Tailwind CSS**: For clean, modern, and minimalistic styling of the control interface.
- **Lucide React**: For sleek UI icons.

## Architecture

- `src/lib/boid.ts`: The core physics and behavioral engine for individual entities (both fish and predators).
- `src/lib/vector.ts`: A custom 2D vector mathematics library to handle spatial calculations efficiently.
- `src/components/BoidCanvas.tsx`: The rendering loop that manages the ecosystem, handles interactions (consumption, reproduction, starvation), and draws to the Canvas.
- `src/components/Controls.tsx`: The interactive parameter sidebar.

## Getting Started

To run the project locally:

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the provided local URL in your browser.
