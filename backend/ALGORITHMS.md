# RouteIQ — Algorithm Design Document

> **Why each algorithm was chosen, what alternatives exist, and the engineering reasoning behind every decision.**

---

## Why Flask as the Backend?

Before diving into algorithms, it's worth explaining the backend choice.

### Flask vs. the alternatives

| Framework | Language | Verdict for this project |
|-----------|----------|--------------------------|
| **Flask** | Python | ✅ Chosen |
| Django | Python | Overkill — full ORM, admin, migrations for a stateless API |
| FastAPI | Python | Good, but async overhead unnecessary; Flask's simplicity wins for a demo |
| Express.js | Node.js | Would require rewriting all algorithm logic in JS — Python's `heapq`, `collections`, and numeric libs are far better suited |
| Spring Boot | Java | Massive boilerplate; algorithm prototyping is painful |

### Why Flask specifically

1. **Algorithm-first design.** All five modules are pure Python. Flask lets us call them directly as functions — no serialization layer, no ORM, no middleware chain. The API is just a thin wrapper around the algorithm engine.

2. **`heapq` is built-in.** Dijkstra's priority queue, Prim's MST, and the 0/1 Knapsack heap all use Python's `heapq` — a binary min-heap implemented in C. No external dependency needed.

3. **Folium integration.** The interactive map endpoints (`/api/map`, `/api/pin-map`) use the `folium` library, which is Python-native. Serving Folium HTML directly from Flask is a one-liner — impossible to replicate this cleanly in Node or Java without a subprocess.

4. **Rapid iteration.** Flask's zero-config startup (`python app.py`) means algorithm changes are testable in seconds. For an academic project where the algorithm logic evolves constantly, this matters.

5. **CORS + JSON in 3 lines.** `flask-cors` and `jsonify` handle everything the React frontend needs.

---

## Module 1 — Sorting: Delivery Prioritization Engine

### Problem
Thousands of delivery requests arrive daily. They must be ordered by deadline, priority, and weight before being dispatched. The wrong sort order means missed deadlines and unfair scheduling.

### Algorithms chosen

#### Merge Sort — sorted by deadline
**Why Merge Sort?**
- **Stability is mandatory here.** Two packages with the same deadline must preserve their original insertion order (FIFO fairness). Merge Sort is inherently stable — equal elements never swap positions.
- **Guaranteed O(n log n).** Unlike Quick Sort, Merge Sort has no worst-case degradation. For deadline-critical scheduling, predictable performance is non-negotiable.
- **Why not Heap Sort?** Heap Sort is O(n log n) but *unstable* — it would violate delivery fairness for equal deadlines.
- **Why not Insertion Sort?** O(n²) — fine for n < 20, catastrophic for thousands of packages.

#### Quick Sort — sorted by priority
**Why Quick Sort?**
- Priority ranking doesn't require stability (two packages with priority=3 are interchangeable).
- **Cache-friendly in-place partitioning.** Quick Sort operates on contiguous memory, giving it better cache performance than Merge Sort's auxiliary arrays.
- **Average O(n log n) with low constant factor.** In practice, Quick Sort outperforms Merge Sort on random data by 20–40% due to fewer memory allocations.
- **Why not Merge Sort here?** Stability is irrelevant for priority ranking, so we trade the stability guarantee for raw speed.
- **Why not Radix Sort?** Priority values are integers 1–5, but Radix Sort's overhead (multiple passes, counting arrays) isn't worth it for small ranges on small n.

#### Heap Sort — sorted by weight (dynamic priority queue)
**Why Heap Sort?**
- Weight-based loading is a *dynamic* problem — vehicles are loaded one package at a time, and the heaviest available package should always be accessible in O(log n).
- **In-place, O(n log n), no auxiliary memory.** For embedded or memory-constrained dispatch systems, this matters.
- **The heap structure is reused.** After sorting, the same max-heap is used as a live priority queue for the vehicle loading algorithm in Module 3.
- **Why not Merge Sort?** Merge Sort requires O(n) auxiliary space. For a dynamic queue that's constantly updated, a heap is the natural data structure.

### Complexity comparison

| Algorithm | Time (avg) | Time (worst) | Space | Stable |
|-----------|-----------|--------------|-------|--------|
| Merge Sort | O(n log n) | O(n log n) | O(n) | ✅ Yes |
| Quick Sort | O(n log n) | O(n²) | O(log n) | ❌ No |
| Heap Sort | O(n log n) | O(n log n) | O(1) | ❌ No |
| Insertion Sort | O(n²) | O(n²) | O(1) | ✅ Yes |

---

## Module 2 — Graph Algorithms: Route Optimization Core

### Problem
Cities are nodes, roads are weighted edges (weight = real Haversine distance in km). We need shortest paths, minimum spanning trees, and connectivity checks.

### Algorithms chosen

#### Dijkstra's Algorithm — single-source shortest path
**Why Dijkstra?**
- All edge weights are **positive** (real distances in km are always > 0). Dijkstra is optimal for this case.
- **O((V + E) log V)** with a binary heap (Python's `heapq`). For our 10-city graph this is near-instant; it scales to 10,000 nodes without issue.
- **Greedy relaxation with a priority queue** means we always process the closest unvisited node first — provably optimal for non-negative weights.
- **Why not BFS?** BFS finds shortest paths only on *unweighted* graphs. Our edges have real km distances — BFS would give wrong answers.
- **Why not Floyd-Warshall here?** Floyd-Warshall is O(V³) — fine for all-pairs queries (Module 4), but wasteful for single-source queries where Dijkstra is O((V+E) log V).
- **Why not A\*?** A* requires a heuristic (e.g., straight-line distance). While it would be faster, it adds complexity and the heuristic must be admissible. For a general logistics graph where edge weights include traffic penalties, Dijkstra's guarantee is safer.

#### Bellman-Ford — dynamic traffic penalties
**Why Bellman-Ford alongside Dijkstra?**
- Real logistics networks have **dynamic traffic penalties** — a road might temporarily have a negative adjustment (e.g., toll discount, express lane). Dijkstra fails on negative weights; Bellman-Ford handles them correctly.
- **Negative cycle detection** is built-in — critical for detecting data errors in the graph.
- **O(VE)** — slower than Dijkstra, but correctness on negative weights justifies it.
- **Why not just use Bellman-Ford for everything?** O(VE) vs O((V+E) log V) — for 1000 nodes and 3000 edges, Dijkstra runs in ~12,000 operations vs Bellman-Ford's ~3,000,000. Dijkstra is the primary; Bellman-Ford is the fallback for dynamic scenarios.

#### Prim's Algorithm — Minimum Spanning Tree
**Why Prim's for MST?**
- MST gives the **minimum-cost network** to connect all cities — useful for planning new road infrastructure or warehouse placement.
- **Prim's is better than Kruskal's for dense graphs.** Our city graph is relatively dense (each city connects to 3+ neighbors). Prim's O(E log V) with a heap beats Kruskal's O(E log E) sort-based approach on dense graphs.
- **Why not Kruskal's?** Kruskal's requires sorting all edges first (O(E log E)) and uses Union-Find. For sparse graphs Kruskal's wins; for our dense city graph, Prim's is faster.

#### BFS — connectivity validation
**Why BFS for connectivity?**
- Before running any routing algorithm, we verify the graph is connected (every city is reachable). BFS does this in **O(V + E)** — the theoretical minimum.
- **Why not DFS?** Both are O(V + E) for connectivity. BFS is chosen because it also gives the shortest path in terms of *hop count* (number of stops), which is useful for multi-stop delivery planning.

---

## Module 3 — Greedy Algorithms: Vehicle Assignment

### Problem
Assign packages to vehicles with capacity constraints, maximize deliveries per vehicle, and schedule jobs within deadlines.

### Algorithms chosen

#### Activity Selection — maximize deliveries per vehicle
**Why Activity Selection (Greedy)?**
- Each delivery job has a start time and deadline. We want the maximum number of non-overlapping jobs per vehicle.
- **Greedy by earliest finish time is provably optimal** for this problem (Exchange Argument proof). No DP or backtracking needed.
- **O(n log n)** — just sort by deadline, then one linear scan.
- **Why not DP?** The weighted job scheduling DP (O(n log n) with binary search) is needed only when jobs have different profits. For equal-weight jobs, the greedy approach gives the same result with simpler code.

#### Fractional Knapsack — maximize value per trip
**Why Fractional Knapsack (Greedy)?**
- When loading a vehicle, we can take *fractions* of packages (split shipments). The greedy approach — sort by value/weight ratio, take greedily — is **provably optimal** for the fractional case.
- **O(n log n)** — just sort by ratio.
- **Why not 0/1 Knapsack DP here?** The fractional version allows splitting, so greedy is optimal. The 0/1 version (Module 4) is used when packages cannot be split.
- **The contrast is intentional** — Module 3 shows where greedy works; Module 4 shows where it fails and DP is required.

#### Job Scheduling with Deadlines — maximize profit
**Why this greedy approach?**
- Sort jobs by profit descending, assign each to the latest available slot before its deadline.
- **O(n²)** worst case but simple and correct for small n.
- **Why not a more complex scheduler?** For real-time dispatch decisions, simplicity and speed matter more than theoretical optimality on large inputs. This greedy gives near-optimal results in practice.

### Where greedy fails (intentionally demonstrated)
The 0/1 Knapsack case in Module 4 shows the greedy failure: taking the highest value/weight ratio item first can miss a better combination. This contrast is the core pedagogical point of the assignment.

---

## Module 4 — Dynamic Programming: Optimal Cost Minimization

### Problem
When packages cannot be split (0/1 constraint), greedy fails. We need global optimization over all possible combinations.

### Algorithms chosen

#### 0/1 Knapsack DP
**Why DP over Greedy?**
- **Greedy fails on 0/1 knapsack.** Example: capacity=10, items={(weight=6,value=8),(weight=5,value=5),(weight=5,value=5)}. Greedy takes item 1 (ratio 1.33) → value=8. DP takes items 2+3 → value=10. DP wins.
- **O(nW) time and space** — pseudo-polynomial, but practical for our package counts (n≤50, W≤100).
- **Why not branch-and-bound?** Branch-and-bound is better for very large n, but adds significant implementation complexity. For this scale, DP is cleaner and easier to visualize (the DP table is shown in the UI).
- **Backtracking for item selection** — after filling the DP table, we trace back to find exactly which packages were selected.

#### Floyd-Warshall — all-pairs shortest path
**Why Floyd-Warshall?**
- When we need distances between *every pair* of cities (e.g., for the assignment matrix in vehicle routing), Floyd-Warshall computes all O(V²) pairs in **O(V³)** — more efficient than running Dijkstra V times (also O(V · (V+E) log V), similar asymptotically but with higher constant).
- **Simple triple-loop implementation** — easy to verify correctness.
- **Why not Johnson's Algorithm?** Johnson's is O(V² log V + VE) — better for sparse graphs. Our graph is dense enough that Floyd-Warshall's simplicity wins.
- **Why not V × Dijkstra?** For dense graphs, Floyd-Warshall's cache-friendly access pattern gives better practical performance.

#### Multi-Stage DP — minimize cost over k stops
**Why multi-stage DP?**
- Multi-stop delivery routes (warehouse → hub → depot → customer) are naturally modeled as a DAG with stages. DP on a DAG is **O(V + E)** — optimal.
- **Why not Dijkstra on the full graph?** Dijkstra doesn't exploit the stage structure. Multi-stage DP uses backward induction, which is both faster and gives a cleaner cost decomposition per stage.

---

## Module 5 — Divide & Conquer: Scalability Engine

### Problem
When delivery requests reach 10⁶+, O(n²) algorithms become unusable. We need sub-quadratic solutions.

### Algorithms chosen

#### Parallel Merge Sort — large-scale sorting
**Why Divide & Conquer Merge Sort (again)?**
- At scale, the *divide* step is the key insight: split the problem in half, solve independently, merge. This maps directly to parallel execution (two halves on two cores).
- **Recurrence: T(n) = 2T(n/2) + O(n) → O(n log n)** by Master Theorem Case 2.
- **Why not Quick Sort at scale?** Quick Sort's O(n²) worst case is unacceptable for 10⁶ items. Merge Sort's guaranteed O(n log n) is essential.
- **Why not Counting Sort / Radix Sort?** Our sort keys (deadline, priority, weight) are not bounded integers in a small range — they're arbitrary values. Comparison-based sorts are required.

#### Closest Pair of Warehouses
**Why Divide & Conquer for closest pair?**
- Brute force is O(n²) — for 1000 warehouses that's 500,000 comparisons. The D&C algorithm is **O(n log n)**.
- **The strip optimization** is the key insight: after finding the best distance d in each half, only points within distance d of the dividing line need to be checked — at most 7 points per strip element (geometric proof).
- **Why not k-d trees?** k-d trees give O(log n) per query but O(n log n) to build. For a one-time closest-pair query, the D&C approach is simpler and equally fast.

### Master Theorem Analysis
```
T(n) = 2T(n/2) + O(n)

a = 2, b = 2, f(n) = O(n)
log_b(a) = log_2(2) = 1
f(n) = O(n^1) = O(n^log_b(a))

→ Case 2: T(n) = Θ(n log n)
```

---

## Composite Scoring for Optimal Path (Module 6)

The `/api/algo/optimal-path` endpoint uses a **weighted composite score** instead of raw distance:

```
score(edge) = α × distance_km + β × fuel_cost + γ × time_hours × 100
```

Default weights: α=0.4, β=0.4, γ=0.2

**Why this approach?**
- Pure distance minimization ignores fuel cost (which scales with distance but also with road type).
- Pure cost minimization might choose a longer but cheaper toll-free route.
- Time is normalized by ×100 to bring it to the same scale as km and INR values.
- Dijkstra runs on this composite-weight graph — the algorithm is unchanged, only the edge weights are transformed. This is the standard technique for multi-objective shortest path on non-negative weights.

---

## Summary Table

| Module | Algorithm | Time Complexity | Key Reason for Choice |
|--------|-----------|----------------|----------------------|
| Sorting | Merge Sort | O(n log n) | Stability for deadline fairness |
| Sorting | Quick Sort | O(n log n) avg | Cache efficiency for priority ranking |
| Sorting | Heap Sort | O(n log n) | In-place + reusable as priority queue |
| Graph | Dijkstra | O((V+E) log V) | Optimal for positive weights |
| Graph | Bellman-Ford | O(VE) | Handles negative traffic penalties |
| Graph | Prim's MST | O(E log V) | Dense graph MST |
| Graph | BFS | O(V+E) | Connectivity validation |
| Greedy | Activity Selection | O(n log n) | Provably optimal for interval scheduling |
| Greedy | Fractional Knapsack | O(n log n) | Optimal when splitting allowed |
| DP | 0/1 Knapsack | O(nW) | Global optimum when no splitting |
| DP | Floyd-Warshall | O(V³) | All-pairs shortest path |
| DP | Multi-Stage DP | O(V+E) | DAG cost minimization |
| D&C | Merge Sort (parallel) | O(n log n) | Scalable, parallelizable |
| D&C | Closest Pair | O(n log n) | Sub-quadratic warehouse proximity |
