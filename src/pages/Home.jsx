import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiRequest, formatDate } from '../lib/api.js'
import { usePageMetadata } from '../lib/usePageMetadata.js'

const projects = [
  ['01', 'Multi-Model Fake News Detection', 'Deep Learning · EfficientNetB0 · ELA · TensorFlow'],
  ['02', 'Autonomous Defence Decision Support System', 'Machine Learning · FastAPI · React · Docker'],
  ['03', 'Student Grade Predictor', 'Random Forest · XGBoost · SHAP · Streamlit'],
  ['04', 'Carely – Preventive Healthcare Platform', 'Python · Flask · React · Scikit-learn'],
]


function Home() {
  const [latestArticles, setLatestArticles] = useState(null)
  const [articlesUnavailable, setArticlesUnavailable] = useState(false)
  usePageMetadata('Home', 'Tamanna Bhalla is a Computer Science Engineering student exploring AI, machine learning, and software development.')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/posts?limit=3', { signal: controller.signal })
      .then((result) => setLatestArticles(result.items))
      .catch(() => {
        if (!controller.signal.aborted) {
          setLatestArticles([])
          setArticlesUnavailable(true)
        }
      })
    return () => controller.abort()
  }, [])

  return <main id="home">
    <section className="hero wrap"><div className="hero-copy"><p className="eyebrow"><i /> STATUS: BUILDING &amp; LEARNING</p><h1>Building things<br />with code <em>&</em><br />curiosity<span className="lime">.</span></h1><p className="intro">I'm a Computer Science student passionate about building intelligent systems, exploring emerging technologies and creating meaningful software experiences.</p><div className="hero-actions"><a className="button button-primary" href="#projects">Explore my work <span>↗</span></a><Link className="button" to="/blog">Read my blog <span>↓</span></Link></div><div className="socials"><a href="https://github.com/tamanna-bhalla" target="_blank" rel="noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/tamanna-bhalla-4b86421aa/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="mailto:bhallatamanna5@gmail.com">Email ↗</a></div></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-center">TB<span> / 01</span></div><span className="art-label label-top">IDEAS → SYSTEMS</span><span className="art-label label-bottom">ALWAYS IN PROGRESS</span><span className="art-cross">+</span></div><div className="hero-index">01 — PORTFOLIO<br />2026 / PRESENT</div></section>
    <section className="intro-strip wrap"><span className="section-kicker">A LITTLE ABOUT ME</span><p>Curious by nature. Building at the intersection of <span>code, intelligence,</span> and ideas worth exploring.</p><Link to="/about">More about me ↗</Link></section>
    <section className="section wrap" id="about"><div className="section-head"><span className="section-kicker">01 / ABOUT</span><span className="muted">Learning in public, one project at a time.</span></div><div className="about-grid"><h2>Technology is most<br />interesting when it<br /><em>opens new doors.</em></h2><div><p>I'm Tamanna, a Computer Science Engineering student at Bennett University, specializing in Artificial Intelligence. I'm interested in building intelligent systems and creating useful software experiences.</p><p>
Currently, I'm exploring machine learning, deep learning, NLP, and full-stack development while strengthening my foundations in data structures, algorithms, and computer science.</p><a className="text-link" href="#contact">Say hello <span>↗</span></a></div></div></section>
    <section className="section wrap" id="projects"><div className="section-head"><span className="section-kicker">02 / SELECTED PROJECTS</span><span className="muted">A few things I've been exploring</span></div><div className="project-list">{projects.map(([n, name, tags]) => <Link className="project-row" to="/projects" key={n}><span className="project-number">{n}</span><div><h3>{name}</h3><p>{tags}</p></div><span className="project-arrow" aria-hidden="true">↗</span></Link>)}</div><p className="edit-note">Explore the projects and see what I've been building.</p></section>
    <section className="section wrap skills" id="skills"><div className="section-head"><span className="section-kicker">03 / AREAS OF INTEREST</span><span className="muted">The questions I keep coming back to</span></div><div className="interest-list"><span>Artificial intelligence & machine learning</span><span>Deep learning & NLP</span><span>Data structures & algorithms</span><span>Full-stack development</span><span>Research & emerging technologies</span></div></section>
    <section className="section wrap" id="blog"><div className="section-head"><span className="section-kicker">04 / FIELD NOTES</span><span className="muted">Ideas, experiments, and things learned along the way</span></div>{latestArticles?.length ? latestArticles.map((article) => <Link className="article-row home-article-row" to={`/blog/${article.slug}`} key={article._id}><span className="article-date">{formatDate(article.publishedAt)}</span><h3>{article.title}</h3><span className="article-tag">{article.readingTime} MIN · {article.category.toUpperCase()}</span></Link>) : <div className="article-row"><span className="article-date">{latestArticles === null ? 'LOADING' : 'FIELD NOTES'}</span><h3>{latestArticles === null ? 'Finding the latest notes…' : articlesUnavailable ? 'Notes are temporarily unavailable.' : 'No articles published yet.'}</h3><span className="article-tag">{latestArticles === null ? 'PLEASE WAIT' : articlesUnavailable ? 'TRY THE BLOG' : 'COMING SOON'}</span></div>}<p className="edit-note">{latestArticles?.length ? <Link className="text-link" to="/blog">All articles <span>↗</span></Link> : articlesUnavailable ? <Link className="text-link" to="/blog">Open the blog page to try again <span>↗</span></Link> : 'Published articles will appear here when they are ready.'}</p></section>
<section className="contact-band" id="contact"><div className="wrap contact-inner"><span className="section-kicker">05 / CONTACT</span><h2>Have a good question<br />or an idea to explore<span className="lime">?</span></h2><Link className="button button-primary" to="/contact">Get in touch <span>↗</span> </Link><div className="contact-details">Email: <a href="mailto:bhallatamanna5@gmail.com">bhallatamanna5@gmail.com ↗</a> <br/>Github: <a href="https://github.com/Tamanna-Bhalla" target="_blank" rel="noreferrer">github.com/Tamanna-Bhalla ↗</a></div></div></section>  </main>
}

export default Home
