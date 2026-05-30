import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'
import InfoSidebar from './components/InfoSidebar.jsx'
import { baseMaps, defaultBaseMapId } from './baseMaps.js'
import { useMapLayers } from './mapLayer.jsx'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function getFeaturePopupContent(feature, layerLabel) {
  const properties = feature.properties ?? {}
  const title = properties.name ?? layerLabel
  const rows = Object.entries(properties).filter(
    ([key, value]) => key !== 'id' && key !== 'name' && value != null,
  )

  return `
    <div class="feature-popup">
      <strong>${escapeHtml(title)}</strong>
      <span>${escapeHtml(layerLabel)}</span>
      ${
        rows.length > 0
          ? `<dl>${rows
              .map(
                ([key, value]) =>
                  `<div><dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd></div>`,
              )
              .join('')}</dl>`
          : ''
      }
    </div>
  `
}

function SearchResultPin({ location }) {
  const map = useMap()
  const markerRef = useRef(null)

  useEffect(() => {
    if (!location) {
      return
    }

    map.flyTo([location.lat, location.lng], 15, {
      duration: 0.8,
    })
  }, [location, map])

  useEffect(() => {
    markerRef.current?.openPopup()
  }, [location])

  if (!location) {
    return null
  }

  return (
    <CircleMarker
      ref={markerRef}
      center={[location.lat, location.lng]}
      pathOptions={{
        color: '#ffffff',
        fillColor: '#e11d48',
        fillOpacity: 0.95,
        weight: 3,
      }}
      radius={10}
    >
      <Popup>
        <div className="feature-popup">
          <strong>{location.name}</strong>
          <span>Search result</span>
          <dl>
            <div>
              <dt>type</dt>
              <dd>{location.type || 'place'}</dd>
            </div>
          </dl>
        </div>
      </Popup>
    </CircleMarker>
  )
}

function App() {
  const { layers, toggleLayer, updateLayerStyle } = useMapLayers()
  const [selectedBaseMapId, setSelectedBaseMapId] = useState(defaultBaseMapId)
  const [selectedSearchLocation, setSelectedSearchLocation] = useState(null)
  const selectedBaseMap = useMemo(
    () =>
      baseMaps.find((baseMap) => baseMap.id === selectedBaseMapId) ??
      baseMaps[0],
    [selectedBaseMapId],
  )

  return (
    <div className="app-shell">
      <InfoSidebar
        baseMaps={baseMaps}
        layers={layers}
        selectedBaseMapId={selectedBaseMapId}
        onSelectBaseMap={setSelectedBaseMapId}
        onSelectLocation={setSelectedSearchLocation}
        onToggleLayer={toggleLayer}
        onUpdateLayerStyle={updateLayerStyle}
      />

      <main className="map-panel" aria-label="Interactive map">
        <MapContainer
          center={[47.1333, 24.5]}
          zoom={13}
          className="map-container"
        >
          <TileLayer
            key={selectedBaseMap.id}
            url={selectedBaseMap.url}
            attribution={selectedBaseMap.attribution}
          />

          <SearchResultPin location={selectedSearchLocation} />

          {layers.map(
            (layer) =>
              layer.isVisible &&
              layer.data.features.length > 0 &&
              (layer.geometry === 'Point' ? (
                layer.data.features.map((feature) => (
                  <CircleMarker
                    key={feature.properties.id}
                    center={[
                      feature.geometry.coordinates[1],
                      feature.geometry.coordinates[0],
                    ]}
                    pathOptions={{
                      color: '#ffffff',
                      fillColor: layer.color,
                      fillOpacity: layer.opacity,
                      opacity: layer.opacity,
                      weight: layer.weight,
                    }}
                    radius={layer.radius}
                  >
                    <Popup>
                      <div className="feature-popup">
                        <strong>{feature.properties?.name ?? layer.label}</strong>
                        <span>{layer.label}</span>
                        {feature.properties?.category && (
                          <dl>
                            <div>
                              <dt>category</dt>
                              <dd>{feature.properties.category}</dd>
                            </div>
                          </dl>
                        )}
                      </div>
                    </Popup>
                  </CircleMarker>
                ))
              ) : (
                <GeoJSON
                  key={`${layer.id}-${layer.color}-${layer.opacity}-${layer.weight}`}
                  data={layer.data}
                  onEachFeature={(feature, leafletLayer) => {
                    leafletLayer.bindPopup(
                      getFeaturePopupContent(feature, layer.label),
                    )
                  }}
                  style={{
                    color: layer.color,
                    fillColor: layer.color,
                    fillOpacity:
                      layer.geometry === 'Polygon' ? layer.fillOpacity : 0,
                    opacity: layer.opacity,
                    weight: layer.weight,
                  }}
                />
              )),
          )}
        </MapContainer>
      </main>
    </div>
  )
}

export default App
