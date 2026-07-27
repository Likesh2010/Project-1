/**
 * Pollution Sources Analysis Page
 * Provides detailed analysis of pollution sources with connection visualization
 */

// Global variables
let allCitiesData = [];
let currentCityData = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializeSourcesAnalysis();
});

/**
 * Initialize charts once data evaluates fully
 */
async function initializeSourcesAnalysis() {
    try {
        if (typeof Chart !== 'undefined' && typeof ChartDataLabels !== 'undefined') {
            Chart.register(ChartDataLabels);
        }

        // Load all cities data
        allCitiesData = await loadAllData();

        // Populate city selector
        populateCitySelector();

        // Set up event listeners
        setupEventListeners();

    } catch (error) {
        console.error('Error initializing sources analysis:', error);
        showError('Failed to load pollution data. Please try again.');
    }
}

/**
 * Load all cities data
 */
async function loadAllData() {
    try {
        const response = await fetch('data/results.json');
        if (!response.ok) {
            throw new Error('Failed to load data');
        }
        return await response.json();
    } catch (error) {
        console.error('Error loading data:', error);
        throw error;
    }
}

/**
 * Populate city selector dropdown
 */
function populateCitySelector() {
    const selector = document.getElementById('citySelector');
    if (!selector) return;

    // Sort cities by name
    const sortedCities = allCitiesData.sort((a, b) => a.city.localeCompare(b.city));

    // Add top 10 cities to quick select dropdown
    const topCities = sortedCities.slice(0, 10);
    topCities.forEach(city => {
        const option = document.createElement('option');
        option.value = city.city;
        option.textContent = `${city.city}${city.state ? `, ${city.state}` : ''}`;
        selector.appendChild(option);
    });
}

/**
 * Set up event listeners
 */
function setupEventListeners() {
    const citySelector = document.getElementById('citySelector');
    const citySearch = document.getElementById('citySearch');

    if (citySelector) {
        citySelector.addEventListener('change', handleCitySelection);
    }

    if (citySearch) {
        citySearch.addEventListener('input', handleCitySearch);
        citySearch.addEventListener('focus', showSearchResults);
        citySearch.addEventListener('blur', hideSearchResults);
    }

    // Close search results when clicking outside
    document.addEventListener('click', function(e) {
        const searchContainer = document.querySelector('.panel');
        const searchResults = document.getElementById('searchResults');
        if (searchResults && !searchContainer.contains(e.target)) {
            hideSearchResults();
        }
    });
}

/**
 * Handle city search input
 */
function handleCitySearch(event) {
    const query = event.target.value.toLowerCase().trim();
    const resultsContainer = document.getElementById('searchResults');

    if (!resultsContainer) return;

    if (query.length < 2) {
        resultsContainer.style.display = 'none';
        return;
    }

    // Filter cities based on search query
    const filteredCities = allCitiesData.filter(city => {
        const cityName = city.city.toLowerCase();
        const stateName = city.state ? city.state.toLowerCase() : '';
        return cityName.includes(query) || stateName.includes(query);
    }).slice(0, 10); // Limit to 10 results

    if (filteredCities.length === 0) {
        resultsContainer.innerHTML = '<div style="padding: 12px; color: #94a3b8; text-align: center;">No cities found</div>';
        resultsContainer.style.display = 'block';
        return;
    }

    // Create result items
    resultsContainer.innerHTML = '';
    filteredCities.forEach(city => {
        const resultItem = document.createElement('div');
        resultItem.style.padding = '12px 16px';
        resultItem.style.cursor = 'pointer';
        resultItem.style.borderBottom = '1px solid rgba(139, 92, 246, 0.2)';
        resultItem.style.color = '#e2e8f0';
        resultItem.style.transition = 'background-color 0.2s';

        resultItem.innerHTML = `
            <div style="font-weight: 600;">${city.city}</div>
            ${city.state ? `<div style="font-size: 12px; color: #94a3b8;">${city.state}</div>` : ''}
        `;

        resultItem.addEventListener('mouseenter', function() {
            this.style.backgroundColor = 'rgba(139, 92, 246, 0.1)';
        });

        resultItem.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'transparent';
        });

        resultItem.addEventListener('click', function() {
            selectCity(city.city);
        });

        resultsContainer.appendChild(resultItem);
    });

    resultsContainer.style.display = 'block';
}

/**
 * Show search results
 */
function showSearchResults() {
    const searchInput = document.getElementById('citySearch');
    const resultsContainer = document.getElementById('searchResults');

    if (searchInput && resultsContainer && searchInput.value.trim().length >= 2) {
        resultsContainer.style.display = 'block';
    }
}

/**
 * Hide search results
 */
function hideSearchResults() {
    setTimeout(() => {
        const resultsContainer = document.getElementById('searchResults');
        if (resultsContainer) {
            resultsContainer.style.display = 'none';
        }
    }, 150); // Small delay to allow click events
}

/**
 * Handle city selection
 */
function handleCitySelection(event) {
    const selectedCity = event.target.value;
    if (!selectedCity) {
        hideAnalysisContent();
        return;
    }

    // Find city data
    currentCityData = allCitiesData.find(city => city.city === selectedCity);
    if (!currentCityData) {
        showError('City data not found');
        return;
    }

    // Show analysis content
    showAnalysisContent();

    // Generate analysis
    generateAnalysis();
}

/**
 * Select city from search results
 */
function selectCity(cityName) {
    const searchInput = document.getElementById('citySearch');
    const resultsContainer = document.getElementById('searchResults');

    if (searchInput) {
        searchInput.value = cityName;
    }

    if (resultsContainer) {
        resultsContainer.style.display = 'none';
    }

    // Trigger city selection
    handleCitySelection({ target: { value: cityName } });
}

/**
 * Show analysis content
 */
function showAnalysisContent() {
    const content = document.getElementById('analysisContent');
    if (content) {
        content.style.display = 'block';
    }
}

/**
 * Hide analysis content
 */
function hideAnalysisContent() {
    const content = document.getElementById('analysisContent');
    if (content) {
        content.style.display = 'none';
    }
}

/**
 * Generate complete analysis for selected city
 */
function generateAnalysis() {
    if (!currentCityData) return;

    // Update title
    updateCityTitle();

    // Create detailed chart
    createDetailedChart();

    // Generate detail list and statistics
    generateDetailedList(currentCityData.pollution_sources);

    // Generate enhanced analytics
    generateImpactChart();
    generateTopContributors(currentCityData.pollution_sources);
    generateHealthScore(currentCityData.pollution_sources);
    generateRecommendations(currentCityData.pollution_sources);
}

/**
 * Update city title
 */
function updateCityTitle() {
    const titleElement = document.getElementById('cityTitle');
    if (titleElement && currentCityData) {
        titleElement.textContent = `Pollution Sources: ${currentCityData.city}${currentCityData.state ? `, ${currentCityData.state}` : ''}`;
    }
}

/**
 * Create detailed pie chart
 */
function createDetailedChart() {
    const canvas = document.getElementById('detailedChart');
    if (!canvas || !currentCityData) return;

    const ctx = canvas.getContext('2d');

    // Prepare data
    const sources = currentCityData.pollution_sources;
    if (!sources) return;

    const labels = [];
    const data = [];
    const colors = [];

    // Define colors for each source
    const sourceColors = {
        'industry': '#ef4444',
        'vehicles': '#3b82f6',
        'construction': '#8b5cf6',
        'residential': '#06b6d4',
        'agricultural': '#10b981',
        'waste_burning': '#f97316',
        'power_plants': '#eab308'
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

    // Destroy existing chart
    if (window.detailedChart && typeof window.detailedChart.destroy === 'function') {
        window.detailedChart.destroy();
    }

    // Prepare doughnut center text plugin
    const centerTextPlugin = {
        id: 'centerText',
        beforeDraw: function(chart) {
            if (!currentCityData) return;
            const width = chart.width, height = chart.height, ctx = chart.ctx;
            ctx.restore();
            
            // Draw PM 2.5 Value dynamically scaling with limits
            let fontSize = 36;
            ctx.font = 'bold ' + fontSize + "px 'Inter', sans-serif";
            const text = Math.round(currentCityData.pm25) + " µg/m³";
            
            // Constrain text width to max 45% of total width (since hole is 70%)
            const maxWidth = width * 0.45;
            let textWidth = ctx.measureText(text).width;
            if (textWidth > maxWidth) {
                fontSize = Math.floor(fontSize * (maxWidth / textWidth));
                ctx.font = 'bold ' + fontSize + "px 'Inter', sans-serif";
                textWidth = ctx.measureText(text).width;
            }

            ctx.textBaseline = "middle";
            ctx.fillStyle = "#f8fafc";
            const textX = Math.round((width - textWidth) / 2);
            const textY = height / 2 - 5;
            ctx.fillText(text, textX, textY);
            
            // Draw Sublabel
            const subFontSize = Math.min(Math.round(height / 25), 16);
            ctx.font = "normal " + subFontSize + "px 'Inter', sans-serif";
            ctx.fillStyle = "#94a3b8";
            const label = "Total PM2.5";
            const labelX = Math.round((width - ctx.measureText(label).width) / 2);
            const labelY = height / 2 + 25;
            ctx.fillText(label, labelX, labelY);
            ctx.save();
        }
    };

    // Create new chart
    window.detailedChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: colors.map(color => color + '80'),
                borderWidth: 2,
                hoverBorderWidth: 4,
                hoverOffset: 8
            }]
        },
        options: {
            cutout: '70%',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: 20 },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        color: '#e2e8f0',
                        font: { size: 12, weight: '500' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(59, 130, 246, 0.4)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed.toFixed(1) + '%';
                        },
                        title: function() {
                            return 'Source Contribution';
                        }
                    }
                }
            }
        },
        plugins: [centerTextPlugin]
    });
}

/**
 * Generate detailed source breakdown list with progress bars
 */
function generateDetailedList(sources) {
    const listContainer = document.getElementById('breakdownList');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    const sourceDescriptions = {
        'industry': 'Manufacturing and industrial processes',
        'vehicles': 'Road transport and vehicle emissions',
        'construction': 'Building activities and dust',
        'residential': 'Household cooking and heating',
        'agricultural': 'Farming activities and crop burning',
        'waste_burning': 'Garbage and biomass burning',
        'power_plants': 'Electricity generation facilities'
    };

    const sourceColors = {
        'industry': '#ef4444',
        'vehicles': '#3b82f6',
        'construction': '#8b5cf6',
        'residential': '#06b6d4',
        'agricultural': '#10b981',
        'waste_burning': '#f97316',
        'power_plants': '#eab308'
    };

    // Sort sources by percentage
    const sortedSources = Object.keys(sources)
        .filter(key => sources[key] > 0)
        .sort((a, b) => sources[b] - sources[a]);

    sortedSources.forEach(key => {
        const value = sources[key];
        const color = sourceColors[key] || '#6b7280';
        
        const item = document.createElement('div');
        item.style.background = 'rgba(31, 41, 55, 0.4)';
        item.style.borderRadius = '8px';
        item.style.padding = '12px 16px';
        item.style.borderLeft = `4px solid ${color}`;
        
        item.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <div style="font-weight: 600; color: #e2e8f0; font-size: 14px;">${formatSourceLabel(key)}</div>
                <div style="font-weight: 700; color: ${color}; font-size: 14px;">${value.toFixed(1)}%</div>
            </div>
            <div style="width: 100%; height: 6px; background: rgba(15, 23, 42, 0.5); border-radius: 3px; overflow: hidden; margin-bottom: 8px;">
                <div style="width: ${value}%; height: 100%; background: ${color}; border-radius: 3px; transition: width 1s ease;"></div>
            </div>
            <div style="font-size: 12px; color: #94a3b8;">${sourceDescriptions[key] || 'Various pollution activities'}</div>
        `;
        
        listContainer.appendChild(item);
    });
}


/**
 * Generate detailed statistics
 */
function generateStatistics() {
    if (!currentCityData) return;

    const sources = currentCityData.pollution_sources;
    if (!sources) return;

    // Generate top contributors
    generateTopContributors(sources);

    // Generate source details
    generateSourceDetails(sources);

    // Generate impact analysis
    generateImpactAnalysis(sources);
}

/**
 * Generate top contributors section
 */
function generateTopContributors(sources) {
    const container = document.getElementById('topContributors');
    if (!container) return;

    // Sort by percentage
    const sortedSources = Object.keys(sources)
        .filter(key => sources[key] > 0)
        .sort((a, b) => sources[b] - sources[a])
        .slice(0, 3); // Top 3

    container.innerHTML = '';

    sortedSources.forEach((key, index) => {
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        div.style.alignItems = 'center';
        div.style.padding = '8px 12px';
        div.style.background = 'rgba(139, 92, 246, 0.1)';
        div.style.borderRadius = '4px';
        div.style.marginBottom = '8px';

        const medal = ['🥇', '🥈', '🥉'][index] || '🏅';

        div.innerHTML = `
            <span>${medal} ${formatSourceLabel(key)}</span>
            <span style="font-weight: 600; color: #fbbf24;">${sources[key].toFixed(1)}%</span>
        `;

        container.appendChild(div);
    });
}

/**
 * Generate source details section
 */
function generateSourceDetails(sources) {
    const container = document.getElementById('sourceDetails');
    if (!container) return;

    container.innerHTML = '';

    // Define source descriptions
    const descriptions = {
        'industry': 'Manufacturing and industrial processes',
        'vehicles': 'Road transport and vehicle emissions',
        'construction': 'Building activities and dust',
        'residential': 'Household cooking and heating',
        'agricultural': 'Farming activities and crop burning',
        'waste_burning': 'Garbage and biomass burning',
        'power_plants': 'Electricity generation facilities'
    };

    Object.keys(sources).forEach(key => {
        if (sources[key] > 0) {
            const div = document.createElement('div');
            div.style.padding = '8px 12px';
            div.style.background = 'rgba(31, 41, 55, 0.3)';
            div.style.borderRadius = '4px';
            div.style.marginBottom = '8px';

            div.innerHTML = `
                <div style="font-weight: 600; color: #e2e8f0; margin-bottom: 4px;">
                    ${formatSourceLabel(key)}
                </div>
                <div style="font-size: 12px; color: #cbd5e1;">
                    ${descriptions[key] || 'Various pollution activities'}
                </div>
                <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">
                    Contribution: ${sources[key].toFixed(1)}%
                </div>
            `;

            container.appendChild(div);
        }
    });
}

/**
 * Generate impact analysis section
 */
function generateImpactAnalysis(sources) {
    const container = document.getElementById('impactAnalysis');
    if (!container) return;

    // Calculate statistics
    const totalSources = Object.keys(sources).filter(key => sources[key] > 0).length;
    const maxSource = Object.keys(sources).reduce((a, b) => sources[a] > sources[b] ? a : b);
    const minSource = Object.keys(sources).filter(key => sources[key] > 0).reduce((a, b) => sources[a] < sources[b] ? a : b);

    const dominantCategory = sources[maxSource] > 30 ? 'High concentration' :
                           sources[maxSource] > 20 ? 'Moderate concentration' : 'Distributed sources';

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div style="padding: 12px; background: rgba(31, 41, 55, 0.3); border-radius: 6px;">
                <div style="font-weight: 600; color: #e2e8f0; margin-bottom: 8px;">📊 Summary</div>
                <div style="font-size: 12px; color: #cbd5e1; line-height: 1.4;">
                    <div>• ${totalSources} active pollution sources</div>
                    <div>• Dominant: ${formatSourceLabel(maxSource)} (${sources[maxSource].toFixed(1)}%)</div>
                    <div>• ${dominantCategory}</div>
                </div>
            </div>
            <div style="padding: 12px; background: rgba(31, 41, 55, 0.3); border-radius: 6px;">
                <div style="font-weight: 600; color: #e2e8f0; margin-bottom: 8px;">🎯 Key Insights</div>
                <div style="font-size: 12px; color: #cbd5e1; line-height: 1.4;">
                    <div>• Primary focus: ${formatSourceLabel(maxSource)}</div>
                    <div>• Secondary: ${formatSourceLabel(minSource)}</div>
                    <div>• Total PM2.5 contribution: 100%</div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Generate impact chart
 */
function generateImpactChart() {
    const canvas = document.getElementById('impactChart');
    if (!canvas || !currentCityData) return;

    const ctx = canvas.getContext('2d');
    const sources = currentCityData.pollution_sources;

    // Prepare data for horizontal bar chart
    const labels = [];
    const data = [];
    const colors = [];

    const sourceColors = {
        'industry': '#ef4444',
        'vehicles': '#f59e0b',
        'construction': '#8b5cf6',
        'residential': '#06b6d4',
        'agricultural': '#10b981',
        'waste_burning': '#7c2d12',
        'power_plants': '#dc2626'
    };

    Object.keys(sources).forEach(key => {
        const value = sources[key];
        if (value && value > 0) {
            labels.push(formatSourceLabel(key));
            data.push(value);
            colors.push(sourceColors[key] || '#6b7280');
        }
    });

    // Destroy existing chart
    if (window.impactChart && typeof window.impactChart.destroy === 'function') {
        window.impactChart.destroy();
    }

    // Create horizontal bar chart
    window.impactChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderColor: colors.map(color => color + '80'),
                borderWidth: 1,
                borderRadius: 4,
                borderSkipped: false
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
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
                            return context.label + ': ' + context.parsed.x.toFixed(1) + '%';
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(139, 92, 246, 0.1)'
                    },
                    ticks: {
                        color: '#cbd5e1',
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(139, 92, 246, 0.1)'
                    },
                    ticks: {
                        color: '#cbd5e1'
                    }
                }
            }
        }
    });
}

/**
 * Generate health score
 */
function generateHealthScore(sources) {
    const container = document.getElementById('healthScore');
    if (!container) return;

    // Calculate health score based on pollution distribution
    const maxSource = Object.keys(sources).reduce((a, b) => sources[a] > sources[b] ? a : b);
    const maxValue = sources[maxSource];
    const activeSources = Object.keys(sources).filter(key => sources[key] > 0).length;

    // Health score calculation (0-100, higher is better air quality)
    let healthScore = 100;
    healthScore -= maxValue * 0.8; // Dominant source impact
    healthScore -= (activeSources - 1) * 5; // Diversity penalty
    healthScore = Math.max(0, Math.min(100, healthScore));

    const scoreColor = healthScore > 70 ? '#10b981' : healthScore > 40 ? '#f59e0b' : '#ef4444';
    const scoreEmoji = healthScore > 70 ? '💚' : healthScore > 40 ? '💛' : '❤️';

    container.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 16px;">${scoreEmoji}</div>
        <div style="font-size: 36px; font-weight: bold; color: ${scoreColor}; margin-bottom: 8px;">${healthScore.toFixed(0)}</div>
        <div style="font-size: 14px; color: #cbd5e1; margin-bottom: 16px;">Air Quality Health Score</div>
        <div style="width: 100%; height: 8px; background: rgba(31, 41, 55, 0.5); border-radius: 4px; overflow: hidden;">
            <div style="width: ${healthScore}%; height: 100%; background: ${scoreColor}; border-radius: 4px; transition: width 1s ease-in-out;"></div>
        </div>
        <div style="font-size: 12px; color: #94a3b8; margin-top: 8px;">
            ${healthScore > 70 ? 'Good air quality' : healthScore > 40 ? 'Moderate air quality' : 'Poor air quality'}
        </div>
    `;
}

/**
 * Generate smart recommendations
 */
function generateRecommendations(sources) {
    const container = document.getElementById('recommendations');
    if (!container) return;

    const maxSource = Object.keys(sources).reduce((a, b) => sources[a] > sources[b] ? a : b);
    const maxValue = sources[maxSource];

    const recommendations = {
        'industry': [
            'Implement cleaner production technologies',
            'Install emission control systems',
            'Transition to renewable energy sources'
        ],
        'vehicles': [
            'Promote electric vehicle adoption',
            'Improve public transportation',
            'Implement vehicle emission standards'
        ],
        'construction': [
            'Use dust control measures',
            'Schedule work during low-traffic hours',
            'Implement green building practices'
        ],
        'residential': [
            'Promote clean cooking fuels',
            'Improve waste management',
            'Encourage energy-efficient appliances'
        ],
        'agricultural': [
            'Implement crop residue management',
            'Use precision farming techniques',
            'Promote sustainable agricultural practices'
        ],
        'waste_burning': [
            'Establish waste-to-energy plants',
            'Implement waste segregation programs',
            'Ban open burning practices'
        ],
        'power_plants': [
            'Transition to renewable energy',
            'Implement clean coal technology',
            'Improve energy efficiency'
        ]
    };

    const sourceRecs = recommendations[maxSource] || ['Implement pollution control measures'];

    container.innerHTML = '';

    sourceRecs.forEach((rec, index) => {
        const div = document.createElement('div');
        div.style.padding = '10px 12px';
        div.style.background = 'rgba(16, 185, 129, 0.1)';
        div.style.borderRadius = '6px';
        div.style.borderLeft = '3px solid #10b981';
        div.style.marginBottom = '8px';

        div.innerHTML = `
            <div style="font-size: 12px; color: #10b981; font-weight: 600; margin-bottom: 4px;">Priority ${index + 1}</div>
            <div style="font-size: 13px; color: #e2e8f0;">${rec}</div>
        `;

        container.appendChild(div);
    });
}

/**
 * Generate trend analysis
 */
function generateTrendAnalysis(sources) {
    const container = document.getElementById('trendAnalysis');
    if (!container) return;

    const activeSources = Object.keys(sources).filter(key => sources[key] > 0).length;
    const maxSource = Object.keys(sources).reduce((a, b) => sources[a] > sources[b] ? a : b);
    const maxValue = sources[maxSource];
    const avgValue = Object.values(sources).reduce((a, b) => a + b, 0) / activeSources;

    const concentration = maxValue > 40 ? 'Highly concentrated' :
                         maxValue > 25 ? 'Moderately concentrated' :
                         maxValue > 15 ? 'Balanced distribution' : 'Well distributed';

    const risk = maxValue > 35 ? 'High' : maxValue > 20 ? 'Medium' : 'Low';

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px;">
            <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #8b5cf6; margin-bottom: 4px;">${activeSources}</div>
                <div style="font-size: 12px; color: #cbd5e1;">Active Sources</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #f59e0b; margin-bottom: 4px;">${maxValue.toFixed(1)}%</div>
                <div style="font-size: 12px; color: #cbd5e1;">Peak Contribution</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: #06b6d4; margin-bottom: 4px;">${avgValue.toFixed(1)}%</div>
                <div style="font-size: 12px; color: #cbd5e1;">Average Share</div>
            </div>
            <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: bold; color: ${risk === 'High' ? '#ef4444' : risk === 'Medium' ? '#f59e0b' : '#10b981'}; margin-bottom: 4px;">${risk}</div>
                <div style="font-size: 12px; color: #cbd5e1;">Risk Level</div>
            </div>
        </div>
        <div style="background: rgba(31, 41, 55, 0.3); border-radius: 8px; padding: 16px;">
            <div style="font-weight: 600; color: #e2e8f0; margin-bottom: 12px;">📈 Analysis Insights</div>
            <div style="font-size: 13px; color: #cbd5e1; line-height: 1.5;">
                <div>• <strong>${concentration}</strong> pollution pattern observed</div>
                <div>• <strong>${formatSourceLabel(maxSource)}</strong> is the primary contributor (${maxValue.toFixed(1)}%)</div>
                <div>• <strong>${activeSources}</strong> different pollution sources identified</div>
                <div>• Overall risk assessment: <span style="color: ${risk === 'High' ? '#ef4444' : risk === 'Medium' ? '#f59e0b' : '#10b981'};">${risk}</span></div>
            </div>
        </div>
    `;
}

/**
 * Format source label for display
 */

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
 * Show error message
 */
function showError(message) {
    const content = document.getElementById('analysisContent');
    if (content) {
        content.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #ef4444;">
                <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
                <div style="font-size: 18px; margin-bottom: 10px;">Error Loading Data</div>
                <div style="color: #cbd5e1;">${message}</div>
            </div>
        `;
        content.style.display = 'block';
    }
}

/**
 * Generate Detailed Breakdown List
 */
function generateDetailedList(sources) {
    const container = document.getElementById('breakdownList');
    if (!container) return;
    
    container.innerHTML = '';
    
    const sortedSources = Object.keys(sources)
        .filter(key => sources[key] > 0)
        .sort((a, b) => sources[b] - sources[a]);
        
    const sourceColors = {
        'industry': '#ef4444',
        'vehicles': '#3b82f6',
        'construction': '#8b5cf6',
        'residential': '#06b6d4',
        'agricultural': '#10b981',
        'waste_burning': '#f97316',
        'power_plants': '#eab308'
    };
    
    sortedSources.forEach(key => {
        const val = sources[key];
        const color = sourceColors[key] || '#94a3b8';
        
        const card = document.createElement('div');
        card.style.background = 'rgba(15, 23, 42, 0.4)';
        card.style.border = '1px solid rgba(255, 255, 255, 0.05)';
        card.style.borderRadius = '8px';
        card.style.padding = '12px 16px';
        card.style.display = 'flex';
        card.style.flexDirection = 'column';
        card.style.gap = '8px';
        card.style.transition = 'transform 0.2s, box-shadow 0.2s';
        
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-2px)';
            card.style.boxShadow = `0 4px 12px ${color}33`; // glowing shadow
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'none';
            card.style.boxShadow = 'none';
        });
        
        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="font-weight: 600; color: #f8fafc; font-size: 14px; display: flex; align-items: center; gap: 8px;">
                    <div style="width: 12px; height: 12px; border-radius: 50%; background: ${color}; box-shadow: 0 0 8px ${color};"></div>
                    ${formatSourceLabel(key)}
                </div>
                <div style="font-weight: 700; color: ${color}; font-size: 15px;">
                    ${val.toFixed(1)}%
                </div>
            </div>
            <div style="width: 100%; height: 6px; background: rgba(255, 255, 255, 0.1); border-radius: 3px; overflow: hidden;">
                <div style="width: ${val}%; height: 100%; background: ${color}; border-radius: 3px; box-shadow: 0 0 10px ${color}80;"></div>
            </div>
        `;
        
        container.appendChild(card);
    });
}

/**
 * Generate Simulated Trend Analysis
 */
function generateTrendAnalysis(city) {
    const container = document.getElementById('trendAnalysis');
    if (!container) return;
    
    // Clear old Chart
    container.innerHTML = '<canvas id="trendChartCanvas" style="max-width: 100%; height: 250px;"></canvas>';
    const ctx = document.getElementById('trendChartCanvas').getContext('2d');
    
    // Generate simulated 7-day past trend based on current PM2.5
    const basePM = city.pm25;
    const data = [];
    const labels = [];
    
    // Simulate some volatility
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
        
        // Random variance between -15% and +15%
        const variance = (Math.random() * 0.3 - 0.15) * basePM; 
        data.push(Math.max(10, basePM + (i === 0 ? 0 : variance))); // Today is exact
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'PM2.5 (µg/m³)',
                data: data,
                borderColor: '#8b5cf6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 2,
                pointBackgroundColor: '#8b5cf6',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#8b5cf6',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)'
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}