// ===================================
// MAP INITIALIZATION
// ===================================

let map;
let markers = [];
let clusterCircles = [];
let heatmapLayer = null;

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
 * Initialize the map
 */
function initializeMap() {
    // Center of India
    const indiaCenter = [20.5937, 78.9629];
    const zoomLevel = 5;

    // Create map
    map = L.map('map').setView(indiaCenter, zoomLevel);

    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        zoom: zoomLevel
    }).addTo(map);

    // Add map controls
    L.control.zoom({ position: 'topleft' }).addTo(map);

    // Initialize markers and clusters
    addPollutionMarkers();
    addClusterCircles();

    // Setup filter listeners
    setupFilters();
}

/**
 * Setup modal event handlers
 */
function setupModalHandlers() {
    // Details modal close
    const detailsModal = document.getElementById('detailsModal');
    const detailsCloseBtn = detailsModal.querySelector('.close');
    detailsCloseBtn.onclick = function() {
        detailsModal.classList.remove('active');
    };

    // Sources modal close
    const sourcesModal = document.getElementById('sourcesModal');
    const sourcesCloseBtn = sourcesModal.querySelector('.close');
    sourcesCloseBtn.onclick = function() {
        closeSourcesModal();
    };

    // Close modals when clicking outside
    window.onclick = function(event) {
        if (event.target === detailsModal) {
            detailsModal.classList.remove('active');
        }
        if (event.target === sourcesModal) {
            closeSourcesModal();
        }
    };
}

/**
 * Add pollution data markers to the map
 */
function addPollutionMarkers() {
    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    const cities = getAllCities();

    cities.forEach(city => {
        const color = getColorForPM25(city.pm25);
        
        // Create custom icon
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `
                <div style="
                    background: ${color};
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                    font-size: 12px;
                    border: 3px solid white;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.3);
                    cursor: pointer;
                ">
                    ${Math.round(city.pm25)}
                </div>
            `,
            iconSize: [30, 30],
            className: 'pollution-marker'
        });

        // Create marker
        const marker = L.marker([city.lat, city.lon], { icon: icon })
            .bindPopup(`
                <div class="marker-popup">
                    <strong>${city.city}</strong><br>
                    State: ${city.state || 'N/A'}<br>
                    PM2.5: ${city.pm25} µg/m³<br>
                    Exposure: ${city.exposure ? city.exposure.toFixed(2) : 'N/A'}<br>
                    <button onclick="showCityDetails('${city.city}')" class="btn btn-secondary">View Details</button>
                </div>
            `)
            .on('click', function() {
                showCityDetails(city.city);
            });

        markers.push(marker);
        map.addLayer(marker);
    });
}

/**
 * Add cluster circles to the map
 */
function addClusterCircles() {
    // Clear existing circles
    clusterCircles.forEach(circle => map.removeLayer(circle));
    clusterCircles = [];

    const clusters = getClusters();

    clusters.forEach(cluster => {
        // Handle both old and new cluster data formats
        const lat = cluster.center ? cluster.center.lat : cluster.lat;
        const lon = cluster.center ? cluster.center.lon : cluster.lon;
        const radius = cluster.radius ? (cluster.radius * 111000) : 250000; // Default 250km if not specified

        // Determine color based on severity
        const color = getSeverityColor(cluster.severity);

        // Create circle
        const circle = L.circle([lat, lon], {
            color: color,
            fill: true,
            fillColor: color,
            fillOpacity: 0.15,
            weight: 2,
            radius: radius
        })
        .bindPopup(`
            <div class="cluster-popup" style="font-size: 13px;">
                <strong style="font-size: 14px;">${cluster.name}</strong><br>
                <small><strong>Severity:</strong> ${cluster.severity}</small><br>
                <small><strong>Cities:</strong> ${cluster.citiesCount || (cluster.cities ? cluster.cities.length : 0)}</small><br>
                <small style="display: block; margin-top: 8px; color: #666;">${cluster.cities ? cluster.cities.slice(0, 5).join(', ') + (cluster.cities.length > 5 ? ` +${cluster.cities.length - 5} more` : '') : 'N/A'}</small>
            </div>
        `)
        .on('click', function() {
            console.log('✓ Cluster clicked:', cluster.name);
        });

        clusterCircles.push(circle);
        const clusterCheck = document.getElementById('clusterCheckbox');
        if (clusterCheck && clusterCheck.checked) {
            map.addLayer(circle);
        }
    });
}

/**
 * Show city details in modal
 */
function showCityDetails(cityName) {
    const city = getCityByName(cityName);
    if (!city) return;

    const modal = document.getElementById('detailsModal');
    const modalCity = document.getElementById('modalCity');
    const modalBody = document.getElementById('modalBody');

    modalCity.textContent = `${city.city}${city.state ? ', ' + city.state : ''}`;

    const aqiCategory = getAQICategory(city.pm25);
    const color = getColorForPM25(city.pm25);

    modalBody.innerHTML = `
        <div style="margin: 15px 0;">
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: ${color};
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 24px;
                    font-weight: bold;
                    margin-right: 15px;
                ">
                    ${Math.round(city.pm25)}
                </div>
                <div>
                    <div style="font-size: 16px; font-weight: 600;">${aqiCategory}</div>
                    <div style="font-size: 12px; color: #666;">Air Quality Index</div>
                </div>
            </div>

            <div class="modal-row">
                <span class="modal-row-label">PM2.5 Level:</span>
                <span class="modal-row-value">${city.pm25} µg/m³</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Exposure:</span>
                <span class="modal-row-value">${city.exposure.toFixed(2)}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Latitude:</span>
                <span class="modal-row-value">${city.lat.toFixed(4)}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">Longitude:</span>
                <span class="modal-row-value">${city.lon.toFixed(4)}</span>
            </div>
            <div class="modal-row">
                <span class="modal-row-label">State:</span>
                <span class="modal-row-value">${city.state || 'N/A'}</span>
            </div>

            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #666;">
                <strong>Health Advisory:</strong><br>
                ${getHealthAdvisory(city.pm25)}
            </div>

        </div>
    `;

    modal.classList.add('active');
}

/**
 * Show pollution sources chart for a city
 */
function showPollutionSources(cityName) {
    const city = getCityByName(cityName);
    if (!city) {
        alert('City data not found');
        return;
    }

    if (!city.pollution_sources) {
        alert('Pollution source data not available for this city');
        return;
    }

    const modal = document.getElementById('sourcesModal');
    const modalCity = document.getElementById('sourcesModalCity');

    modalCity.textContent = `Pollution Sources - ${city.city}${city.state ? ', ' + city.state : ''}`;

    // Close the details modal first
    document.getElementById('detailsModal').classList.remove('active');

    // Show sources modal
    modal.classList.add('active');

    // Create chart after modal is shown
    setTimeout(() => {
        createPollutionSourcesChart(city.pollution_sources);
    }, 100);
}

/**
 * Close pollution sources modal
 */
function closeSourcesModal() {
    const modal = document.getElementById('sourcesModal');
    if (modal) {
        modal.classList.remove('active');
        // Destroy chart when closing modal
        if (window.pollutionChart && typeof window.pollutionChart.destroy === 'function') {
            window.pollutionChart.destroy();
            window.pollutionChart = null;
        }
    }
}

/**
 * Create pollution sources chart
 */
function createPollutionSourcesChart(sources) {
    const canvas = document.getElementById('sourcesChart');
    if (!canvas) {
        console.error('Chart canvas not found');
        return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Could not get canvas context');
        return;
    }

    // Prepare data
    const labels = [];
    const data = [];
    const colors = [];

    // Define colors for each source
    const sourceColors = {
        'industry': '#ef4444',      // Red
        'vehicles': '#3b82f6',      // Blue
        'construction': '#8b5cf6',  // Purple
        'residential': '#06b6d4',   // Cyan
        'agricultural': '#10b981',  // Green
        'waste_burning': '#f97316', // Orange
        'power_plants': '#eab308'   // Yellow
    };

    // Format labels and collect data
    Object.keys(sources).forEach(key => {
        const value = sources[key];
        if (value && value > 0) {
            labels.push(formatSourceLabel(key));
            data.push(value);
            colors.push(sourceColors[key] || '#6b7280');
        }
    });

    // If no valid data, show error
    if (data.length === 0) {
        console.error('No valid pollution source data');
        return;
    }

    // Destroy existing chart if it exists
    if (window.pollutionChart && typeof window.pollutionChart.destroy === 'function') {
        window.pollutionChart.destroy();
    }

    try {
        // Create new chart
        window.pollutionChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderColor: colors.map(color => color + '80'),
                    borderWidth: 2,
                    hoverBorderWidth: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false // Hide default legend, we'll create custom one
                    },
                    tooltip: {
                        backgroundColor: 'rgba(31, 41, 55, 0.95)',
                        titleColor: '#f3f4f6',
                        bodyColor: '#d1d5db',
                        borderColor: 'rgba(139, 92, 246, 0.3)',
                        borderWidth: 1,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed.toFixed(1);
                                return label + ': ' + value + '%';
                            },
                            title: function(context) {
                                return 'Pollution Source Breakdown';
                            }
                        }
                    }
                }
            }
        });

        // Populate data table and custom legend
        populateSourcesTable(labels, data, colors);
        createCustomLegend(labels, colors);

    } catch (error) {
        console.error('Error creating chart:', error);
    }
}

/**
 * Populate the sources data table
 */
function populateSourcesTable(labels, data, colors) {
    const tableBody = document.getElementById('sourcesTableBody');
    if (!tableBody) return;

    // Clear existing rows
    tableBody.innerHTML = '';

    // Sort by percentage (highest first)
    const sortedData = labels.map((label, index) => ({
        label: label,
        value: data[index],
        color: colors[index]
    })).sort((a, b) => b.value - a.value);

    // Create table rows
    sortedData.forEach(item => {
        const row = document.createElement('tr');
        row.style.borderBottom = '1px solid rgba(139, 92, 246, 0.1)';

        const labelCell = document.createElement('td');
        labelCell.style.padding = '6px 8px';
        labelCell.innerHTML = `<span style="color: ${item.color}; margin-right: 8px;">●</span>${item.label}`;

        const valueCell = document.createElement('td');
        valueCell.style.padding = '6px 8px';
        valueCell.style.textAlign = 'right';
        valueCell.style.fontWeight = '600';
        valueCell.textContent = item.value.toFixed(1) + '%';

        row.appendChild(labelCell);
        row.appendChild(valueCell);
        tableBody.appendChild(row);
    });
}

/**
 * Create custom legend with color indicators
 */
function createCustomLegend(labels, colors) {
    const legendContainer = document.getElementById('sourcesLegend');
    if (!legendContainer) return;

    // Clear existing legend
    legendContainer.innerHTML = '';

    // Create legend items
    const legendItems = labels.map((label, index) => ({
        label: label,
        color: colors[index]
    }));

    // Create flex container for legend items
    const legendFlex = document.createElement('div');
    legendFlex.style.display = 'flex';
    legendFlex.style.flexWrap = 'wrap';
    legendFlex.style.justifyContent = 'center';
    legendFlex.style.gap = '12px';
    legendFlex.style.marginBottom = '8px';

    legendItems.forEach(item => {
        const legendItem = document.createElement('div');
        legendItem.style.display = 'flex';
        legendItem.style.alignItems = 'center';
        legendItem.style.gap = '8px';

        const colorBox = document.createElement('div');
        colorBox.style.width = '16px';
        colorBox.style.height = '16px';
        colorBox.style.backgroundColor = item.color;
        colorBox.style.borderRadius = '3px';
        colorBox.style.border = '2px solid rgba(255, 255, 255, 0.3)';

        const labelText = document.createElement('span');
        labelText.style.fontSize = '16px';
        labelText.style.color = '#e2e8f0';
        labelText.textContent = item.label;

        legendItem.appendChild(colorBox);
        legendItem.appendChild(labelText);
        legendFlex.appendChild(legendItem);
    });

    legendContainer.appendChild(legendFlex);

    // Add description
    const description = document.createElement('div');
    description.style.fontSize = '14px';
    description.style.color = '#cbd5e1';
    description.style.fontWeight = '500';
    description.textContent = 'Percentage contribution to PM2.5 pollution levels';
    legendContainer.appendChild(description);
}

/**
 * Format source label for display
 */
function formatSourceLabel(key) {
    const labels = {
        'industry': '🏭 Industry',
        'vehicles': '🚗 Vehicles',
        'construction': '🏗️ Construction',
        'residential': '🏠 Residential',
        'agricultural': '🌾 Agricultural',
        'waste_burning': '🔥 Waste Burning',
        'power_plants': '⚡ Power Plants'
    };
    return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * Get health advisory based on PM2.5 level
 */
function getHealthAdvisory(pm25) {
    if (pm25 <= 50) {
        return 'Air quality is satisfactory. You can exercise outdoors freely.';
    } else if (pm25 <= 100) {
        return 'Acceptable air quality. Sensitive groups should limit prolonged outdoor activities.';
    } else if (pm25 <= 150) {
        return 'Air quality is poor. General public should avoid prolonged outdoor activities.';
    } else {
        return 'Very poor air quality. Everyone should avoid outdoor activities and wear protective masks.';
    }
}

/**
 * Setup filter event listeners
 */
function setupFilters() {
    const pollutionCheckbox = document.getElementById('pollutionCheckbox');
    const clusterCheckbox = document.getElementById('clusterCheckbox');
    const heatmapCheckbox = document.getElementById('heatmapCheckbox');

    pollutionCheckbox.addEventListener('change', (e) => {
        markers.forEach(marker => {
            if (e.target.checked) {
                map.addLayer(marker);
            } else {
                map.removeLayer(marker);
            }
        });
    });

    clusterCheckbox.addEventListener('change', (e) => {
        clusterCircles.forEach(circle => {
            if (e.target.checked) {
                map.addLayer(circle);
            } else {
                map.removeLayer(circle);
            }
        });
    });

    heatmapCheckbox.addEventListener('change', (e) => {
        if (e.target.checked) {
            createHeatmap();
        } else {
            removeHeatmap();
        }
    });
}
function getColorForPM25(pm25) {
    if (pm25 <= 50) return '#10b981';
    if (pm25 <= 100) return '#f59e0b';
    if (pm25 <= 150) return '#ef4444';
    return '#7f1d1d';
}
/**
 * Create heatmap layer
 */
function createHeatmap() {
    if (heatmapLayer) return;

    if (typeof L.heatLayer !== 'function') {
        console.error('Leaflet.heat is not loaded; cannot render heatmap.');
        showErrorBanner('Heatmap could not load. Please refresh the page and try again.');
        document.getElementById('heatmapCheckbox').checked = false;
        return;
    }

    // Create points for heatmap: [lat, lon, intensity 0-1]
    const citiesData = typeof getAllCities === 'function' ? getAllCities() : [];
    const points = citiesData.map(city => [
        city.lat,
        city.lon,
        Math.min(city.pm25 / 200, 1) // Normalize to 0-1 range, capped at 1
    ]);

    heatmapLayer = L.heatLayer(points, {
        radius: 28,
        blur: 22,
        maxZoom: 10,
        gradient: {
            0.2: '#10b981', // Good
            0.4: '#f59e0b', // Moderate
            0.6: '#ef4444', // Poor
            0.8: '#991b1b'  // Very poor
        }
    }).addTo(map);
}

/**
 * Remove heatmap layer
 */
function removeHeatmap() {
    if (heatmapLayer) {
        map.removeLayer(heatmapLayer);
        heatmapLayer = null;
    }
}

/**
 * Focus on a specific city
 */
function focusCity(city) {
    if (map) {
        map.setView([city.lat, city.lon], 10);
        
        // Find and open the marker's popup
        markers.forEach(marker => {
            const markerLat = marker.getLatLng().lat;
            const markerLng = marker.getLatLng().lng;
            if (Math.abs(markerLat - city.lat) < 0.0001 && Math.abs(markerLng - city.lon) < 0.0001) {
                marker.openPopup();
            }
        });
    }
}

/**
 * Reset map to initial view
 */
function resetMapView() {
    const indiaCenter = [20.5937, 78.9629];
    map.setView(indiaCenter, 5);
}

/**
 * Handle modal close
 */
function setupModalHandlers() {
    const modal = document.getElementById('detailsModal');
    const closeBtn = document.querySelector('.close');

    closeBtn.onclick = () => {
        modal.classList.remove('active');
    };

    window.onclick = (event) => {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    };
}

/**
 * Initialize map on page load
 */
document.addEventListener('DOMContentLoaded', () => {
    // initializeMap() is called in index.html after data is loaded to ensure markers get the data
    setupModalHandlers();
});
