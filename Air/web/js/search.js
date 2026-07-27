// ===================================
// SEARCH FUNCTIONALITY
// ===================================

let currentSuggestions = [];
let suggestionIndex = -1;

/**
 * Initialize search functionality
 */
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const suggestionsDropdown = document.getElementById('suggestions');
    const resetBtn = document.getElementById('resetBtn');

    // Search input events
    searchInput.addEventListener('input', handleSearchInput);
    searchInput.addEventListener('keydown', handleSearchKeydown);
    
    // Click outside to close suggestions
    document.addEventListener('click', (e) => {
        if (e.target !== searchInput && e.target !== suggestionsDropdown) {
            suggestionsDropdown.classList.remove('active');
        }
    });

    // Reset button
    resetBtn.addEventListener('click', resetSearch);
}

/**
 * Handle search input
 */
function handleSearchInput(e) {
    const query = e.target.value.trim();
    const suggestionsDropdown = document.getElementById('suggestions');

    if (query.length === 0) {
        suggestionsDropdown.classList.remove('active');
        currentSuggestions = [];
        return;
    }

    // Search for matching cities
    const results = searchCities(query);
    
    if (results.length === 0) {
        suggestionsDropdown.classList.remove('active');
        currentSuggestions = [];
        return;
    }

    // Display suggestions
    displaySuggestions(results);
    suggestionsDropdown.classList.add('active');
}

/**
 * Handle keyboard navigation in search
 */
function handleSearchKeydown(e) {
    const suggestionsDropdown = document.getElementById('suggestions');
    const items = suggestionsDropdown.querySelectorAll('.suggestion-item');

    switch(e.key) {
        case 'ArrowDown':
            e.preventDefault();
            suggestionIndex = Math.min(suggestionIndex + 1, items.length - 1);
            updateSuggestionHighlight(items);
            break;
        case 'ArrowUp':
            e.preventDefault();
            suggestionIndex = Math.max(suggestionIndex - 1, -1);
            updateSuggestionHighlight(items);
            break;
        case 'Enter':
            e.preventDefault();
            if (suggestionIndex >= 0 && items[suggestionIndex]) {
                items[suggestionIndex].click();
            }
            break;
        case 'Escape':
            suggestionsDropdown.classList.remove('active');
            suggestionIndex = -1;
            break;
    }
}

/**
 * Display search suggestions
 */
function displaySuggestions(results) {
    const suggestionsDropdown = document.getElementById('suggestions');
    suggestionsDropdown.innerHTML = '';
    currentSuggestions = results;
    suggestionIndex = -1;

    results.forEach(city => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.innerHTML = `
            <strong>${city.city}</strong>, ${city.state}
            <div style="font-size: 11px; color: #999;">PM2.5: ${city.pm25} µg/m³</div>
        `;

        item.addEventListener('click', () => {
            selectCity(city);
        });

        item.addEventListener('mouseenter', () => {
            // Clear previous highlight
            document.querySelectorAll('.suggestion-item').forEach(el => {
                el.classList.remove('highlighted');
            });
            item.classList.add('highlighted');
        });

        suggestionsDropdown.appendChild(item);
    });
}

/**
 * Update suggestion highlight
 */
function updateSuggestionHighlight(items) {
    items.forEach((item, index) => {
        if (index === suggestionIndex) {
            item.classList.add('highlighted');
        } else {
            item.classList.remove('highlighted');
        }
    });
}

/**
 * Select a city from suggestions
 */
function selectCity(city) {
    const searchInput = document.getElementById('searchInput');
    const suggestionsDropdown = document.getElementById('suggestions');

    searchInput.value = city.city;
    suggestionsDropdown.classList.remove('active');

    // Focus on the city on the map
    focusCity(city);

    // Show city details
    showCityDetails(city.city);
}

/**
 * Reset search
 */
function resetSearch() {
    const searchInput = document.getElementById('searchInput');
    const suggestionsDropdown = document.getElementById('suggestions');

    searchInput.value = '';
    suggestionsDropdown.classList.remove('active');
    suggestionsDropdown.innerHTML = '';
    currentSuggestions = [];
    suggestionIndex = -1;

    resetMapView();
}

/**
 * Advanced search by multiple criteria
 */
function advancedSearch(criteria) {
    let results = getAllCities();

    // Filter by city name
    if (criteria.city) {
        results = results.filter(c => 
            c.city.toLowerCase().includes(criteria.city.toLowerCase())
        );
    }

    // Filter by state
    if (criteria.state) {
        results = results.filter(c => 
            c.state.toLowerCase().includes(criteria.state.toLowerCase())
        );
    }

    // Filter by PM2.5 range
    if (criteria.minPM25 !== undefined) {
        results = results.filter(c => c.pm25 >= criteria.minPM25);
    }
    if (criteria.maxPM25 !== undefined) {
        results = results.filter(c => c.pm25 <= criteria.maxPM25);
    }

    // Filter by cluster
    if (criteria.clusterId !== undefined) {
        const citiesInCluster = getCitiesInCluster(criteria.clusterId);
        const cityNames = citiesInCluster.map(c => c.city);
        results = results.filter(c => cityNames.includes(c.city));
    }

    return results;
}

/**
 * Get search suggestions for autocomplete
 */
function getSearchSuggestions(query) {
    const lowerQuery = query.toLowerCase();
    const cities = getAllCities();
    
    const suggestions = new Set();

    // Add matching cities
    cities.forEach(city => {
        if (city.city.toLowerCase().includes(lowerQuery)) {
            suggestions.add(city.city);
        }
    });

    // Add matching states
    cities.forEach(city => {
        if (city.state.toLowerCase().includes(lowerQuery)) {
            suggestions.add(city.state);
        }
    });

    return Array.from(suggestions).slice(0, 10);
}

/**
 * Export search results
 */
function exportSearchResults(results) {
    let csv = 'City,State,PM2.5,Exposure,Latitude,Longitude\n';
    
    results.forEach(city => {
        csv += `${city.city},${city.state},${city.pm25},${city.exposure.toFixed(2)},${city.lat},${city.lon}\n`;
    });

    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'search_results.csv';
    a.click();
}

/**
 * Get nearby cities
 */
function getNearby(cityName, radiusInKm = 200) {
    const city = getCityByName(cityName);
    if (!city) return [];

    const radiusInDegrees = radiusInKm / 111; // Rough conversion

    return getAllCities().filter(otherCity => {
        if (otherCity.city === city.city) return false;
        
        const distance = calculateDistance(
            city.lat, city.lon,
            otherCity.lat, otherCity.lon
        );

        return distance <= radiusInDegrees;
    });
}

/**
 * Find most polluted cities
 */
function getMostPollutedCities(limit = 5) {
    return getAllCities()
        .sort((a, b) => b.pm25 - a.pm25)
        .slice(0, limit);
}

/**
 * Find least polluted cities
 */
function getLeastPollutedCities(limit = 5) {
    return getAllCities()
        .sort((a, b) => a.pm25 - b.pm25)
        .slice(0, limit);
}

/**
 * Search cities by pollution level
 */
function searchByPollutionLevel(level) {
    const cities = getAllCities();
    
    if (level === 'good') {
        return cities.filter(c => c.pm25 <= 50);
    } else if (level === 'moderate') {
        return cities.filter(c => c.pm25 > 50 && c.pm25 <= 100);
    } else if (level === 'poor') {
        return cities.filter(c => c.pm25 > 100 && c.pm25 <= 150);
    } else if (level === 'very_poor') {
        return cities.filter(c => c.pm25 > 150);
    }
    
    return [];
}

/**
 * Initialize search on page load
 */
document.addEventListener('DOMContentLoaded', () => {
    // initializeSearch(); // Called in index.html instead to prevent double registration
});
