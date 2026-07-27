// ===================================
// CLUSTER ANALYSIS
// ===================================

/**
 * Analyze which cities belong to which cluster
 */
function analyzeClusters() {
    const clusters = getClusters();
    const cities = getAllCities();

    clusters.forEach(cluster => {
        console.log(`\n=== Cluster: ${cluster.name} ===`);
        console.log(`Severity: ${cluster.severity}`);
        
        // Handle both old and new cluster data formats
        const centerLat = cluster.center ? cluster.center.lat : cluster.lat;
        const centerLon = cluster.center ? cluster.center.lon : cluster.lon;
        console.log(`Center: (${centerLat}, ${centerLon})`);
        
        // Find cities in this cluster from the cities list
        const citiesInCluster = cluster.cities ? cities.filter(c => cluster.cities.includes(c.city)) : [];

        if (citiesInCluster.length > 0) {
            console.log(`Cities in cluster: ${citiesInCluster.map(c => c.city).join(', ')}`);
            const avgPM25 = citiesInCluster.reduce((sum, c) => sum + c.pm25, 0) / citiesInCluster.length;
            const avgExposure = citiesInCluster.reduce((sum, c) => sum + c.exposure, 0) / citiesInCluster.length;
            console.log(`Average PM2.5: ${avgPM25.toFixed(2)}`);
            console.log(`Average Exposure: ${avgExposure.toFixed(2)}`);
        }
    });
}

/**
 * Calculate distance between two coordinates (in degrees, roughly)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    return Math.sqrt(
        Math.pow(lat1 - lat2, 2) + Math.pow(lon1 - lon2, 2)
    );
}

/**
 * Get cluster info for a city
 */
function getClusterForCity(cityName) {
    const city = getCityByName(cityName);
    if (!city) return null;

    const clusters = getClusters();
    
    for (let cluster of clusters) {
        if (cluster.cities.includes(city.city)) {
            return cluster;
        }
    }
    
    return null;
}

/**
 * Get all cities in a cluster
 */
function getCitiesInCluster(clusterNameOrId) {
    const clusters = getClusters();
    const cluster = clusters.find(c => c.clusterId === clusterNameOrId || c.name === clusterNameOrId);
    
    if (!cluster || !cluster.cities) return [];

    const cities = getAllCities();
    return cities.filter(city => cluster.cities.includes(city.city));
}

/**
 * Display clusters in the sidebar
 */
function displayClusters() {
    const clustersList = document.getElementById('clustersList');
    if (!clustersList) return;

    const clusters = getClusters();
    
    clustersList.innerHTML = clusters.map(cluster => `
        <div class="cluster-item" onclick="focusCluster('${cluster.name}')">
            <div class="cluster-header">
                <strong>${cluster.name}</strong>
                <span class="severity-badge severity-${cluster.severity.toLowerCase().replace('-', '')}">${cluster.severity}</span>
            </div>
            <div class="cluster-details">
                ${cluster.cities.length} cities
            </div>
        </div>
    `).join('');
}

/**
 * Focus map on a specific cluster
 */
function focusCluster(clusterName) {
    const cluster = getClusters().find(c => c.name === clusterName);
    if (!cluster || !map) return;

    // Handle both old and new data formats
    const lat = cluster.center ? cluster.center.lat : cluster.lat;
    const lon = cluster.center ? cluster.center.lon : cluster.lon;
    
    map.setView([lat, lon], 8);
}

/**
 * Get cluster statistics
 */
function getClusterStatistics(clusterNameOrId) {
    const clusters = getClusters();
    const cluster = clusters.find(c => c.clusterId === clusterNameOrId || c.name === clusterNameOrId);
    
    if (!cluster) return null;

    const cities = getAllCities();
    const citiesInCluster = cities.filter(city => cluster.cities && cluster.cities.includes(city.city));
    
    if (citiesInCluster.length === 0) return null;

    const pm25Values = citiesInCluster.map(c => c.pm25);
    const exposureValues = citiesInCluster.map(c => c.exposure);

    return {
        name: cluster.name,
        citiesCount: citiesInCluster.length,
        cities: citiesInCluster.map(c => c.city),
        avgPM25: (pm25Values.reduce((a, b) => a + b, 0) / pm25Values.length).toFixed(2),
        maxPM25: Math.max(...pm25Values).toFixed(2),
        minPM25: Math.min(...pm25Values).toFixed(2),
        avgExposure: (exposureValues.reduce((a, b) => a + b, 0) / exposureValues.length).toFixed(2),
        maxExposure: Math.max(...exposureValues).toFixed(2),
        severity: cluster.severity
    };
}

/**
 * Highlight a cluster on the map
 */
function highlightCluster(clusterId) {
    if (!map) return;

    const cluster = getClusters().find(c => c.clusterId === clusterId);
    if (!cluster) return;

    // Handle both old and new data formats
    const lat = cluster.center ? cluster.center.lat : cluster.lat;
    const lon = cluster.center ? cluster.center.lon : cluster.lon;
    
    // Zoom to cluster
    map.setView([lat, lon], 7);

    // Highlight cities in this cluster
    const citiesInCluster = getCitiesInCluster(clusterId);
    const cityNames = citiesInCluster.map(c => c.city);

    // Open details for first city in cluster
    if (cityNames.length > 0) {
        showClusterDetails(cluster);
    }
}

/**
 * Show detailed cluster information
 */
function showClusterDetails(cluster) {
    const modal = document.getElementById('detailsModal');
    if (!modal) return;
    
    const modalCity = document.getElementById('modalCity');
    const modalBody = document.getElementById('modalBody');

    modalCity.textContent = cluster.name;

    const stats = getClusterStatistics(cluster.name);
    if (!stats) {
        modalBody.innerHTML = '<p>Unable to load cluster statistics.</p>';
        return;
    }

    const severityColor = getSeverityColor(cluster.severity);

    modalBody.innerHTML = `
        <div style="margin: 15px 0;">
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: ${severityColor};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 14px;
                    font-weight: bold;
                    margin-right: 15px;
                ">
                    📍
                </div>
                <div>
                    <div style="font-size: 16px; font-weight: 600;">${cluster.name}</div>
                    <div style="font-size: 12px; color: #999;">Pollution Hotspot - ${cluster.severity}</div>
                </div>
            </div>

            <div class="modal-row">
                <span class="modal-row-label">Cities:</span>
                <span class="modal-row-value">${stats.citiesCount}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Cities List:</span>
                <span class="modal-row-value" style="white-space: normal; word-break: break-word;">${stats.cities.join(', ')}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Avg PM2.5:</span>
                <span class="modal-row-value">${stats.avgPM25} µg/m³</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Max PM2.5:</span>
                <span class="modal-row-value">${stats.maxPM25} µg/m³</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Min PM2.5:</span>
                <span class="modal-row-value">${stats.minPM25} µg/m³</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Avg Exposure:</span>
                <span class="modal-row-value">${stats.avgExposure}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Severity Level:</span>
                <span class="modal-row-value">${stats.severity}</span>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

/**
 * Get color for severity level
 */
function getSeverityColor(severity) {
    switch(severity.toUpperCase()) {
        case 'CRITICAL':
            return '#7f1d1d';      // Dark Red
        case 'VERY HIGH':
            return '#dc2626';      // Red
        case 'HIGH':
            return '#ef4444';      // Light Red
        case 'MEDIUM-HIGH':
            return '#f59e0b';      // Amber
        case 'MEDIUM':
            return '#eab308';      // Yellow
        case 'LOW':
            return '#10b981';      // Green
        default:
            return '#8b5cf6';      // Purple (accent)
    }
}

/**
 * Compare clusters
 */
function compareClusters() {
    const clusters = getClusters();
    console.log('\n=== CLUSTER COMPARISON ===\n');

    const comparisonData = clusters.map(cluster => {
        const stats = getClusterStatistics(cluster.clusterId);
        return {
            name: cluster.name,
            severity: cluster.severity,
            cities: stats.citiesCount,
            avgPM25: stats.avgPM25,
            industrialFactor: cluster.industrialFactor
        };
    });

    // Sort by PM2.5
    comparisonData.sort((a, b) => parseFloat(b.avgPM25) - parseFloat(a.avgPM25));

    comparisonData.forEach((data, index) => {
        console.log(`${index + 1}. ${data.name}`);
        console.log(`   Severity: ${data.severity}`);
        console.log(`   Cities: ${data.cities}`);
        console.log(`   Avg PM2.5: ${data.avgPM25}`);
        console.log(`   Industrial Factor: ${data.industrialFactor}`);
    });
}
