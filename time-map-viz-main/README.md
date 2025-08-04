# Weather Dashboard

A comprehensive full-stack React + TypeScript weather visualization dashboard with interactive mapping and polygon analysis capabilities.

![Weather Dashboard](https://img.shields.io/badge/Built%20with-React%20%2B%20TypeScript-blue)
![Map Integration](https://img.shields.io/badge/Maps-Mapbox%20GL%20JS-green)
![API](https://img.shields.io/badge/API-Open--Meteo-orange)

## 🌟 Features

### 📊 Timeline Control
- **Dual-mode slider**: Single time selection or time range selection
- **30-day window**: 15 days before and after current date
- **Hourly resolution**: Precise time-based data visualization
- **Quick actions**: Jump to current time, 24h ago, or 1 week ago

### 🗺️ Interactive Mapping
- **Mapbox GL JS integration** with satellite imagery
- **Polygon drawing tools** (3-12 vertices supported)
- **Real-time polygon visualization** with color coding
- **Pan and zoom controls** with center reset functionality
- **Click-to-view polygon details** with popup information

### 🔧 Advanced Polygon Management
- **Custom naming** and labeling system
- **Individual threshold configuration** per polygon
- **Data source assignment** (currently Open-Meteo temperature)
- **Edit and delete capabilities**
- **Visual color coding** based on temperature thresholds

### 🎨 Dynamic Color Coding
- **Customizable thresholds**: Define temperature ranges and colors
- **Real-time updates**: Colors change as timeline moves
- **Visual legend**: Clear color-to-temperature mapping
- **Default templates**: Pre-configured cold/mild/hot ranges

### 🌡️ Weather Data Integration
- **Open-Meteo API**: Historical weather archive access
- **Temperature monitoring**: Real-time temperature data
- **Range calculations**: Average temperatures over time periods
- **Centroid analysis**: Smart polygon center calculation
- **Error handling**: Graceful fallbacks for API failures

### 💾 Data Persistence
- **Local storage**: Settings and polygons persist across sessions
- **State management**: Zustand for efficient state handling
- **Real-time sync**: Instant updates across all components

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Mapbox account and access token ([Get one here](https://mapbox.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd weather-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Mapbox token**
   - Visit [mapbox.com](https://mapbox.com) and create an account
   - Navigate to your [Access Tokens page](https://account.mapbox.com/access-tokens/)
   - Copy your default public token
   - When you first open the app, you'll be prompted to enter this token

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:8080
   ```

## 📖 Usage Guide

### Creating Your First Polygon

1. **Enter your Mapbox token** when prompted
2. **Click "Draw Polygon"** on the map
3. **Click points** to define your polygon shape (3-12 points)
4. **Close the polygon** by clicking the first point again
5. **Configure thresholds** in the sidebar if needed

### Timeline Navigation

- **Switch modes**: Toggle between single time and time range
- **Drag the slider**: Select specific times or ranges
- **Use quick actions**: Jump to common time periods
- **Watch colors update**: Polygons change color based on temperature data

### Customizing Thresholds

1. **Edit polygon**: Click the edit button next to any polygon
2. **Modify ranges**: Set temperature minimums and maximums
3. **Choose colors**: Pick from the color palette
4. **Add labels**: Describe what each range represents
5. **Save changes**: Updates apply immediately to the map

## 🛠️ Technical Architecture

### Frontend Stack
- **React 18** with TypeScript for type safety
- **Vite** for fast development and building
- **Tailwind CSS** with custom design system
- **Shadcn/UI** components for consistent interface
- **Zustand** for state management with persistence

### Mapping & Visualization
- **Mapbox GL JS** for interactive mapping
- **@mapbox/mapbox-gl-draw** for polygon drawing tools
- **Custom styling** for weather-appropriate visualizations

### Data & API
- **Open-Meteo Archive API** for historical weather data
- **Axios** for HTTP requests with error handling
- **date-fns** for robust date manipulation
- **Custom caching** to optimize API usage

### State Management
```typescript
// Core store structure
interface WeatherStore {
  timeline: TimelineState;     // Time selection and ranges
  map: MapState;              // Map center, zoom, draw mode
  polygons: Polygon[];        // All created polygons
  dataSources: DataSource[];  // Available weather APIs
  defaultThresholds: ColorThreshold[]; // Color rules
}
```

### Key Components
- **`TimelineSlider`**: Dual-mode time selection
- **`MapContainer`**: Mapbox integration with drawing
- **`Sidebar`**: Polygon management and configuration
- **`WeatherApiService`**: Open-Meteo API wrapper
- **`useWeatherData`**: Real-time data fetching hook

## 🎯 API Integration

### Open-Meteo Archive API
```typescript
// Example API call
const response = await fetch(
  `https://archive-api.open-meteo.com/v1/archive?` +
  `latitude=${lat}&longitude=${lng}&` +
  `start_date=${startDate}&end_date=${endDate}&` +
  `hourly=temperature_2m&timezone=UTC`
);
```

### Supported Parameters
- **Temperature (2m)**: Surface temperature measurements
- **Historical data**: Up to several years of weather history
- **Hourly resolution**: Precise time-based measurements
- **Global coverage**: Works worldwide

## 🔧 Configuration

### Environment Setup
No environment variables required - the app will prompt for your Mapbox token on first use.

### Default Thresholds
```typescript
const defaultThresholds = [
  { min: -Infinity, max: 10, color: '#3b82f6', label: 'Cold (< 10°C)' },
  { min: 10, max: 25, color: '#10b981', label: 'Mild (10-25°C)' },
  { min: 25, max: Infinity, color: '#ef4444', label: 'Hot (> 25°C)' }
];
```

### Color Palette
- **Blue**: Cold temperatures
- **Green**: Mild temperatures  
- **Red**: Hot temperatures
- **Orange, Purple, Cyan**: Additional options
- **Custom colors**: Full hex color support

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy automatically on push

### Deploy to Netlify
1. Connect repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Enable automatic deploys

## 🔍 Performance Optimizations

- **API call debouncing**: Prevents excessive requests during timeline scrubbing
- **State persistence**: LocalStorage for faster reload times
- **Component memoization**: Optimized re-rendering for smooth interactions
- **Efficient polygon rendering**: Mapbox GL JS hardware acceleration
- **Error boundaries**: Graceful degradation on API failures

## 🐛 Troubleshooting

### Common Issues

**Map not loading**
- Verify your Mapbox token is valid
- Check browser console for errors
- Ensure you have an active internet connection

**Polygons not appearing**
- Confirm you've closed the polygon properly
- Check that the polygon has 3-12 points
- Verify the polygon coordinates are valid

**Weather data not loading**
- Check your internet connection
- Verify the Open-Meteo API is accessible
- Look for API rate limiting messages

**Performance issues**
- Limit the number of polygons (recommended: <20)
- Avoid very long time ranges
- Clear browser cache if necessary

## 📊 Data Sources

### Current Integration
- **Open-Meteo Archive API**: Historical temperature data
- **Global coverage**: Worldwide weather stations
- **Hourly resolution**: Precise temporal data
- **Free tier**: No API key required

### Future Expansions
- **Additional parameters**: Humidity, precipitation, wind speed
- **Multiple providers**: Weather API, OpenWeatherMap
- **Real-time data**: Current conditions integration
- **Forecast data**: Future predictions

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes with proper TypeScript types
4. Test thoroughly with different polygons and time ranges
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Style
- **TypeScript**: Strict mode enabled
- **ESLint**: Configured for React and TypeScript
- **Prettier**: Automatic code formatting
- **Semantic commits**: Use conventional commit messages

## 📝 License

This project is built as part of an internship evaluation and serves as a demonstration of full-stack React development capabilities with advanced mapping and data visualization features.

## 🙏 Acknowledgments

- **Open-Meteo**: For providing free weather data API
- **Mapbox**: For excellent mapping platform
- **Shadcn/UI**: For beautiful, accessible components
- **Zustand**: For simple and effective state management

---

**Built with ❤️ using React, TypeScript, and modern web technologies**