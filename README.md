# Deadlock Visualizer Pro

**Live Demo:** [https://ali-zakaria-gh.github.io/Deadlock-Visualizer-Pro/](https://ali-zakaria-gh.github.io/Deadlock-Visualizer-Pro/)

An interactive, browser-based **Operating Systems Deadlock Visualizer** built with pure HTML5, CSS3, and Vanilla JavaScript (SVG). It lets students and developers simulate processes, resource allocations, and circular waits in real time using a live **Resource Allocation Graph (RAG)**.

---

## Screenshots

### 1. Safe State (`Status: Safe`)
![Deadlock Visualizer Pro — Safe State](docs/screenshots/safe-state.png)

### 2. Unsafe State (`Status: Unsafe — Monitor Closely`)
![Deadlock Visualizer Pro — Unsafe State](docs/screenshots/visualizer.png)

### 3. Deadlock Detected (`Status: Deadlock! — Circular Wait Cycle`)
![Deadlock Visualizer Pro — Deadlock Detected](docs/screenshots/deadlock-detected.png)

---

## Features

- **Live Resource Allocation Graph (RAG):** Interactive SVG visualization showing processes (`P1`, `P2`, `P3`, …), resources (`R1`, `R2`, `R3`, …), solid allocation edges, and dashed request edges.
- **Deadlock Detection (`اكتشاف`):** Scans the Resource Allocation Graph for circular wait cycles and highlights deadlocked processes with an alert banner.
- **Deadlock Avoidance (`تجنب`):** Integrates **Banker's Algorithm** safety checks to evaluate Safe vs. Unsafe system states.
- **Deadlock Prevention (`منع`):** Highlights core prevention principles (*No Hold and Wait*, *No Preemption*, *Circular Wait Prevention*).
- **Deadlock Recovery (`تعافي`):** Supports both **Manual Recovery** and **Auto Recovery** to break detected cycles and restore a safe state.
- **Interactive Control Panel & Event Log:** Dynamically add processes, request/release resources, run algorithms on demand, monitor available resource counts, and inspect a live event log.
- **Zero Dependencies:** Runs 100% client-side in any modern browser — no backend, build step, or installation required.

---

## Tech Stack

- **Markup & Styling:** HTML5, CSS3 (Dark UI, Inter & Outfit fonts)
- **Logic & Visualization:** Vanilla JavaScript (`logic.js`, `visualizer.js`) + Inline SVG

---

## How to Run Locally

1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd Deadlock-Visualizer-Pro
   ```
2. Open `index.html` directly in any web browser (Chrome, Edge, Firefox, Safari).

---

## Live Demo via GitHub Pages

Because this project is 100% static HTML/CSS/JS, you can publish it instantly with **GitHub Pages**:
1. Open repository **Settings** → **Pages**.
2. Set **Source** to **Deploy from a branch** → `main` / `/ (root)` and click **Save**.

---

## Project Structure

```text
Deadlock-Visualizer-Pro/
├── index.html                    # Main application layout & modals
├── style.css                     # Dark-mode theme & responsive layout
├── logic.js                      # Process/resource state, cycle detection, Banker's algorithm & recovery
├── visualizer.js                 # Dynamic SVG Resource Allocation Graph renderer
├── docs/
│   └── screenshots/
│       └── visualizer.png        # Application preview screenshot
└── README.md                     # Documentation
```
