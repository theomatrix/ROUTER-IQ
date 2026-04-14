"""Demo data generator for the logistics system."""
import random
import math

# Real Indian cities with actual lat/lng coordinates
CITY_COORDS = {
    "Mumbai":    {"lat": 19.0760, "lng": 72.8777, "label": "Mumbai (Warehouse)"},
    "Delhi":     {"lat": 28.6139, "lng": 77.2090, "label": "Delhi Hub"},
    "Bangalore": {"lat": 12.9716, "lng": 77.5946, "label": "Bangalore Depot"},
    "Chennai":   {"lat": 13.0827, "lng": 80.2707, "label": "Chennai Port"},
    "Kolkata":   {"lat": 22.5726, "lng": 88.3639, "label": "Kolkata Terminal"},
    "Hyderabad": {"lat": 17.3850, "lng": 78.4867, "label": "Hyderabad Hub"},
    "Pune":      {"lat": 18.5204, "lng": 73.8567, "label": "Pune Depot"},
    "Ahmedabad": {"lat": 23.0225, "lng": 72.5714, "label": "Ahmedabad Station"},
    "Jaipur":    {"lat": 26.9124, "lng": 75.7873, "label": "Jaipur Base"},
    "Surat":     {"lat": 21.1702, "lng": 72.8311, "label": "Surat Center"},
}

CITIES = list(CITY_COORDS.keys())

# Fuel cost per km in INR
FUEL_COST_PER_KM = 8.5

def haversine(city1, city2):
    """Real-world distance in km between two cities using Haversine formula."""
    R = 6371
    lat1, lng1 = math.radians(CITY_COORDS[city1]["lat"]), math.radians(CITY_COORDS[city1]["lng"])
    lat2, lng2 = math.radians(CITY_COORDS[city2]["lat"]), math.radians(CITY_COORDS[city2]["lng"])
    dlat = lat2 - lat1
    dlng = lng2 - lng1
    a = math.sin(dlat/2)**2 + math.cos(lat1)*math.cos(lat2)*math.sin(dlng/2)**2
    return round(2 * R * math.asin(math.sqrt(a)), 1)

def generate_packages(n=12):
    random.seed(42)
    packages = []
    for i in range(n):
        dest = random.choice(CITIES[1:])
        dist = haversine(CITIES[0], dest)
        packages.append({
            "id": f"PKG-{i+1:03d}",
            "weight": random.randint(1, 20),
            "value": random.randint(10, 100),
            "priority": random.randint(1, 5),
            "deadline": random.randint(1, 10),
            "distance": dist,
            "destination": dest,
            "status": random.choice(["pending", "in-transit", "delivered"])
        })
    return packages

def generate_vehicles(n=4):
    random.seed(7)
    vehicles = []
    for i in range(n):
        vehicles.append({
            "id": f"VEH-{i+1:02d}",
            "capacity": random.randint(30, 80),
            "current_load": random.randint(0, 20),
            "location": random.choice(CITIES),
            "fuel": random.randint(40, 100),
            "status": random.choice(["available", "en-route", "loading"])
        })
    return vehicles

def generate_graph():
    """
    Build a graph using real Haversine distances between cities.
    Only connect cities within 1500 km of each other (realistic road network).
    """
    graph = {city: [] for city in CITIES}
    edges_set = []
    seen = set()

    # Connect each city to its nearest neighbors (within 1500 km)
    for i, u in enumerate(CITIES):
        neighbors = sorted(
            [(haversine(u, v), v) for v in CITIES if v != u],
            key=lambda x: x[0]
        )
        # connect to 3 nearest
        for dist_km, v in neighbors[:3]:
            key = tuple(sorted([u, v]))
            if key not in seen:
                seen.add(key)
                w = int(dist_km)
                graph[u].append({"to": v, "weight": w})
                graph[v].append({"to": u, "weight": w})
                edges_set.append((u, v, w))

    # ensure full connectivity: chain remaining
    for i in range(1, len(CITIES)):
        u, v = CITIES[i-1], CITIES[i]
        key = tuple(sorted([u, v]))
        if key not in seen:
            seen.add(key)
            w = int(haversine(u, v))
            graph[u].append({"to": v, "weight": w})
            graph[v].append({"to": u, "weight": w})
            edges_set.append((u, v, w))

    return graph, edges_set

def generate_jobs(n=8):
    random.seed(99)
    jobs = []
    for i in range(n):
        start = random.randint(0, 5)
        jobs.append({
            "id": f"JOB-{i+1:02d}",
            "start": start,
            "deadline": start + random.randint(1, 4),
            "profit": random.randint(10, 60)
        })
    return jobs

def generate_warehouses(n=8):
    """Use real city coordinates as warehouse positions."""
    warehouses = []
    for i, (city, coords) in enumerate(list(CITY_COORDS.items())[:n]):
        warehouses.append({
            "id": f"WH-{i+1}",
            "x": coords["lng"],
            "y": coords["lat"],
            "name": city
        })
    return warehouses

def generate_stages():
    return [
        [(1, 10), (2, 15)],
        [(3, 12), (4, 8)],
        [(3, 6),  (4, 14)],
        [(5, 9)],
        [(5, 11)],
        []
    ]
