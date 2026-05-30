import { useState } from 'react'

function SearchLocation({ onSelectLocation }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const searchLocations = async (event) => {
    event.preventDefault()

    const trimmedQuery = query.trim()
    if (!trimmedQuery) {
      return
    }

    setStatus('loading')
    setErrorMessage('')

    try {
      const searchParams = new URLSearchParams({
        q: trimmedQuery,
        format: 'jsonv2',
        limit: '5',
        addressdetails: '1',
      })

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${searchParams}`,
      )

      if (!response.ok) {
        throw new Error('Search failed')
      }

      const data = await response.json()
      setResults(data)
      setStatus(data.length > 0 ? 'idle' : 'empty')
    } catch (error) {
      console.error(error)
      setResults([])
      setStatus('error')
      setErrorMessage('Search is unavailable right now.')
    }
  }

  const selectResult = (result) => {
    onSelectLocation({
      id: result.place_id,
      name: result.name || result.display_name,
      displayName: result.display_name,
      lat: Number(result.lat),
      lng: Number(result.lon),
      type: result.type,
    })
  }

  return (
    <section className="sidebar-section" aria-labelledby="search-heading">
      <h2 id="search-heading">Search</h2>
      <form className="search-form" onSubmit={searchLocations}>
        <input
          aria-label="Search location"
          type="search"
          placeholder="Search a place"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? '...' : 'Go'}
        </button>
      </form>

      {status === 'empty' && <p className="search-message">No results found.</p>}
      {status === 'error' && (
        <p className="search-message search-message-error">{errorMessage}</p>
      )}

      {results.length > 0 && (
        <ul className="search-results">
          {results.map((result) => (
            <li key={result.place_id}>
              <button type="button" onClick={() => selectResult(result)}>
                <span>{result.name || result.display_name}</span>
                <small>{result.display_name}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SearchLocation
