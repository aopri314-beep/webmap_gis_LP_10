import { useState } from 'react'

function BaseMapSelector({ baseMaps, selectedBaseMapId, onSelectBaseMap }) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <section className="sidebar-section" aria-labelledby="basemap-heading">
      <button
        className="section-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="basemap-options"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
      >
        <span id="basemap-heading">Base maps</span>
        <span className="section-toggle-icon" aria-hidden="true">
          {isOpen ? '−' : '+'}
        </span>
      </button>

      {isOpen && (
        <div className="basemap-options" id="basemap-options">
          {baseMaps.map((baseMap) => (
            <button
              className="basemap-option"
              type="button"
              key={baseMap.id}
              aria-pressed={baseMap.id === selectedBaseMapId}
              onClick={() => onSelectBaseMap(baseMap.id)}
            >
              <span className={`basemap-preview basemap-preview-${baseMap.id}`} />
              <span>{baseMap.label}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export default BaseMapSelector
