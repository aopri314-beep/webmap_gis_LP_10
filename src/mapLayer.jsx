import { useEffect, useMemo, useState } from 'react'

const emptyFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
}

const layerStylesStorageKey = 'webmap-gis-layer-styles'

function loadSavedLayerStyles() {
  try {
    return JSON.parse(localStorage.getItem(layerStylesStorageKey) ?? '{}')
  } catch (error) {
    console.error(error)
    return {}
  }
}

function saveLayerStyles(layerStyles) {
  try {
    localStorage.setItem(layerStylesStorageKey, JSON.stringify(layerStyles))
  } catch (error) {
    console.error(error)
  }
}

export const mapLayers = [
  {
    id: 'points',
    label: 'Points of interest',
    dataUrl: '/data/points-of-interest.geojson',
    color: '#d95f02',
    opacity: 0.9,
    weight: 2,
    radius: 8,
    geometry: 'Point',
  },
  {
    id: 'drumuri',
    label: 'Drumuri Bistrita',
    dataUrl: '/data/drumuri_bistrita.geojson',
    color: '#626669c5',
    opacity: 0.95,
    weight: 4,
    geometry: 'LineString',
  },
   {
    id: 'ape',
    label: 'Ape Bistrita',
    dataUrl: '/data/ape_bistrita.geojson',
    color: '#3493dbc5',
    opacity: 0.95,
    weight: 4,
    geometry: 'LineString',
  },
  {
    id: 'areas',
    label: 'Area',
    dataUrl: '/data/limita_administrativa_bistrita.geojson',
    color: '#7d8f2f',
    opacity: 0.95,
    fillOpacity: 0.22,
    weight: 2,
    geometry: 'Polygon',
  },
  {
    id: 'buildings',
    label: 'Cladiri',
    dataUrl: '/data/cladiri_bistrita.geojson',
    color: '#a2a7a6',
    opacity: 0.95,
    fillOpacity: 0.22,
    weight: 2,
    geometry: 'Polygon',
  },
]

export function useMapLayers() {
  const [layerData, setLayerData] = useState({})
  const [visibleLayers, setVisibleLayers] = useState(() =>
    Object.fromEntries(mapLayers.map((layer) => [layer.id, true])),
  )
  const [layerStyles, setLayerStyles] = useState(() => {
    const defaultStyles = Object.fromEntries(
      mapLayers.map((layer) => [
        layer.id,
        {
          color: layer.color,
          opacity: layer.opacity ?? 0.95,
          fillOpacity: layer.fillOpacity ?? 0.22,
          radius: layer.radius ?? 8,
          weight: layer.weight ?? 2,
        },
      ]),
    )

    const savedStyles = loadSavedLayerStyles()

    return Object.fromEntries(
      mapLayers.map((layer) => [
        layer.id,
        {
          ...defaultStyles[layer.id],
          ...savedStyles[layer.id],
        },
      ]),
    )
  })

  useEffect(() => {
    saveLayerStyles(layerStyles)
  }, [layerStyles])

  useEffect(() => {
    Promise.all(
      mapLayers.map((layer) =>
        fetch(layer.dataUrl)
          .then((response) => {
            if (!response.ok) {
              throw new Error(`Could not load ${layer.label}`)
            }
            return response.json()
          })
          .then((data) => [layer.id, data])
          .catch((error) => {
            console.error(error)
            return [layer.id, emptyFeatureCollection]
          }),
      ),
    ).then((entries) => setLayerData(Object.fromEntries(entries)))
  }, [])

  const layers = useMemo(
    () =>
      mapLayers.map((layer) => {
        const data = layerData[layer.id] ?? emptyFeatureCollection

        return {
          ...layer,
          ...layerStyles[layer.id],
          count: data.features.length,
          data,
          isVisible: visibleLayers[layer.id],
        }
      }),
    [layerData, layerStyles, visibleLayers],
  )

  const toggleLayer = (layerId) => {
    setVisibleLayers((currentLayers) => ({
      ...currentLayers,
      [layerId]: !currentLayers[layerId],
    }))
  }

  const updateLayerStyle = (layerId, style) => {
    setLayerStyles((currentStyles) => ({
      ...currentStyles,
      [layerId]: {
        ...currentStyles[layerId],
        ...style,
      },
    }))
  }

  return { layers, toggleLayer, updateLayerStyle }
}
