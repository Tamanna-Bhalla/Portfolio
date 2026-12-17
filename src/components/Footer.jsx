import { Link } from 'react-router'

function Footer() {
  return (
    <footer className="site-footer">
      <Link className="wordmark" to="/">TAMANNA <span>BHALLA</span></Link>
      <span>Building things with code & curiosity.</span>
      <Link to="/admin">Admin</Link>
      <a href="#home" onClick={(e) => {
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}>
        Back to top ↑
      </a>
      <small>© {new Date().getFullYear()} Tamanna Bhalla</small>
    </footer>
  )
}

export default Footer