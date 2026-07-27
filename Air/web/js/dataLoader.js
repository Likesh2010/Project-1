// ===================================
// DATA LOADER (FINAL CLEAN VERSION)
// ===================================

let pollutionData = [];
let clusterData = [];

const LIVE_API_URL = "https://urben-pollution-micro-systems.onrender.com/data";
const LIVE_API_TIMEOUT_MS = 6000; // Render free tier can cold-start slowly; don't block the UI on it

/**
 * Fetch with a timeout so a slow/sleeping backend never blocks page load
 */
function fetchWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timeout));
}

/**
 * Load all data.
 * Primary source: local bundled dataset (data/results.json + data/clusters.json) —
 * fast and always available since it ships with the site.
 * The live Render API is attempted in the background as a best-effort refresh;
 * if it responds in time, we swap in fresher data, otherwise we silently keep
 * the local dataset instead of failing the whole page.
 */
async function loadAllData() {
    window.__usingFallbackData = false;

    try {
        // 1. Load local data first — this should basically never fail since it's bundled.
        const [localPollutionRes, clusterRes] = await Promise.all([
            fetch("data/results.json"),
            fetch("data/clusters.json")
        ]);

        if (!localPollutionRes.ok) {
            throw new Error("Local pollution dataset failed to load");
        }

        pollutionData = await localPollutionRes.json();

        try {
            clusterData = clusterRes.ok ? await clusterRes.json() : [];
        } catch (e) {
            console.warn("Clusters JSON failed to parse, using empty array");
            clusterData = [];
        }

        console.log("Pollution Data (local):", pollutionData);
        console.log("Cluster Data:", clusterData);

        // Update UI immediately with local data — don't make the user wait on the live API
        updateStatistics();
        populateClustersList();
        if (typeof loadMapData === "function") {
            loadMapData(pollutionData, clusterData);
        }

        // 2. Best-effort background refresh from the live API. If it responds in time
        //    with valid data, swap it in and re-render; otherwise keep local data as-is.
        refreshFromLiveApi();

        return true;

    } catch (error) {
        console.error("Error loading data:", error);
        return false;
    }
}

/**
 * Attempt to refresh pollutionData from the live API without blocking initial render.
 * Silently no-ops on failure since local data is already displayed.
 */
async function refreshFromLiveApi() {
    try {
        const liveRes = await fetchWithTimeout(LIVE_API_URL, LIVE_API_TIMEOUT_MS);
        if (!liveRes.ok) return;

        const liveData = await liveRes.json();
        if (!Array.isArray(liveData) || liveData.length === 0) return;

        pollutionData = liveData;
        console.log("Refreshed with live pollution data from API");

        updateStatistics();
        if (typeof loadMapData === "function") {
            loadMapData(pollutionData, clusterData);
        }
    } catch (liveError) {
        // Live backend unreachable or slow (e.g. cold start) — local dataset stays in use.
        console.warn("Live API unavailable, continuing with bundled dataset:", liveError.message);
        window.__usingFallbackData = true;
    }
}

/**
 * Initialize data
 */
async function initializeData() {
    const loaded = await loadAllData();
    if (loaded) {
        updateStatistics();
        populateClustersList();
    }
}

/**
 * Get all cities
 */
function getAllCities() {
    return pollutionData;
}

/**
 * Get city by name
 */
function getCityByName(name) {
    return pollutionData.find(city =>
        city.city.toLowerCase() === name.toLowerCase()
    );
}

/**
 * Search cities
 */
function searchCities(query) {
    const q = query.toLowerCase();
    return pollutionData.filter(city =>
        (city.city && city.city.toLowerCase().includes(q)) ||
        (city.state && city.state.toLowerCase().includes(q))
    );
}

/**
 * Get clusters
 */
function getClusters() {
    return clusterData;
}

/**
 * Statistics
 */
function getStatistics() {
    if (pollutionData.length === 0) {
        return {
            totalCities: 0,
            avgPM25: 0,
            highPollutionCount: 0,
            clusterCount: clusterData.length
        };
    }

    const pm = pollutionData.map(c => c.pm25);
    const avg = (pm.reduce((a, b) => a + b, 0) / pm.length).toFixed(2);
    const high = pollutionData.filter(c => c.pm25 > 100).length;

    return {
        totalCities: pollutionData.length,
        avgPM25: avg,
        highPollutionCount: high,
        clusterCount: clusterData.length
    };
}

/**
 * Update UI stats
 */
function updateStatistics() {
    const stats = getStatistics();

    document.getElementById("totalCities").textContent = stats.totalCities;
    document.getElementById("avgPM25").textContent = stats.avgPM25;
    document.getElementById("highPollution").textContent = stats.highPollutionCount;
    document.getElementById("clusterCount").textContent = stats.clusterCount;
}

/**
 * Populate cluster sidebar
 */
function populateClustersList() {
    const container = document.getElementById("clustersList");
    if (!container) return;

    container.innerHTML = "";

    clusterData.forEach(cluster => {
        const el = document.createElement("div");
        el.className = "cluster-item";
        el.onclick = () => focusCluster(cluster);

        const cities = cluster.cities.join(", ");
        const severity = cluster.severity.toLowerCase();

        el.innerHTML = `
            <div class="cluster-item-name">${cluster.name}</div>
            <span class="cluster-item-severity severity-${severity}">
                ${cluster.severity}
            </span>
            <div class="cluster-item-cities">
                <strong>Cities:</strong> ${cities}
            </div>
        `;

        container.appendChild(el);
    });
}

/**
 * Focus cluster on map
 */
function focusCluster(cluster) {
    if (typeof map !== "undefined") {
        const lat = cluster.center ? cluster.center.lat : cluster.lat;
        const lon = cluster.center ? cluster.center.lon : cluster.lon;
        map.setView([lat, lon], 7);
    }
}
