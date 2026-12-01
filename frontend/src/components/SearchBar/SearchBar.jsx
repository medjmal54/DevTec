import { useState } from 'react'
import './SearchBar.css'

function SearchBar({ placeholder = 'Search...', onSearch }) {
  const [query, setQuery] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch?.(query)
  }

  return (
    <form aria-label="Recherche de stages" className="searchbar" onSubmit={handleSubmit} role="search">
      <input
        aria-label="Rechercher un projet ou une compétence"
        className="searchbar__input"
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={query}
      />
      <button className="searchbar__submit" type="submit">
        Rechercher <span aria-hidden="true">⌕</span>
      </button>
    </form>
  )
}

export default SearchBar
