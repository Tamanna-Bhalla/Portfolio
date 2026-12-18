import { Suspense, lazy } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'

const Home = lazy(() => import('./pages/Home.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Projects = lazy(() => import('./pages/Projects.jsx'))
const Blog = lazy(() => import('./pages/Blog.jsx'))
const Article = lazy(() => import('./pages/Article.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))

function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {!isAdminRoute && <Navbar />}
      <div id="main-content" tabIndex="-1">
        <Suspense fallback={<main className="route-loading" role="status">Loading page…</main>}>
          <Routes>
            <Route path="/admin" element={<Admin />} />
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<Article />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
      {!isAdminRoute && <Footer />}
    </>
  )
}

function NotFound() {
  return (
    <main className="wrap interior-page not-found">
      <p className="eyebrow"><i /> 404 / PAGE NOT FOUND</p>
      <h1>This page is<br /><em>off the map.</em></h1>
      <Link className="button button-primary" to="/">Return home <span>↗</span></Link>
    </main>
  )
}

export default App
