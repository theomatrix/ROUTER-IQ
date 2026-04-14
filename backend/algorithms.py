"""
All 5 algorithm modules for the Logistics Optimization System.
Each function returns both the result AND a step-by-step log for live visualization.
"""

import heapq
import time
import random
from collections import defaultdict, deque


# ─────────────────────────────────────────────
# MODULE 1: SORTING – Delivery Prioritization
# ─────────────────────────────────────────────

def merge_sort(packages, key_fn, log):
    if len(packages) <= 1:
        return packages
    mid = len(packages) // 2
    left = merge_sort(packages[:mid], key_fn, log)
    right = merge_sort(packages[mid:], key_fn, log)
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if key_fn(left[i]) <= key_fn(right[j]):
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    log.append(f"Merged: {[p['id'] for p in merged]}")
    return merged


def quick_sort(packages, key_fn, log, low=None, high=None):
    arr = packages[:]
    def _qs(arr, low, high):
        if low < high:
            pivot = arr[high]
            i = low - 1
            for j in range(low, high):
                if key_fn(arr[j]) <= key_fn(pivot):
                    i += 1
                    arr[i], arr[j] = arr[j], arr[i]
            arr[i+1], arr[high] = arr[high], arr[i+1]
            pi = i + 1
            log.append(f"Pivot={arr[pi]['id']} at index {pi}, left={[a['id'] for a in arr[low:pi]]}, right={[a['id'] for a in arr[pi+1:high+1]]}")
            _qs(arr, low, pi - 1)
            _qs(arr, pi + 1, high)
    _qs(arr, 0, len(arr) - 1)
    return arr


def heap_sort(packages, key_fn, log):
    arr = packages[:]
    n = len(arr)
    def heapify(arr, n, i):
        largest = i
        l, r = 2*i+1, 2*i+2
        if l < n and key_fn(arr[l]) > key_fn(arr[largest]):
            largest = l
        if r < n and key_fn(arr[r]) > key_fn(arr[largest]):
            largest = r
        if largest != i:
            arr[i], arr[largest] = arr[largest], arr[i]
            log.append(f"Heapify: swapped {arr[i]['id']} <-> {arr[largest]['id']}")
            heapify(arr, n, largest)
    for i in range(n//2 - 1, -1, -1):
        heapify(arr, n, i)
    for i in range(n-1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]
        log.append(f"Extracted max: {arr[i]['id']}")
        heapify(arr, i, 0)
    return arr


def run_sorting(packages):
    log = []
    t0 = time.time()
    ms = merge_sort(packages[:], lambda p: p['deadline'], log)
    ms_time = round((time.time() - t0) * 1000, 3)

    log.append("--- QuickSort by priority ---")
    t0 = time.time()
    qs = quick_sort(packages[:], lambda p: -p['priority'], log)
    qs_time = round((time.time() - t0) * 1000, 3)

    log.append("--- HeapSort by weight ---")
    t0 = time.time()
    hs = heap_sort(packages[:], lambda p: p['weight'], log)
    hs_time = round((time.time() - t0) * 1000, 3)

    return {
        "merge_sort": {"result": ms, "time_ms": ms_time},
        "quick_sort": {"result": qs, "time_ms": qs_time},
        "heap_sort":  {"result": hs, "time_ms": hs_time},
        "log": log
    }


# ─────────────────────────────────────────────
# MODULE 2: GRAPH – Route Optimization
# ─────────────────────────────────────────────

INF = float('inf')

def dijkstra_path(graph, src, dst, log):
    """Dijkstra returning (distance, prev, reconstructed_path) for src→dst."""
    dist = {n: INF for n in graph}
    dist[src] = 0
    prev = {n: None for n in graph}
    pq = [(0, src)]
    visited = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in visited:
            continue
        visited.add(u)
        log.append(f"Visit {u} (dist={d} km)")
        if u == dst:
            break
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
    if dist[dst] == INF:
        return None, None, []
    path = []
    cur = dst
    while cur is not None:
        path.append(cur)
        cur = prev[cur]
    path.reverse()
    log.append(f"Optimal path: {' → '.join(path)}")
    log.append(f"Total distance: {dist[dst]} km")
    return dist[dst], prev, path


def dijkstra(graph, src, log):
    dist = {n: INF for n in graph}
    dist[src] = 0
    prev = {n: None for n in graph}
    pq = [(0, src)]
    visited = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in visited:
            continue
        visited.add(u)
        log.append(f"Dijkstra: visiting {u}, dist={d}")
        for v, w in graph[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
    return dist, prev


def bellman_ford(graph, nodes, src, log):
    dist = {n: INF for n in nodes}
    dist[src] = 0
    edges = [(u, v, w) for u in graph for v, w in graph[u]]
    for i in range(len(nodes) - 1):
        updated = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                updated = True
        log.append(f"BF iteration {i+1}: {dist}")
        if not updated:
            log.append("Early termination")
            break
    # negative cycle check
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            log.append("Negative cycle detected!")
    return dist


def prim_mst(graph, nodes, log):
    start = nodes[0]
    in_mst = set([start])
    edges = []
    mst = []
    total_cost = 0
    for v, w in graph[start]:
        heapq.heappush(edges, (w, start, v))
    while edges and len(in_mst) < len(nodes):
        w, u, v = heapq.heappop(edges)
        if v in in_mst:
            continue
        in_mst.add(v)
        mst.append({"from": u, "to": v, "weight": w})
        total_cost += w
        log.append(f"Prim MST: added edge {u}-{v} weight={w}")
        for nv, nw in graph[v]:
            if nv not in in_mst:
                heapq.heappush(edges, (nw, v, nv))
    return mst, total_cost


def bfs(graph, src, log):
    visited = []
    queue = deque([src])
    seen = set([src])
    while queue:
        node = queue.popleft()
        visited.append(node)
        log.append(f"BFS: visited {node}")
        for v, _ in graph[node]:
            if v not in seen:
                seen.add(v)
                queue.append(v)
    return visited


def run_graph(graph_data, source):
    log = []
    nodes = list(graph_data.keys())
    graph = {n: [(e['to'], e['weight']) for e in graph_data[n]] for n in graph_data}

    t0 = time.time()
    dijk_dist, dijk_prev = dijkstra(graph, source, log)
    dijk_time = round((time.time() - t0) * 1000, 3)

    log.append("--- Bellman-Ford ---")
    t0 = time.time()
    bf_dist = bellman_ford(graph, nodes, source, log)
    bf_time = round((time.time() - t0) * 1000, 3)

    log.append("--- Prim MST ---")
    mst, mst_cost = prim_mst(graph, nodes, log)

    log.append("--- BFS ---")
    bfs_order = bfs(graph, source, log)

    # build path helper
    def get_path(prev, target):
        path = []
        cur = target
        while cur is not None:
            path.append(cur)
            cur = prev[cur]
        return list(reversed(path))

    paths = {n: get_path(dijk_prev, n) for n in nodes if dijk_dist[n] != INF}

    return {
        "dijkstra": {"distances": {k: (v if v != INF else -1) for k, v in dijk_dist.items()}, "paths": paths, "time_ms": dijk_time},
        "bellman_ford": {"distances": {k: (v if v != INF else -1) for k, v in bf_dist.items()}, "time_ms": bf_time},
        "mst": {"edges": mst, "total_cost": mst_cost},
        "bfs_order": bfs_order,
        "log": log
    }


# ─────────────────────────────────────────────
# MODULE 3: GREEDY – Vehicle Assignment
# ─────────────────────────────────────────────

def activity_selection(jobs, log):
    sorted_jobs = sorted(jobs, key=lambda j: j['deadline'])
    selected = []
    last_end = 0
    for job in sorted_jobs:
        if job['start'] >= last_end:
            selected.append(job)
            last_end = job['deadline']
            log.append(f"Selected job {job['id']} [{job['start']}-{job['deadline']}]")
        else:
            log.append(f"Skipped job {job['id']} (conflict)")
    return selected


def fractional_knapsack(packages, capacity, log):
    items = sorted(packages, key=lambda p: p['value']/p['weight'], reverse=True)
    total_value = 0
    remaining = capacity
    taken = []
    for item in items:
        if remaining <= 0:
            break
        frac = min(1.0, remaining / item['weight'])
        taken.append({"id": item['id'], "fraction": round(frac, 3), "value": round(frac * item['value'], 2)})
        total_value += frac * item['value']
        remaining -= frac * item['weight']
        log.append(f"Fractional KS: took {frac:.2f} of {item['id']}, value={frac*item['value']:.2f}")
    return taken, round(total_value, 2)


def job_scheduling(jobs, log):
    max_deadline = max(j['deadline'] for j in jobs)
    slots = [None] * (max_deadline + 1)
    sorted_jobs = sorted(jobs, key=lambda j: -j['profit'])
    scheduled = []
    for job in sorted_jobs:
        for t in range(min(job['deadline'], max_deadline), 0, -1):
            if slots[t] is None:
                slots[t] = job['id']
                scheduled.append(job)
                log.append(f"Scheduled {job['id']} at slot {t}, profit={job['profit']}")
                break
    return scheduled, sum(j['profit'] for j in scheduled)


def run_greedy(packages, vehicles, jobs):
    log = []
    act = activity_selection(jobs, log)
    log.append("--- Fractional Knapsack ---")
    fk_taken, fk_val = fractional_knapsack(packages, vehicles[0]['capacity'], log)
    log.append("--- Job Scheduling ---")
    sched, total_profit = job_scheduling(jobs, log)
    return {
        "activity_selection": {"selected": act, "count": len(act)},
        "fractional_knapsack": {"taken": fk_taken, "total_value": fk_val},
        "job_scheduling": {"scheduled": [j['id'] for j in sched], "total_profit": total_profit},
        "log": log
    }


# ─────────────────────────────────────────────
# MODULE 4: DYNAMIC PROGRAMMING
# ─────────────────────────────────────────────

def knapsack_01(packages, capacity, log):
    n = len(packages)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        w = packages[i-1]['weight']
        v = packages[i-1]['value']
        for c in range(capacity + 1):
            if w <= c:
                dp[i][c] = max(dp[i-1][c], dp[i-1][c-w] + v)
            else:
                dp[i][c] = dp[i-1][c]
    # backtrack
    selected = []
    c = capacity
    for i in range(n, 0, -1):
        if dp[i][c] != dp[i-1][c]:
            selected.append(packages[i-1]['id'])
            c -= packages[i-1]['weight']
    log.append(f"0/1 Knapsack DP table built, max value={dp[n][capacity]}")
    log.append(f"Selected packages: {selected}")
    # return a small slice of dp table for visualization
    table_preview = [dp[i][:min(capacity+1, 10)] for i in range(min(n+1, 6))]
    return {"max_value": dp[n][capacity], "selected": selected, "dp_table_preview": table_preview}


def floyd_warshall(nodes, edges, log):
    idx = {n: i for i, n in enumerate(nodes)}
    n = len(nodes)
    dist = [[INF]*n for _ in range(n)]
    for i in range(n):
        dist[i][i] = 0
    for u, v, w in edges:
        dist[idx[u]][idx[v]] = w
        dist[idx[v]][idx[u]] = w
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
        log.append(f"FW: processed intermediate node {nodes[k]}")
    result = {}
    for i, u in enumerate(nodes):
        result[u] = {}
        for j, v in enumerate(nodes):
            result[u][v] = dist[i][j] if dist[i][j] != INF else -1
    return result


def multistage_dp(stages, log):
    """Minimize cost over k stages."""
    n = len(stages)
    cost = [INF] * n
    cost[-1] = 0
    path = [-1] * n
    for i in range(n-2, -1, -1):
        for j, w in stages[i]:
            if w + cost[j] < cost[i]:
                cost[i] = w + cost[j]
                path[i] = j
        log.append(f"Stage {i}: min cost = {cost[i]}, next = {path[i]}")
    # reconstruct
    route = []
    cur = 0
    while cur != -1:
        route.append(cur)
        cur = path[cur]
    return {"min_cost": cost[0], "route": route}


def run_dp(packages, nodes, edges, stages):
    log = []
    ks = knapsack_01(packages, 50, log)
    log.append("--- Floyd-Warshall ---")
    fw = floyd_warshall(nodes, edges, log)
    log.append("--- Multi-Stage DP ---")
    ms = multistage_dp(stages, log)
    return {
        "knapsack_01": ks,
        "floyd_warshall": fw,
        "multistage": ms,
        "log": log
    }


# ─────────────────────────────────────────────
# MODULE 5: DIVIDE & CONQUER – Scalability
# ─────────────────────────────────────────────

def merge_sort_parallel(arr, key_fn, log, depth=0):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort_parallel(arr[:mid], key_fn, log, depth+1)
    right = merge_sort_parallel(arr[mid:], key_fn, log, depth+1)
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if key_fn(left[i]) <= key_fn(right[j]):
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
    merged.extend(left[i:]); merged.extend(right[j:])
    if depth <= 2:
        log.append(f"D&C depth={depth}: merged {len(merged)} items")
    return merged


def closest_pair(points, log):
    """Closest pair of warehouses using divide & conquer."""
    def dist(p1, p2):
        return ((p1[0]-p2[0])**2 + (p1[1]-p2[1])**2) ** 0.5

    def brute(pts):
        min_d = INF
        pair = None
        for i in range(len(pts)):
            for j in range(i+1, len(pts)):
                d = dist(pts[i], pts[j])
                if d < min_d:
                    min_d = d; pair = (pts[i], pts[j])
        return min_d, pair

    def strip_closest(strip, d):
        min_d = d
        pair = None
        strip.sort(key=lambda p: p[1])
        for i in range(len(strip)):
            j = i + 1
            while j < len(strip) and (strip[j][1] - strip[i][1]) < min_d:
                d2 = dist(strip[i], strip[j])
                if d2 < min_d:
                    min_d = d2; pair = (strip[i], strip[j])
                j += 1
        return min_d, pair

    def rec(pts):
        n = len(pts)
        if n <= 3:
            return brute(pts)
        mid = n // 2
        mid_x = pts[mid][0]
        dl, pl = rec(pts[:mid])
        dr, pr = rec(pts[mid:])
        if dl < dr:
            d, pair = dl, pl
        else:
            d, pair = dr, pr
        log.append(f"D&C closest: left={dl:.2f}, right={dr:.2f}, best={d:.2f}")
        strip = [p for p in pts if abs(p[0] - mid_x) < d]
        ds, ps = strip_closest(strip, d)
        if ds < d:
            return ds, ps
        return d, pair

    sorted_pts = sorted(points, key=lambda p: p[0])
    min_d, pair = rec(sorted_pts)
    return {"min_distance": round(min_d, 4), "pair": list(pair) if pair else []}


def run_divide_conquer(packages, warehouses):
    log = []
    t0 = time.time()
    sorted_pkgs = merge_sort_parallel(packages[:], lambda p: p['deadline'], log)
    dc_time = round((time.time() - t0) * 1000, 3)
    log.append("--- Closest Pair of Warehouses ---")
    cp = closest_pair([(w['x'], w['y']) for w in warehouses], log)
    return {
        "parallel_merge_sort": {"result": sorted_pkgs, "time_ms": dc_time},
        "closest_pair": cp,
        "log": log,
        "master_theorem": "T(n) = 2T(n/2) + O(n) → O(n log n)"
    }
