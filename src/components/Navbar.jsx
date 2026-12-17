import { useState } from 'react'
import { Link, NavLink } from 'react-router'

const links = [['Home', '/'], ['About', '/about'], ['Projects', '/projects'], ['Blog', '/blog'], ['Contact', '/contact']]

function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <Link className="wordmark" to="/">TAMANNA <span>BHALLA</span></Link>
      <button className="menu-toggle" aria-expanded={open} aria-controls="primary-navigation" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'} <span>{open ? '−' : '+'}</span>
      </button>
      <nav id="primary-navigation" className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
        {links.map(([label, href]) => (
          <NavLink key={label} to={href} end={href === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
        ))}
      </nav>
    </header>
  )
}

export default Navbar
