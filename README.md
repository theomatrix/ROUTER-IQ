# RouteIQ — Smart Logistics Intelligence

<p align="center">
  <img src="frontend/my-react-app/public/logo.svg" width="72" height="72" alt="RouteIQ Logo" />
</p>

<p align="center">
  <strong>A full-stack logistics optimization system powered by 5 algorithm modules</strong><br/>
  Sorting · Graph Routing · Greedy Assignment · Dynamic Programming · Divide & Conquer
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Backend-Flask%203-2dd4bf?style=flat-square&logo=flask" />
  <img src="https://img.shields.io/badge/Frontend-React%2018-a78bfa?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/Maps-Folium-34d399?style=flat-square" />
  <img src="https://img.shields.io/badge/Algorithms-5%20Modules-fb7185?style=flat-square" />
</p>

---

## What is RouteIQ?

RouteIQ is a full-stack logistics tracker and optimizer built as an algorithm assignment project. It demonstrates all five major algorithm paradigms on a real-world problem domain — delivery management across Indian cities.

The system is not just a visualization tool. Every button in the UI triggers actual algorithm execution on the backend. The **Algorithm Lab** shows each algorithm running step-by-step with live logs and animated graph traversal.

---

## Features

| Feature | Description |
|---------|-------------|
| 📦 Package Management | Add, track, and sort delivery packages by deadline, priority, and weight |
| 🚛 Vehicle Fleet | Manage vehicles with capacity, fuel, driver, and location tracking |
| 🗺️ Interactive Route Map | Folium-powered real map with Dijkstra optimal path, fuel cost, and travel time |
| 🔗 Package Assignment | Assign packages to vehicles with capacity validation |
| ⚙️ Algorithm Lab | Live execution of all 5 modules with step-by-step logs |
| 🎯 Optimal Path Animator | Watch Dijkstra explore the graph node-by-node with animated SVG |
| 🛠️ Admin Panel | Add packages, vehicles, and new city locations via pin-drop map |
| 📍 Pin-Drop Location Picker | Click anywhere on a Folium map to add a new city to the network |

---

## Algorithm Modules

### Module 1 — Sorting
- **Merge Sort** (stable, by deadline) — guarantees delivery fairness
- **Quick Sort** (by priority) — cache-efficient for ranking
- **Heap Sort** (by weight) — in-place, reused as live priority queue

### Module 2 — Graph Algorithms
- **Dijkstra** — optimal shortest path on positive-weight city graph
- **Bellman-Ford** — handles dynamic traffic penalties (negative weights)
- **Prim's MST** — minimum cost network design
- **BFS** — connectivity validation before routing

### Module 3 — Greedy
- **Activity Selection** — maximize deliveries per vehicle (provably optimal)
- **Fractional Knapsack** — maximize value per trip when splitting allowed
- **Job Scheduling** — profit-maximizing deadline scheduling

### Module 4 — Dynamic Programming
- **0/1 Knapsack** — optimal package selection when splitting not allowed
- **Floyd-Warshall** — all-pairs shortest path for full network analysis
- **Multi-Stage DP** — minimize cost over multi-stop delivery routes

### Module 5 — Divide & Conquer
- **Parallel Merge Sort** — O(n log n) scalable sorting for 10⁶+ requests
- **Closest Pair of Warehouses** — O(n log n) proximity detection
- **Master Theorem analysis** — T(n) = 2T(n/2) + O(n) → Θ(n log n)

### Module 6 — Composite Optimal Path (Bonus)
- Dijkstra on a **weighted composite score**: `α×distance + β×fuel_cost + γ×time`
- Adjustable weights via sliders in the Algorithm Lab
- Live animated SVG showing each node visit, edge relaxation, and final path

---

## Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Python 3.11+** | Algorithm implementation (`heapq`, `collections`, `math`) |
| **Flask 3** | Lightweight REST API — zero boilerplate, direct function calls |
| **Folium 0.20** | Interactive Leaflet maps served as HTML from Flask |
| **flask-cors** | Cross-origin requests from React dev server |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 18** | Component-based UI |
| **Vite** | Fast dev server with `/api` proxy to Flask |
| **Framer Motion** | Landing page animations |
| **Recharts** | Dashboard charts |
| **Lucide React** | Icons |
| **Tailwind CSS** | Utility classes |

### Data
- Real Indian city coordinates (lat/lng) with **Haversine formula** for actual distances
- Fuel cost: ₹8.5/km
- Average speed: 60 km/h for travel time estimation

---

## Project Structure

```
logistics-tracker/
├── backend/
│   ├── app.py              # Flask API — all endpoints
│   ├── algorithms.py       # All 5 algorithm modules (pure Python)
│   ├── demo_data.py        # Seed data + Haversine distance graph
│   ├── requirements.txt
│   └── ALGORITHMS.md       # Detailed algorithm design document
│
└── frontend/my-react-app/
    ├── src/
    │   ├── pages/
    │   │   ├── Landing.jsx     # Animated landing page
    │   │   ├── Dashboard.jsx   # KPI overview + charts
    │   │   ├── Packages.jsx    # Package table
    │   │   ├── Vehicles.jsx    # Fleet management
    │   │   ├── Routes.jsx      # Folium map + route analysis
    │   │   ├── Assign.jsx      # Package-to-vehicle assignment
    │   │   ├── AlgoLab.jsx     # Live algorithm execution + animator
    │   │   └── Admin.jsx       # CRUD + pin-drop location picker
    │   ├── components/
    │   │   ├── PageHeader.jsx
    │   │   ├── StatCard.jsx
    │   │   └── LogBox.jsx
    │   └── index.css           # Design system (teal/violet/emerald palette)
    ├── public/
    │   └── logo.svg            # RouteIQ SVG logo
    └── index.html
```

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend

```bash
cd logistics-tracker/backend
pip install -r requirements.txt
python app.py
# Flask runs on http://localhost:5000
```

### Frontend

```bash
cd logistics-tracker/frontend/my-react-app
npm install
npm run dev
# Vite runs on http://localhost:5173
# /api requests are proxied to Flask automatically
```

Open `http://localhost:5173` — you'll land on the RouteIQ landing page.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | KPI stats |
| GET | `/api/packages` | All packages |
| GET | `/api/vehicles` | All vehicles |
| GET | `/api/graph` | City graph with coordinates |
| GET | `/api/map?source=X&destination=Y` | Folium route map HTML |
| GET | `/api/pin-map` | Folium pin-drop map HTML |
| GET | `/api/route?source=X&destination=Y` | Dijkstra path + cost breakdown |
| GET | `/api/algo/sorting` | Run Module 1 |
| GET | `/api/algo/graph?source=X` | Run Module 2 |
| GET | `/api/algo/greedy` | Run Module 3 |
| GET | `/api/algo/dp` | Run Module 4 |
| GET | `/api/algo/divide_conquer` | Run Module 5 |
| GET | `/api/algo/optimal-path?source=X&destination=Y&alpha=0.4&beta=0.4&gamma=0.2` | Animated Dijkstra frames |
| POST | `/api/assign` | Assign package to vehicle |
| POST | `/api/admin/package` | Add package |
| POST | `/api/admin/vehicle` | Add vehicle |
| POST | `/api/admin/location` | Add city to graph |
| DELETE | `/api/admin/package/:id` | Remove package |
| DELETE | `/api/admin/vehicle/:id` | Remove vehicle |
| DELETE | `/api/admin/location/:name` | Remove city |

---

## Cities in the Network

The default graph uses 10 real Indian cities with actual GPS coordinates and Haversine distances:

Mumbai · Delhi · Bangalore · Chennai · Kolkata · Hyderabad · Pune · Ahmedabad · Jaipur · Surat

New cities can be added at runtime via the Admin panel's pin-drop map.

---

## Algorithm Design Rationale

See [`backend/ALGORITHMS.md`](backend/ALGORITHMS.md) for the full document covering:
- Why each algorithm was chosen over its alternatives
- Time and space complexity analysis
- Where greedy fails and DP is required
- Why Flask was chosen over Django, FastAPI, and Express
- Master Theorem derivation for the D&C module

---

## Assignment Coverage

| Assignment Requirement | Implementation |
|----------------------|----------------|
| Sorting Algorithms | `algorithms.py` → `run_sorting()` |
| Divide & Conquer | `algorithms.py` → `run_divide_conquer()` |
| Graph Algorithms | `algorithms.py` → `run_graph()`, `dijkstra_path()` |
| Greedy Algorithms | `algorithms.py` → `run_greedy()` |
| Dynamic Programming | `algorithms.py` → `run_dp()` |
| Empirical comparison | Algorithm Lab → timing displayed per algorithm |
| Scalability analysis | D&C module + Master Theorem card in UI |
| Real-world scenario | Full logistics system with real city distances |

---

## License

MIT — built for academic purposes.
