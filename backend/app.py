from flask import Flask, jsonify, request, Response
from flask_cors import CORS
import folium
import json
from demo_data import (generate_packages, generate_vehicles, generate_graph,
                       generate_jobs, generate_warehouses, generate_stages,
                       CITY_COORDS, FUEL_COST_PER_KM)
from algorithms import run_sorting, run_graph, run_greedy, run_dp, run_divide_conquer, dijkstra_path

app = Flask(__name__)
CORS(app)

# ── seed data ──────────────────────────────────────────────────────────────────
packages   = generate_packages()
vehicles   = generate_vehicles()
graph, raw_edges = generate_graph()
jobs       = generate_jobs()
warehouses = generate_warehouses()
stages     = generate_stages()
CITIES     = list(graph.keys())

# ── dashboard ──────────────────────────────────────────────────────────────────
@app.route("/api/dashboard")
def dashboard():
    return jsonify({
        "total_packages": len(packages),
        "pending":    sum(1 for p in packages if p["status"] == "pending"),
        "in_transit": sum(1 for p in packages if p["status"] == "in-transit"),
        "delivered":  sum(1 for p in packages if p["status"] == "delivered"),
        "vehicles":   len(vehicles),
        "available_vehicles": sum(1 for v in vehicles if v["status"] == "available"),
        "cities": len(CITIES),
        "warehouses": len(warehouses)
    })

@app.route("/api/packages")
def get_packages():
    return jsonify(packages)

@app.route("/api/vehicles")
def get_vehicles():
    return jsonify(vehicles)

@app.route("/api/graph")
def get_graph():
    nodes = CITIES
    edges = []
    seen = set()
    for u in graph:
        for e in graph[u]:
            key = tuple(sorted([u, e["to"]]))
            if key not in seen:
                seen.add(key)
                edges.append({"from": u, "to": e["to"], "weight": e["weight"]})
    # include coordinates
    coords = {city: {"lat": CITY_COORDS[city]["lat"], "lng": CITY_COORDS[city]["lng"], "label": CITY_COORDS[city]["label"]} for city in CITIES}
    return jsonify({"nodes": nodes, "edges": edges, "coords": coords})

# ── Folium pin-drop map (for admin location picker) ───────────────────────────
@app.route("/api/pin-map")
def pin_map():
    m = folium.Map(
        location=[20.5, 78.9],
        zoom_start=5,
        tiles="CartoDB dark_matter",
        prefer_canvas=True
    )

    # existing cities as reference markers
    for city, coords in CITY_COORDS.items():
        folium.CircleMarker(
            location=[coords['lat'], coords['lng']],
            radius=7,
            color='#6366f1',
            fill=True,
            fill_color='#1e1b4b',
            fill_opacity=1,
            tooltip=f"📍 {city}",
            popup=folium.Popup(
                f'<div style="background:#0f172a;color:#818cf8;padding:6px 10px;'
                f'border-radius:6px;font-family:monospace;font-size:12px">{city}</div>',
                max_width=160
            )
        ).add_to(m)

    map_var = m.get_name()

    # get_root().render() gives a full standalone HTML document (unlike _repr_html_)
    html_str = m.get_root().render()

    # IMPORTANT: Folium places the map init JS *after* </body> and before </html>.
    # So we must inject our click handler before </html> — not </body> — to ensure
    # map_var exists when our script runs.
    click_script = f"""
<script>
(function() {{
    var pinMarker = null;

    {map_var}.on("click", function(e) {{
        var lat = e.latlng.lat.toFixed(6);
        var lng = e.latlng.lng.toFixed(6);

        if (pinMarker) {{ {map_var}.removeLayer(pinMarker); }}

        pinMarker = L.marker([lat, lng], {{ draggable: true }}).addTo({map_var});

        function makePopup(la, ln) {{
            return "<div style='background:#0f172a;color:#e2e8f0;padding:10px 14px;"
                 + "border-radius:8px;font-family:monospace;font-size:12px;min-width:160px'>"
                 + "<b style='color:#a78bfa;font-size:13px'>&#128205; Pin Dropped</b><br><br>"
                 + "<span style='color:#64748b'>Lat: </span>"
                 + "<span style='color:#34d399'>" + la + "</span><br>"
                 + "<span style='color:#64748b'>Lng: </span>"
                 + "<span style='color:#34d399'>" + ln + "</span><br><br>"
                 + "<span style='color:#475569;font-size:10px'>Drag to fine-tune</span>"
                 + "</div>";
        }}

        pinMarker.bindPopup(makePopup(lat, lng)).openPopup();

        window.parent.postMessage(
            {{ type: "PIN_DROP", lat: parseFloat(lat), lng: parseFloat(lng) }},
            "*"
        );

        pinMarker.on("dragend", function(ev) {{
            var pos = ev.target.getLatLng();
            var dlat = pos.lat.toFixed(6);
            var dlng = pos.lng.toFixed(6);
            pinMarker.setPopupContent(makePopup(dlat, dlng)).openPopup();
            window.parent.postMessage(
                {{ type: "PIN_DROP", lat: parseFloat(dlat), lng: parseFloat(dlng) }},
                "*"
            );
        }});
    }});
}})();
</script>
"""

    banner = (
        '<div style="position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:9999;'
        'background:rgba(10,5,30,0.92);border:1px solid #a78bfa;border-radius:8px;'
        'padding:8px 20px;color:#a78bfa;font-size:12px;font-family:monospace;'
        'pointer-events:none;white-space:nowrap;">'
        '&#128205; Click anywhere to drop a pin &nbsp;&middot;&nbsp; Drag to adjust'
        '</div>'
    )

    # inject banner into <body>, click script before </html> (after map init JS)
    html_str = html_str.replace('<body>', '<body>' + banner)
    html_str = html_str.replace('</html>', click_script + '</html>')
    html_str = html_str.replace(
        '</body>',
        '<script>document.body.style.background="#050d1a";</script></body>'
    )
    return Response(html_str, mimetype='text/html')


# ── Folium interactive map ─────────────────────────────────────────────────────
@app.route("/api/map")
def get_map():
    src = request.args.get("source", CITIES[0])
    dst = request.args.get("destination", CITIES[1])

    # compute optimal path
    log = []
    g = {n: [(e['to'], e['weight']) for e in graph[n]] for n in graph}
    dist, prev, path = dijkstra_path(g, src, dst, log)

    path_set = set()
    if path and len(path) > 1:
        for i in range(len(path) - 1):
            path_set.add(tuple(sorted([path[i], path[i+1]])))

    # build folium map centred on India
    m = folium.Map(
        location=[20.5, 78.9],
        zoom_start=5,
        tiles="CartoDB dark_matter",
        prefer_canvas=True
    )

    # draw all edges (road network)
    seen_edges = set()
    for u in graph:
        for e in graph[u]:
            key = tuple(sorted([u, e['to']]))
            if key in seen_edges:
                continue
            seen_edges.add(key)
            a = CITY_COORDS[u]
            b = CITY_COORDS[e['to']]
            is_path = key in path_set
            folium.PolyLine(
                locations=[[a['lat'], a['lng']], [b['lat'], b['lng']]],
                color='#6366f1' if is_path else '#1e3a5f',
                weight=4 if is_path else 1.5,
                opacity=1.0 if is_path else 0.45,
                dash_array=None if is_path else '6 4',
                tooltip=f"{u} ↔ {e['to']}: {e['weight']} km"
            ).add_to(m)
            # distance label on path edges
            if is_path:
                mid_lat = (a['lat'] + b['lat']) / 2
                mid_lng = (a['lng'] + b['lng']) / 2
                folium.Marker(
                    location=[mid_lat, mid_lng],
                    icon=folium.DivIcon(
                        html=f'<div style="background:#1e1060;color:#a5b4fc;padding:2px 6px;border-radius:4px;font-size:11px;font-weight:700;border:1px solid #6366f1;white-space:nowrap">{e["weight"]} km</div>',
                        icon_size=(70, 20), icon_anchor=(35, 10)
                    )
                ).add_to(m)

    # draw city markers
    for city, coords in CITY_COORDS.items():
        is_src = city == src
        is_dst = city == dst
        on_path = path and city in path

        if is_src:
            color, icon_char, bg = '#10b981', 'S', '#064e3b'
        elif is_dst:
            color, icon_char, bg = '#ef4444', 'D', '#450a0a'
        elif on_path:
            color, icon_char, bg = '#818cf8', '●', '#1e1b4b'
        else:
            color, icon_char, bg = '#475569', '●', '#0f172a'

        # popup with city info + click-to-select JS
        popup_html = f"""
        <div style="background:#0f172a;color:#e2e8f0;padding:10px 14px;border-radius:8px;min-width:160px;font-family:monospace">
          <div style="font-size:14px;font-weight:700;color:{color};margin-bottom:6px">{city}</div>
          <div style="font-size:11px;color:#64748b">Lat: {coords['lat']}  Lng: {coords['lng']}</div>
          <hr style="border-color:#1e293b;margin:6px 0"/>
          <button onclick="window.parent.postMessage({{type:'SET_SOURCE',city:'{city}'}},'*')"
            style="background:#064e3b;color:#34d399;border:1px solid #10b981;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer;margin-right:4px">
            Set Source
          </button>
          <button onclick="window.parent.postMessage({{type:'SET_DEST',city:'{city}'}},'*')"
            style="background:#450a0a;color:#f87171;border:1px solid #ef4444;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer">
            Set Dest
          </button>
        </div>
        """

        folium.Marker(
            location=[coords['lat'], coords['lng']],
            popup=folium.Popup(popup_html, max_width=220),
            tooltip=f"{'🟢 SOURCE: ' if is_src else '🔴 DEST: ' if is_dst else ''}{city}",
            icon=folium.DivIcon(
                html=f'''<div style="
                  background:{bg};color:{color};
                  border:2px solid {color};border-radius:50%;
                  width:28px;height:28px;display:flex;align-items:center;justify-content:center;
                  font-size:12px;font-weight:800;
                  box-shadow:0 0 {'12px ' + color if is_src or is_dst else '4px #0f172a'};
                  cursor:pointer">{icon_char}</div>''',
                icon_size=(28, 28), icon_anchor=(14, 14)
            )
        ).add_to(m)

    # draw animated path arrows
    if path and len(path) > 1:
        path_coords = [[CITY_COORDS[c]['lat'], CITY_COORDS[c]['lng']] for c in path]
        folium.PolyLine(
            locations=path_coords,
            color='#818cf8', weight=3, opacity=0.9,
            tooltip=f"Optimal: {' → '.join(path)}"
        ).add_to(m)

    # inject postMessage bridge so parent React app can receive city clicks
    bridge_js = """
    <script>
    document.addEventListener('DOMContentLoaded', function() {
      // make map background dark
      document.body.style.background = '#050d1a';
    });
    </script>
    """
    html_str = m._repr_html_()
    html_str = html_str.replace('</body>', bridge_js + '</body>')

    return Response(html_str, mimetype='text/html')


# ── point-to-point route with cost breakdown ───────────────────────────────────
@app.route("/api/route")
def get_route():
    src = request.args.get("source", CITIES[0])
    dst = request.args.get("destination", CITIES[1])
    if src not in graph or dst not in graph:
        return jsonify({"error": "Invalid city"}), 400

    log = []
    g = {n: [(e['to'], e['weight']) for e in graph[n]] for n in graph}
    dist, prev, path = dijkstra_path(g, src, dst, log)

    if dist is None:
        return jsonify({"error": "No path found"}), 404

    # build segment breakdown
    segments = []
    for i in range(len(path) - 1):
        u, v = path[i], path[i+1]
        seg_dist = next(w for nv, w in g[u] if nv == v)
        segments.append({
            "from": u, "to": v,
            "distance_km": seg_dist,
            "fuel_cost": round(seg_dist * FUEL_COST_PER_KM, 2)
        })

    return jsonify({
        "source": src,
        "destination": dst,
        "path": path,
        "total_distance_km": dist,
        "total_fuel_cost": round(dist * FUEL_COST_PER_KM, 2),
        "estimated_hours": round(dist / 60, 1),   # avg 60 km/h
        "segments": segments,
        "log": log
    })

# ── algorithm endpoints ────────────────────────────────────────────────────────
@app.route("/api/algo/sorting")
def algo_sorting():
    return jsonify(run_sorting(packages))

@app.route("/api/algo/graph")
def algo_graph():
    source = request.args.get("source", CITIES[0])
    return jsonify(run_graph(graph, source))

@app.route("/api/algo/greedy")
def algo_greedy():
    return jsonify(run_greedy(packages, vehicles, jobs))

@app.route("/api/algo/dp")
def algo_dp():
    edges_list = [(u, v, w) for u, v, w in raw_edges]
    return jsonify(run_dp(packages, CITIES, edges_list, stages))

@app.route("/api/algo/divide_conquer")
def algo_dc():
    return jsonify(run_divide_conquer(packages, warehouses))

# ── assign package to vehicle ──────────────────────────────────────────────────
@app.route("/api/assign", methods=["POST"])
def assign():
    data = request.json
    pkg_id = data.get("package_id")
    veh_id = data.get("vehicle_id")
    pkg = next((p for p in packages if p["id"] == pkg_id), None)
    veh = next((v for v in vehicles if v["id"] == veh_id), None)
    if not pkg or not veh:
        return jsonify({"error": "Not found"}), 404
    if veh["current_load"] + pkg["weight"] > veh["capacity"]:
        return jsonify({"error": "Vehicle over capacity"}), 400
    pkg["status"] = "in-transit"
    veh["current_load"] += pkg["weight"]
    veh["status"] = "en-route"
    return jsonify({"message": f"{pkg_id} assigned to {veh_id}", "package": pkg, "vehicle": veh})

# ── ADMIN: add package ─────────────────────────────────────────────────────────
@app.route("/api/admin/package", methods=["POST"])
def admin_add_package():
    d = request.json
    new_id = f"PKG-{len(packages)+1:03d}"
    pkg = {
        "id": new_id,
        "weight":      int(d.get("weight", 1)),
        "value":       int(d.get("value", 10)),
        "priority":    int(d.get("priority", 1)),
        "deadline":    int(d.get("deadline", 5)),
        "distance":    float(d.get("distance", 0)),
        "destination": d.get("destination", CITIES[1]),
        "status":      d.get("status", "pending"),
        "description": d.get("description", ""),
        "sender":      d.get("sender", ""),
        "receiver":    d.get("receiver", ""),
    }
    packages.append(pkg)
    return jsonify({"message": "Package added", "package": pkg}), 201

@app.route("/api/admin/package/<pkg_id>", methods=["DELETE"])
def admin_delete_package(pkg_id):
    global packages
    before = len(packages)
    packages = [p for p in packages if p["id"] != pkg_id]
    if len(packages) == before:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"message": f"{pkg_id} deleted"})

# ── ADMIN: add vehicle ─────────────────────────────────────────────────────────
@app.route("/api/admin/vehicle", methods=["POST"])
def admin_add_vehicle():
    d = request.json
    new_id = f"VEH-{len(vehicles)+1:02d}"
    veh = {
        "id":           new_id,
        "capacity":     int(d.get("capacity", 50)),
        "current_load": 0,
        "location":     d.get("location", CITIES[0]),
        "fuel":         int(d.get("fuel", 100)),
        "status":       d.get("status", "available"),
        "driver":       d.get("driver", ""),
        "plate":        d.get("plate", ""),
        "type":         d.get("type", "truck"),
    }
    vehicles.append(veh)
    return jsonify({"message": "Vehicle added", "vehicle": veh}), 201

@app.route("/api/admin/vehicle/<veh_id>", methods=["DELETE"])
def admin_delete_vehicle(veh_id):
    global vehicles
    before = len(vehicles)
    vehicles = [v for v in vehicles if v["id"] != veh_id]
    if len(vehicles) == before:
        return jsonify({"error": "Not found"}), 404
    return jsonify({"message": f"{veh_id} deleted"})

# ── ADMIN: add location ────────────────────────────────────────────────────────
@app.route("/api/admin/location", methods=["POST"])
def admin_add_location():
    d = request.json
    name = d.get("name", "").strip()
    lat  = float(d.get("lat", 0))
    lng  = float(d.get("lng", 0))
    if not name:
        return jsonify({"error": "Name required"}), 400
    if name in CITY_COORDS:
        return jsonify({"error": "Location already exists"}), 409

    CITY_COORDS[name] = {"lat": lat, "lng": lng, "label": d.get("label", name)}
    CITIES.append(name)

    # add to graph: connect to 3 nearest existing cities
    from demo_data import haversine as _hav
    import math
    def _dist(c1_lat, c1_lng, c2_lat, c2_lng):
        R = 6371
        la1,lo1 = math.radians(c1_lat), math.radians(c1_lng)
        la2,lo2 = math.radians(c2_lat), math.radians(c2_lng)
        a = math.sin((la2-la1)/2)**2 + math.cos(la1)*math.cos(la2)*math.sin((lo2-lo1)/2)**2
        return round(2*R*math.asin(math.sqrt(a)), 1)

    graph[name] = []
    neighbors = sorted(
        [(int(_dist(lat, lng, CITY_COORDS[c]["lat"], CITY_COORDS[c]["lng"])), c)
         for c in CITIES if c != name],
        key=lambda x: x[0]
    )
    for w, neighbor in neighbors[:3]:
        graph[name].append({"to": neighbor, "weight": w})
        graph[neighbor].append({"to": name, "weight": w})
        raw_edges.append((name, neighbor, w))

    return jsonify({"message": f"Location '{name}' added", "cities": CITIES}), 201

@app.route("/api/admin/location/<name>", methods=["DELETE"])
def admin_delete_location(name):
    if name not in CITY_COORDS:
        return jsonify({"error": "Not found"}), 404
    if len(CITIES) <= 2:
        return jsonify({"error": "Cannot remove — minimum 2 cities required"}), 400
    CITY_COORDS.pop(name)
    CITIES.remove(name)
    graph.pop(name, None)
    for city in graph:
        graph[city] = [e for e in graph[city] if e["to"] != name]
    return jsonify({"message": f"'{name}' removed", "cities": CITIES})

# ── ALGO: optimal-path animation frames ───────────────────────────────────────
@app.route("/api/algo/optimal-path")
def algo_optimal_path():
    """
    Returns step-by-step Dijkstra frames for animation.
    Each frame: { visited, current, distances, path_so_far, edge_relaxed }
    Score = alpha*distance + beta*fuel_cost + gamma*time_hours
    """
    import heapq
    src = request.args.get("source", CITIES[0])
    dst = request.args.get("destination", CITIES[1])
    alpha = float(request.args.get("alpha", 0.4))   # distance weight
    beta  = float(request.args.get("beta",  0.4))   # cost weight
    gamma = float(request.args.get("gamma", 0.2))   # time weight

    if src not in graph or dst not in graph:
        return jsonify({"error": "Invalid city"}), 400

    INF = float('inf')
    # build composite-weight graph
    g = {}
    for u in graph:
        g[u] = []
        for e in graph[u]:
            v, km = e['to'], e['weight']
            fuel  = km * FUEL_COST_PER_KM
            hrs   = km / 60.0
            score = round(alpha * km + beta * fuel + gamma * hrs * 100, 2)
            g[u].append((v, score, km, fuel, hrs))

    dist  = {n: INF for n in g}
    prev  = {n: None for n in g}
    dist[src] = 0
    pq = [(0, src)]
    visited = []
    frames  = []

    while pq:
        d, u = heapq.heappop(pq)
        if u in visited:
            continue
        visited.append(u)

        # reconstruct current best path to u
        path_now = []
        cur = u
        while cur:
            path_now.append(cur)
            cur = prev[cur]
        path_now.reverse()

        frames.append({
            "step":        len(frames) + 1,
            "current":     u,
            "visited":     list(visited),
            "distances":   {k: (v if v != INF else -1) for k, v in dist.items()},
            "path_so_far": path_now,
            "edge_relaxed": None
        })

        if u == dst:
            break

        for v, score, km, fuel, hrs in g[u]:
            if dist[u] + score < dist[v]:
                dist[v] = dist[u] + score
                prev[v] = u
                heapq.heappush(pq, (dist[v], v))
                frames.append({
                    "step":        len(frames) + 1,
                    "current":     u,
                    "visited":     list(visited),
                    "distances":   {k: (val if val != INF else -1) for k, val in dist.items()},
                    "path_so_far": path_now,
                    "edge_relaxed": {"from": u, "to": v, "km": km, "fuel": round(fuel,2), "hrs": round(hrs,2), "score": score}
                })

    # final path
    final_path = []
    cur = dst
    while cur:
        final_path.append(cur)
        cur = prev[cur]
    final_path.reverse()

    # segment details
    segments = []
    for i in range(len(final_path)-1):
        u, v = final_path[i], final_path[i+1]
        km = next((e['weight'] for e in graph[u] if e['to'] == v), 0)
        segments.append({
            "from": u, "to": v,
            "km": km,
            "fuel": round(km * FUEL_COST_PER_KM, 2),
            "hrs": round(km / 60, 2)
        })

    total_km   = sum(s["km"]   for s in segments)
    total_fuel = sum(s["fuel"] for s in segments)
    total_hrs  = sum(s["hrs"]  for s in segments)

    return jsonify({
        "frames":       frames,
        "final_path":   final_path,
        "segments":     segments,
        "total_km":     total_km,
        "total_fuel":   round(total_fuel, 2),
        "total_hrs":    round(total_hrs, 2),
        "weights":      {"alpha": alpha, "beta": beta, "gamma": gamma},
        "nodes":        CITIES,
        "edges":        [{"from": u, "to": e["to"], "weight": e["weight"]}
                         for u in graph for e in graph[u]],
        "coords":       {c: {"lat": CITY_COORDS[c]["lat"], "lng": CITY_COORDS[c]["lng"]}
                         for c in CITIES}
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
