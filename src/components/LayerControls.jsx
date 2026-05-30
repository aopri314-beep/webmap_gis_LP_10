function LayerControls({ layers, onToggleLayer, onUpdateLayerStyle }) {
  return (
    <section className="sidebar-section" aria-labelledby="layers-heading">
      <h2 id="layers-heading">Layers</h2>
      <ul className="layer-list">
        {layers.map((layer) => (
          <li className="layer-item" key={layer.id}>
            <button
              className="layer-toggle"
              type="button"
              aria-pressed={layer.isVisible}
              onClick={() => onToggleLayer(layer.id)}
            >
              <span className="layer-check" aria-hidden="true" />
              <span
                className="layer-swatch"
                style={{ backgroundColor: layer.color }}
              />
              <span className="layer-name">{layer.label}</span>
              <span className="layer-count">{layer.count}</span>
            </button>

            <div className="layer-style-controls">
              <label>
                <span>Color</span>
                <input
                  aria-label={`${layer.label} color`}
                  type="color"
                  value={layer.color}
                  onChange={(event) =>
                    onUpdateLayerStyle(layer.id, { color: event.target.value })
                  }
                />
              </label>

              <label>
                <span>Opacity</span>
                <input
                  aria-label={`${layer.label} opacity`}
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={layer.opacity}
                  onChange={(event) =>
                    onUpdateLayerStyle(layer.id, {
                      opacity: Number(event.target.value),
                    })
                  }
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default LayerControls
