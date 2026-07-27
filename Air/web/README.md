# India Air Pollution Monitoring System - Web Interface

A comprehensive web-based visualization tool for monitoring air pollution levels across India using PM2.5 data and industrial pollution clusters.

## Features

### 1. 🗺️ Interactive India Map
- **Leaflet-based map** showing the entire India region
- **Color-coded pollution markers** representing PM2.5 levels for each city
- **Zoom and pan** capabilities for detailed exploration
- **Real-time updates** of pollution data

### 2. 📊 Pollution Data Visualization
- **Color-coded markers** indicating air quality:
  - 🟢 **Green (0-50)**: Good
  - 🟠 **Orange (50-100)**: Moderate
  - 🔴 **Red (100-150)**: Poor
  - 🔴 **Dark Red (150+)**: Very Poor

### 3. 🏭 Industrial Cluster Analysis
- **Display pollution clusters** caused by industrial zones
- **Cluster severity levels**: HIGH, MEDIUM-HIGH, MEDIUM
- **Industrial factors** affecting pollution each cluster
- **City groupings** showing which cities are in each cluster
- **Circle overlays** on the map showing cluster boundaries

### 4. 🔍 Advanced Search Function
- **Real-time search** by city name or state
- **Autocomplete suggestions** as you type
- **Keyboard navigation** (arrow keys, Enter, Escape)
- **Click to focus** on any city on the map
- **City details popup** with PM2.5 levels and health advisories

### 5. 📈 Statistics Dashboard
- **Total cities monitored**
- **Average PM2.5 levels**
- **Number of high pollution cities**
- **Total clusters detected**

### 6. 🎛️ Interactive Filters
- Toggle pollution data markers on/off
- Toggle cluster boundaries on/off
- Enable/disable heatmap visualization
- Dynamic map updates based on filter selections

## Files Structure

```
web/
├── index.html              # Main application page (map + search + filters)
├── analytics.html          # Analytics dashboard
├── sources-details.html    # Per-city pollution source breakdown
├── css/
│   └── style.css          # Complete styling and responsive design
├── js/
│   ├── dataLoader.js      # Load and parse data (local + live API refresh)
│   ├── map.js             # Map initialization, markers, heatmap
│   ├── cluster.js         # Cluster analysis and visualization
│   ├── search.js          # Search and autocomplete functionality
│   ├── analytics.js       # Analytics dashboard charts
│   └── sources-analysis.js # Pollution source breakdown page
├── server.py               # Simple local dev server (python web/server.py)
└── data/
    ├── results.json       # Pollution data (255 Indian cities)
    └── clusters.json      # Regional industrial cluster definitions
```

## Data Format

### results.json
```json
[
  {
    "city": "Delhi",
    "lat": 28.7041,
    "lon": 77.1025,
    "exposure": 92.34,
    "pm25": 85.5,
    "state": "Delhi"
  },
  ...
]
```

### clusters.json
```json
[
  {
    "clusterId": 1,
    "name": "Northern Industrial Corridor",
    "cities": ["Delhi", "Lucknow", "Jaipur"],
    "center": {"lat": 27.5, "lon": 81.0},
    "radius": 3.5,
    "severity": "HIGH",
    "industrialFactor": 1.25,
    "description": "Dense industrial and vehicular pollution"
  },
  ...
]
```

## How to Use

### 1. Opening the Application
- Open `index.html` in any modern web browser
- The map will load with all pollution markers and clusters

### 2. Searching for Cities
- **Type** a city name or state in the search box
- **Select** from the dropdown suggestions
- Click the city to view details
- Use **Arrow keys** to navigate suggestions
- Press **Enter** to select, **Escape** to close

### 3. Viewing City Details
- Click on any marker on the map
- A popup shows PM2.5, exposure, and coordinates
- Click "View Details" for comprehensive information
- See health advisories based on pollution levels

### 4. Exploring Clusters
- Scroll down the sidebar to see all clusters
- Click a cluster to zoom to it on the map
- View cluster statistics and recommendations
- Understand industrial factors affecting pollution

### 5. Using Filters
Check/uncheck filters to:
- Show/hide pollution data markers
- Show/hide cluster boundaries
- Enable/disable heatmap visualization

### 6. Resetting View
- Click "Reset Map" button to return to full India view
- Clear search to deselect current city

## Features Detail

### Search Capabilities
```javascript
// Search by city
searchCities("Delhi")

// Advanced search
advancedSearch({
  city: "Delhi",
  state: "Delhi",
  minPM25: 50,
  maxPM25: 150
})

// Get nearby cities
getNearby("Delhi", 200) // 200 km radius

// Get most/least polluted
getMostPollutedCities(5)
getLeastPollutedCities(5)

// Search by pollution level
searchByPollutionLevel('poor')
```

### Cluster Analysis
```javascript
// Analyze all clusters
analyzeClusters()

// Get cluster for a city
getClusterForCity("Delhi")

// Get cluster statistics
getClusterStatistics(1)

// Compare clusters
compareClusters()
```

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## External Dependencies
- **Leaflet 1.9.4** (CDN): Interactive mapping library
- **OpenStreetMap**: Tile provider

## Health Advisories

### Good (PM2.5 ≤ 50)
You can exercise outdoors freely.

### Moderate (PM2.5 50-100)
Sensitive groups should limit prolonged outdoor activities.

### Poor (PM2.5 100-150)
General public should avoid prolonged outdoor activities.

### Very Poor (PM2.5 > 150)
Everyone should avoid outdoor activities and wear protective masks.

## Cluster Severity Levels

### HIGH
- Strict industrial emission controls needed
- Vehicular emission monitoring
- Public transportation promotion
- Vehicle restrictions may be necessary

### MEDIUM-HIGH
- Regular industrial monitoring
- Cleaner energy source encouragement
- Traffic management improvements
- Vegetation increase

### MEDIUM
- Regular air quality monitoring
- Cleaner transportation promotion
- Green space maintenance

## Customization

### Add New Cities
Add entries to `data/results.json` with:
```json
{
  "city": "City Name",
  "lat": 0.0,
  "lon": 0.0,
  "exposure": 0.0,
  "pm25": 0.0,
  "state": "State Name"
}
```

### Modify Cluster Data
Edit `data/clusters.json` to update cluster information and boundaries.

### Update Styling
Modify `css/style.css` to change colors, layout, or responsiveness.

## Tips & Tricks

1. **Keyboard Shortcuts**:
   - Arrow Up/Down: Navigate suggestions
   - Enter: Select suggestion
   - Escape: Close suggestions

2. **Mobile Friendly**: 
   - Sidebar collapses on smaller screens
   - Touch-friendly interface

3. **Console Tools**:
   - Open browser console (F12)
   - Use search and analysis functions directly
   - Export data programmatically

## Performance Notes
- Ships with 255 cities out of the box
- Efficient marker clustering
- Responsive on most devices

## License
This project is part of the Air Pollution Analysis System.

## Contact
For issues or suggestions, refer to the main project documentation.
