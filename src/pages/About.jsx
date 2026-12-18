import { Link } from 'react-router'
import { usePageMetadata } from '../lib/usePageMetadata.js'

const interests = [
  'Artificial intelligence & machine learning',
  'Deep learning & natural language processing',
  'Data structures & algorithms',
  'Full-stack development',
  'Research & emerging technologies',
]

function About() {
  usePageMetadata('About', 'Get to know Tamanna Bhalla, her computer science background, technical interests, and current learning focus.')
  return (
    <main className="interior-page">
      <section className="page-hero wrap">
        <p className="eyebrow"><i /> ABOUT / A WORK IN PROGRESS</p>
        <h1>Curiosity is a<br /><em>good place to start.</em></h1>
        <p className="page-lede">I’m Tamanna, a Computer Science Engineering student interested in how thoughtful software and intelligent systems can make complicated things easier to understand and use.</p>
      </section>

      <section className="page-section wrap about-story">
        <div className="section-head"><span className="section-kicker">01 / THE SHORT VERSION</span><span className="muted">Learning by asking, building, and revising</span></div>
        <div className="about-grid">
          <h2>Building a foundation<br />one question at a time.</h2>
          <div>
            <p>My interests sit across computer science and applied AI. I enjoy learning how ideas move from theory into working software, and I’m steadily building the skills to take on more ambitious projects.</p>
            <p>For me, the process matters: understand the problem, try an approach, learn from what breaks, and make the next version clearer.</p>
          </div>
        </div>
      </section>

      <section className="page-section wrap">
        <div className="section-head"><span className="section-kicker">02 / ACADEMIC BACKGROUND</span><span className="muted">My academic journey</span></div><div className="timeline-row"><span className="timeline-mark">EDUCATION</span><div><h2>B.Tech in Computer Science Engineering</h2><p>Bennett University, Greater Noida · Specialization in Artificial Intelligence</p></div><span className="timeline-date">2024 — 2028</span></div>
      </section>

      <section className="page-section wrap">
        <div className="section-head"><span className="section-kicker">03 / WHAT I’M EXPLORING</span><span className="muted">Interests, not a list of claims</span></div>
        <div className="interest-list">{interests.map((interest) => <span key={interest}>{interest}</span>)}</div>
      </section>

      <section className="page-section wrap about-focus">
        <div className="section-head"><span className="section-kicker">04 / CURRENT FOCUS</span><span className="muted">A direction that keeps evolving</span></div>
        <div className="about-grid"><h2>Learn deeply.<br /><em>Build with care.</em></h2><div><p>I’m strengthening my computer science foundations while exploring machine learning, deep learning, NLP, and full-stack development through projects.</p><p>Along the way, I want to share useful notes and explain what I learn in a way that helps someone else get started.</p><Link className="text-link" to="/projects">See the projects <span>↗</span></Link></div></div>
      </section>
    </main>
  )
}

export default About
