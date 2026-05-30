import BaseMapSelector from './BaseMapSelector.jsx'
import LayerControls from './LayerControls.jsx'
import SearchLocation from './SearchLocation.jsx'

function InfoSidebar({
  baseMaps,
  layers,
  selectedBaseMapId,
  onSelectBaseMap,
  onSelectLocation,
  onToggleLayer,
  onUpdateLayerStyle,
}) {
  return (
    <aside className="info-sidebar" aria-label="Map information">
      <div>
        <p className="sidebar-kicker">Web GIS</p>
        <h1>Curs GIS Skillab </h1>
      </div>

      <SearchLocation onSelectLocation={onSelectLocation} />

      <BaseMapSelector
        baseMaps={baseMaps}
        selectedBaseMapId={selectedBaseMapId}
        onSelectBaseMap={onSelectBaseMap}
      />

      <LayerControls
        layers={layers}
        onToggleLayer={onToggleLayer}
        onUpdateLayerStyle={onUpdateLayerStyle}
      />
    </aside>
  )
}

export default InfoSidebar
