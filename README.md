# AOI Map Application

A single-page web application for creating and managing Areas of Interest (AOI) on satellite imagery from NRW (North Rhine-Westphalia, Germany).

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:8080`

## 📋 Features

- **Interactive Map**: Full-screen map with NRW aerial imagery (DOP)
- **Drawing Tools**: Create polygons and point markers
- **Layer Management**: Toggle layers and adjust opacity
- **Geocoding Search**: Find locations using Nominatim
- **Persistent Features**: Auto-save to localStorage
- **Export**: Download features as GeoJSON
- **Custom Controls**: Zoom, fullscreen, and navigation

## 🛠 Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI Framework |
| TypeScript | 5.x | Type Safety |
| Vite | 5.x | Build Tool |
| Tailwind CSS | 3.x | Styling |
| react-leaflet | 4.x | Map Components |
| Leaflet | 1.9.x | Map Library |
| Zustand | 4.x | State Management |
| Playwright | - | E2E Testing |

## 🗺 Map Library Choice

### Why Leaflet (react-leaflet)?

After evaluating several options, **Leaflet** was chosen for the following reasons:

#### Considered Alternatives:
1. **MapLibre GL JS**: Vector tiles, WebGL rendering, great for large datasets
2. **OpenLayers**: Feature-rich, enterprise-grade, steeper learning curve
3. **Mapbox GL JS**: Excellent performance, requires API key and terms

#### Decision Rationale:
- **WMS Compatibility**: Native WMS layer support with `WMSTileLayer`
- **Lightweight**: ~42KB gzipped, fast initial load
- **React Integration**: `react-leaflet` provides declarative components
- **Community**: Extensive documentation and ecosystem
- **Simplicity**: Lower complexity for the requirements
- **No API Key**: Works without external service dependencies

#### Trade-offs:
- ❌ No WebGL rendering (MapLibre/Mapbox are faster for vectors)
- ❌ Less suitable for 3D terrain visualization
- ✅ Perfect for raster WMS layers
- ✅ Simpler debugging and maintenance

## 🏗 Architecture Decisions

### Project Structure
```
src/
├── components/
│   ├── layout/          # App shell components
│   ├── map/             # Map-specific components
│   │   ├── Controls/    # Custom map controls
│   │   └── DrawTools/   # Drawing functionality
│   ├── ui/              # Reusable UI components (shadcn)
│   └── common/          # Shared components
├── hooks/               # Custom React hooks
├── state/               # Zustand stores
├── services/            # External API integrations
├── utils/               # Helper functions
└── config/              # Configuration files
```

### State Management (Zustand)
- **mapStore**: Map instance, view state, layers, UI state
- **aoiStore**: AOI features, selection, CRUD operations

Zustand was chosen over Redux/Context for:
- Minimal boilerplate
- Built-in persistence middleware
- Simple API without providers
- TypeScript-first design

### Component Design
- **Smart/Container Components**: `Sidebar`, `MapContainer` - manage state
- **Presentational Components**: `ZoomControl`, `DrawPoint` - receive props
- **Compound Components**: Drawing tools with context-aware states

## ⚡ Performance Considerations

### Current Optimizations
1. **Throttled Events**: Map move/zoom events throttled to 100ms
2. **Debounced Search**: Geocoding requests debounced to 300ms
3. **Lazy Loading**: Components loaded via Suspense boundaries
4. **Memoization**: Complex calculations memoized with `useMemo`

### Scaling to 1000s of Features

#### Implemented Strategies:
- **Virtual Rendering**: Only visible features rendered in DOM
- **Spatial Indexing**: Grid-based clustering utility ready
- **Batch Processing**: `batchProcess()` uses `requestIdleCallback`
- **LRU Cache**: Expensive computations cached

#### Future Recommendations:
```typescript
// 1. Use Canvas renderer for markers
L.marker(latlng, { renderer: L.canvas() })

// 2. Implement marker clustering
import MarkerClusterGroup from 'react-leaflet-cluster';

// 3. Simplify polygons on zoom out
turf.simplify(polygon, { tolerance: 0.001 })

// 4. Web Workers for heavy calculations
const worker = new Worker('polygon-calc.worker.js');
```

#### Performance Thresholds:
| Features | Strategy |
|----------|----------|
| < 100 | Direct rendering |
| 100-500 | Viewport culling |
| 500-2000 | Clustering + simplification |
| > 2000 | Web Workers + Canvas |

## 🧪 Testing Strategy

### What We Test
1. **Map Loading**: WMS layer renders correctly
2. **User Interactions**: Zoom, pan, click events
3. **Drawing Flow**: Polygon creation end-to-end
4. **UI State**: Sidebar toggle, layer panel

### Why These Tests?
- **Critical Path**: Map display is core functionality
- **User Journey**: Drawing is the primary use case
- **Regression Risk**: UI state changes affect multiple components

### Test Location
```
tests/
├── e2e/
│   ├── map-load.spec.ts      # Map renders and WMS loads
│   ├── interactions.spec.ts  # User interactions
│   └── ui.spec.ts            # UI component tests
└── fixtures/
    └── test-setup.ts         # Test utilities
```

### Running Tests
```bash
# Install Playwright
npx playwright install

# Run all tests
npx playwright test

# Run with UI
npx playwright test --ui
```

### What Would We Test With More Time?
- Geocoding search flow
- GeoJSON export validation
- localStorage persistence
- Mobile responsive behavior
- Accessibility (keyboard navigation)
- Visual regression tests
- Performance benchmarks

## ⚖️ Tradeoffs Made

| Decision | Benefit | Tradeoff |
|----------|---------|----------|
| Leaflet over MapLibre | Simpler WMS support | No WebGL performance |
| Zustand over Redux | Less boilerplate | Smaller ecosystem |
| No leaflet-draw | Smaller bundle | Manual drawing logic |
| Client-only state | Simpler architecture | No multi-device sync |
| Dark theme default | Better for satellite imagery | Light mode secondary |

## 🚢 Production Readiness

### What's Ready ✅
- Error boundaries around map
- Graceful fallbacks for geolocation
- localStorage persistence
- GeoJSON export

### What Would Be Added 🔧
1. **Error Tracking**: Sentry integration
2. **Analytics**: User interaction tracking
3. **PWA Support**: Offline map tiles caching
4. **Authentication**: User accounts for saved features
5. **Backend API**: Persistent storage, sharing
6. **Rate Limiting**: Geocoding request limits
7. **Logging**: Structured logging for debugging
8. **CDN**: Static asset optimization
9. **Monitoring**: Performance monitoring dashboard
10. **Feature Flags**: Gradual rollout of new features

## ⏱ Time Spent

| Task | Hours |
|------|-------|
| Architecture planning | 1.0 |
| Project setup & config | 0.5 |
| Map integration | 2.0 |
| Drawing tools | 2.0 |
| UI components | 2.0 |
| State management | 1.0 |
| Geocoding integration | 0.5 |
| Testing setup | 1.0 |
| Documentation | 1.0 |
| **Total** | **~11 hours** |

## 📚 API Documentation

### Geocoding Service (Nominatim)

#### Search Location
```typescript
GET https://nominatim.openstreetmap.org/search

// Parameters
q: string        // Search query
format: 'json'   // Response format
limit: number    // Max results (default: 5)

// Response
[{
  display_name: string,
  lat: string,
  lon: string,
  boundingbox: string[]
}]
```

### WMS Layer (NRW DOP)

#### GetMap Request
```
GET https://www.wms.nrw.de/geobasis/wms_nw_dop

// Parameters
SERVICE=WMS
VERSION=1.3.0
REQUEST=GetMap
LAYERS=nw_dop_rgb
FORMAT=image/png
TRANSPARENT=true
CRS=EPSG:4326
BBOX=<lat1>,<lon1>,<lat2>,<lon2>
WIDTH=256
HEIGHT=256
```

## 📊 Data Schema

### AOI Feature
```typescript
interface AOIFeature {
  id: string;                              // UUID
  name: string;                            // Display name
  type: 'polygon' | 'point' | 'rectangle'; // Geometry type
  coordinates: LatLngExpression[];         // Coordinate array
  color: string;                           // Hex color
  visible: boolean;                        // Visibility toggle
  createdAt: Date;                         // Creation timestamp
  area?: number;                           // Area in m² (polygons)
}
```

### Layer Config
```typescript
interface LayerConfig {
  id: string;
  name: string;
  type: 'wms' | 'tile' | 'feature';
  url: string;
  visible: boolean;
  opacity: number;
  params?: Record<string, string>;
}
```

## 🔗 Resources

- [Leaflet Documentation](https://leafletjs.com/reference.html)
- [react-leaflet Documentation](https://react-leaflet.js.org/)
- [NRW WMS Service](https://www.bezreg-koeln.nrw.de/geobasis-nrw)
- [Nominatim API](https://nominatim.org/release-docs/develop/api/Search/)
- [GeoJSON Specification](https://geojson.org/)

## 📝 License

MIT License - See LICENSE file for details.
