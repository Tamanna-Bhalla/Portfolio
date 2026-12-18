import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { projects } from '../data/projects.js'
import { usePageMetadata } from '../lib/usePageMetadata.js'

const categories = ['All', ...new Set(projects.map(({ category }) => category))]

function ProjectVisual({ kind }) {
  return (
    <div className={`project-visual visual-${kind}`} aria-hidden="true">
      {kind === 'signal' && <><span className="signal-line" /><span className="signal-node node-one" /><span className="signal-node node-two" /><span className="signal-node node-three" /><span className="visual-caption">TEXT / IMAGE / CONTEXT</span></>}
      {kind === 'chart' && <><span className="chart-grid" /><span className="chart-bar bar-one" /><span className="chart-bar bar-two" /><span className="chart-bar bar-three" /><span className="chart-bar bar-four" /><span className="visual-caption">MODEL COMPARISON</span></>}
      {kind === 'window' && <><span className="window-top"><i /><i /><i /></span><span className="window-sidebar" /><span className="window-content" /><span className="visual-caption">DESKTOP APPLICATION</span></>}
      {kind === 'care' && <><span className="care-ring ring-one" /><span className="care-ring ring-two" /><span className="care-center">+</span><span className="visual-caption">PREVENTIVE CARE</span></>}
    </div>
  )
}

function Projects() {
  const reduceMotion = useReducedMotion()
  usePageMetadata('Projects', 'Explore Tamanna Bhalla’s projects across machine learning, software, and preventive healthcare.')
  const [activeCategory, setActiveCategory] = useState('All')
  const visibleProjects = useMemo(
    () => activeCategory === 'All' ? projects : projects.filter(({ category }) => category === activeCategory),
    [activeCategory],
  )

  return (
    <main className="interior-page">
      <section className="page-hero wrap">
        <p className="eyebrow"><i /> PROJECTS / SELECTED WORK</p>
        <h1>Ideas, made<br /><em>tangible.</em></h1>
        <p className="page-lede">A collection of projects and explorations across machine learning, software, and preventive healthcare. Details will grow as each project takes shape.</p>
      </section>

      <section className="page-section wrap project-gallery">
        <div className="filter-bar" aria-label="Filter projects by category">
          <span className="section-kicker">FILTER BY</span>
          <div className="filter-options" role="group" aria-label="Project category">
            {categories.map((category) => (
              <button key={category} type="button" className={activeCategory === category ? 'filter-chip is-active' : 'filter-chip'} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>
                {category}
              </button>
            ))}
          </div>
          <span className="muted">{visibleProjects.length} PROJECTS</span>
        </div>

        <div className="project-gallery-grid">
          <AnimatePresence mode="popLayout">
          {visibleProjects.map((project) => (
            <motion.article className="project-card" key={project.number} layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} whileHover={reduceMotion ? undefined : { y: -3 }} transition={{ duration: 0.22 }}>
              <ProjectVisual kind={project.visual} />
              <div className="project-card-meta"><span>{project.number} / {project.category.toUpperCase()}</span><span>IN PROGRESS</span></div>
              <h2>{project.name}</h2>
              <p className="project-description">{project.description}</p>
              <ul className="stack-list" aria-label="Technology and topic tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className="project-links">{project.github ? <a className="unavailable-link" href={project.github} target="_blank" rel="noreferrer" style={{ cursor: 'pointer' }}>GitHub</a> :<span className="unavailable-link" aria-disabled="true">GitHub</span>}<span className="unavailable-link" aria-disabled="true" style={{ cursor: 'pointer' }}>Demo</span></div>
            </motion.article>
          ))}
          </AnimatePresence>
        </div>
      </section>
    </main>
  )
}

export default Projects
