// ===================================
// ANALYTICS DASHBOARD - ENHANCED
// ===================================

let highestChartInst = null;
let lowestChartInst = null;
let pieChartInst = null;
let severityChartInst = null;

// Premium color palette matching design system
const AQI_COLORS = {
    GOOD: '#10b981',      // 0-50 - Emerald Green
    MODERATE: '#f59e0b',  // 51-100 - Amber
    POOR: '#ef4444',      // 101-150 - Red
    VERY_POOR: '#7f1d1d'  // 151+ - Dark Red
};

// Chart styling constants
const CHART_DEFAULTS = {
    titleColor: '#e2e8f0',
    labelColor: '#cbd5e0',
    gridColor: 'rgba(139, 92, 246, 0.1)',
    tooltipBg: 'rgba(0, 0, 0, 0.9)',
    accentColor: '#8b5cf6'
};

/**
 * Initialize charts once data evaluates fully
 */async function buildAnalytics() {
    try {
        const res = await fetch("https://urben-pollution-micro-systems.onrender.com/data");

        if (!res.ok) {
            throw new Error("API failed");
        }

        const cities = await res.json();

        console.log("Dashboard Data:", cities);

        if (!cities || cities.length === 0) {
            throw new Error("No data received");
        }

        const sortedCities = [...cities].sort((a, b) => b.pm25 - a.pm25);

        renderHighestPollutionChart(sortedCities);
        renderLowestPollutionChart(sortedCities);
        renderContributorsPieChart(sortedCities);
        renderSeverityDistributionChart(sortedCities);

        console.log("✓ Dashboard working");

    } catch (error) {
        console.error("Analytics error:", error);
        showErrorMessage("Failed to load live data from server.");
    }
}
/**
 * Renders Top 15 Highest PM2.5 Cities using Bar Chart
 */
function renderHighestPollutionChart(sortedCities) {
    const topCities = sortedCities.slice(0, 15);

    const labels = topCities.map(c => c.city);
    const dataValues = topCities.map(c => c.pm25);
    const bgColors = dataValues.map(v => getChartColor(v));

    const ctx = document.getElementById('highestPollutionChart');
    if (!ctx) {
        console.error('Chart container not found: highestPollutionChart');
        return;
    }

    if (highestChartInst) {
        highestChartInst.destroy();
    }
    
    highestChartInst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'PM2.5 Level (µg/m³)',
                data: dataValues,
                backgroundColor: bgColors,
                borderColor: bgColors,
                borderWidth: 1,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: CHART_DEFAULTS.tooltipBg,
                    titleColor: CHART_DEFAULTS.accentColor,
                    bodyColor: CHART_DEFAULTS.titleColor,
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        afterLabel: function(context) {
                            const city = topCities[context.dataIndex];
                            return `Exposure: ${city.exposure.toFixed(1)}\nCategory: ${getChartCategory(city.pm25)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: CHART_DEFAULTS.gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 11 }
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

/**
 * Renders Top 15 Lowest PM2.5 Cities using Bar Chart
 */
function renderLowestPollutionChart(sortedCities) {
    // Reverse logic -> extract bottom 15 and reverse to lowest first visually
    const lowestCities = sortedCities.slice(-15).reverse();

    const labels = lowestCities.map(c => c.city);
    const dataValues = lowestCities.map(c => c.pm25);
    const bgColors = dataValues.map(v => getChartColor(v));

    const ctx = document.getElementById('lowestPollutionChart');
    if (!ctx) {
        console.error('Chart container not found: lowestPollutionChart');
        return;
    }

    if (lowestChartInst) {
        lowestChartInst.destroy();
    }
    
    lowestChartInst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'PM2.5 Level (µg/m³)',
                data: dataValues,
                backgroundColor: bgColors,
                borderColor: bgColors,
                borderWidth: 1,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: CHART_DEFAULTS.tooltipBg,
                    titleColor: '#10b981',
                    bodyColor: CHART_DEFAULTS.titleColor,
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        afterLabel: function(context) {
                            const city = lowestCities[context.dataIndex];
                            return `Exposure: ${city.exposure.toFixed(1)}\nCategory: ${getChartCategory(city.pm25)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: CHART_DEFAULTS.gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 11 }
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

/**
 * Renders Pie Chart splitting all cities by their generalized AQI Level
 */
function renderContributorsPieChart(sortedCities) {
    let good = 0;
    let moderate = 0;
    let poor = 0;
    let very_poor = 0;

    // Distribute into buckets
    sortedCities.forEach(city => {
        const pm = city.pm25;
        if (pm <= 50) good++;
        else if (pm <= 100) moderate++;
        else if (pm <= 150) poor++;
        else very_poor++;
    });

    const ctx = document.getElementById('contributorsPieChart');
    if (!ctx) {
        console.error('Chart container not found: contributorsPieChart');
        return;
    }

    if (pieChartInst) {
        pieChartInst.destroy();
    }
    
    pieChartInst = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [
                `Good (0-50)`, 
                `Moderate (50-100)`, 
                `Poor (100-150)`, 
                `Very Poor (150+)`
            ],
            datasets: [{
                data: [good, moderate, poor, very_poor],
                backgroundColor: [
                    AQI_COLORS.GOOD,
                    AQI_COLORS.MODERATE,
                    AQI_COLORS.POOR,
                    AQI_COLORS.VERY_POOR
                ],
                borderColor: 'rgba(139, 92, 246, 0.2)',
                borderWidth: 2,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 12, weight: '600' },
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: CHART_DEFAULTS.tooltipBg,
                    titleColor: CHART_DEFAULTS.accentColor,
                    bodyColor: CHART_DEFAULTS.titleColor,
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const value = context.parsed;
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${value} cities (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Renders Severity Distribution Bar Chart
 */
function renderSeverityDistributionChart(sortedCities) {
    let good = 0;
    let moderate = 0;
    let poor = 0;
    let very_poor = 0;

    sortedCities.forEach(city => {
        const pm = city.pm25;
        if (pm <= 50) good++;
        else if (pm <= 100) moderate++;
        else if (pm <= 150) poor++;
        else very_poor++;
    });

    const ctx = document.getElementById('severityDistributionChart');
    if (!ctx) {
        console.warn('Severity distribution chart container not found');
        return;
    }

    if (severityChartInst) {
        severityChartInst.destroy();
    }

    severityChartInst = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Good (0-50)', 'Moderate (50-100)', 'Poor (100-150)', 'Very Poor (150+)'],
            datasets: [{
                label: 'Number of Cities',
                data: [good, moderate, poor, very_poor],
                backgroundColor: [
                    AQI_COLORS.GOOD,
                    AQI_COLORS.MODERATE,
                    AQI_COLORS.POOR,
                    AQI_COLORS.VERY_POOR
                ],
                borderColor: [
                    AQI_COLORS.GOOD,
                    AQI_COLORS.MODERATE,
                    AQI_COLORS.POOR,
                    AQI_COLORS.VERY_POOR
                ],
                borderWidth: 1,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: CHART_DEFAULTS.tooltipBg,
                    titleColor: CHART_DEFAULTS.accentColor,
                    bodyColor: CHART_DEFAULTS.titleColor,
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                    borderWidth: 1,
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 }
                }
            },
            scales: {
                y: {
                    grid: {
                        color: CHART_DEFAULTS.gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#94a3b8',
                        font: { size: 11 },
                        stepSize: 1
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: CHART_DEFAULTS.labelColor,
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

/**
 * Synchronous Color Parser matching design system
 */
function getChartColor(pm25) {
    if (pm25 <= 50) return AQI_COLORS.GOOD;
    if (pm25 <= 100) return AQI_COLORS.MODERATE;
    if (pm25 <= 150) return AQI_COLORS.POOR;
    return AQI_COLORS.VERY_POOR;
}

/**
 * Get AQI category text
 */
function getChartCategory(pm25) {
    if (pm25 <= 50) return 'Good';
    if (pm25 <= 100) return 'Moderate';
    if (pm25 <= 150) return 'Poor';
    return 'Very Poor';
}

/**
 * Show error message when data fails to load
 */
function showErrorMessage(message) {
    const chartsWrapper = document.querySelector('.charts-wrapper');
    if (chartsWrapper) {
        chartsWrapper.innerHTML = `
            <div style="
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 400px;
                flex-direction: column;
                gap: 24px;
                color: #cbd5e0;
                padding: 40px;
                text-align: center;
                background: linear-gradient(135deg, rgba(45, 55, 72, 0.4) 0%, rgba(31, 41, 55, 0.4) 100%);
                border: 1px solid rgba(139, 92, 246, 0.15);
                border-radius: 12px;
            ">
                <div style="font-size: 64px;">⚠️</div>
                <div>
                    <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 12px; color: #e2e8f0;">Data Loading Error</h2>
                    <p style="font-size: 14px; color: #94a3b8; max-width: 400px;">${message}</p>
                </div>
                <a href="index.html" class="btn btn-secondary" style="margin-top: 20px; text-decoration: none;">🔙 Back to Map</a>
            </div>
        `;
    }
}

// Dashboard Initialization
document.addEventListener('DOMContentLoaded', () => {
    buildAnalytics();
});
