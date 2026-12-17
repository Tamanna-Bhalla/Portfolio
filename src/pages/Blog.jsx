import { useEffect, useState } from 'react'
import { ArrowUpRight, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { apiRequest, formatDate } from '../lib/api.js'
import { usePageMetadata } from '../lib/usePageMetadata.js'

function Blog() {
  usePageMetadata('Technical Blog', 'Field notes on artificial intelligence, machine learning, software development, and computer science.')
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const tag = searchParams.get('tag') || ''
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(search.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({ limit: '24' })
    if (category) params.set('category', category)
    if (query) params.set('q', query)
    if (tag) params.set('tag', tag)

    Promise.all([
      apiRequest(`/posts?${params}`, { signal: controller.signal }),
      apiRequest('/posts/categories', { signal: controller.signal }),
    ]).then(([postResult, categoryResult]) => {
      setArticles(postResult.items)
      setCategories(categoryResult.categories)
    }).catch((requestError) => {
      if (requestError.name !== 'AbortError') setError(requestError.message)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })

    return () => controller.abort()
  }, [category, query, refresh, tag])

  const [featured, ...rest] = articles

  return (
    <main className="interior-page blog-page">
      <section className="page-hero wrap blog-hero">
        <p className="eyebrow"><i /> FIELD NOTES / TECHNICAL BLOG</p>
        <h1>Thinking out loud<br /><em>about technology.</em></h1>
        <p className="page-lede">Notes on AI, software, computer science, and the lessons that show up while learning and building.</p>
      </section>

      <section className="page-section wrap blog-content">
        <div className="blog-controls">
          <label className="blog-search"><Search size={16} aria-hidden="true" /><span className="sr-only">Search articles</span><input type="search" value={search} onChange={(event) => { setLoading(true); setError(''); setSearch(event.target.value) }} placeholder="Search articles, topics, tags…" /></label>
          <div className="blog-categories" aria-label="Article categories">
            <button type="button" className={!category ? 'filter-chip is-active' : 'filter-chip'} aria-pressed={!category} onClick={() => { setLoading(true); setError(''); setCategory('') }}>All</button>
            {categories.map(({ name, count }) => <button key={name} type="button" className={category === name ? 'filter-chip is-active' : 'filter-chip'} aria-pressed={category === name} onClick={() => { setLoading(true); setError(''); setCategory(category === name ? '' : name) }}>{name}<span>{count}</span></button>)}
            {tag && <button type="button" className="filter-chip is-active" onClick={() => { setLoading(true); setSearchParams({}) }}>#{tag} ×</button>}
          </div>
        </div>

        {loading && <p className="blog-state" role="status">Loading published articles…</p>}
        {!loading && error && <div className="blog-state blog-error" role="alert"><p>Articles aren’t available right now. {error}</p><button type="button" className="text-link" onClick={() => { setLoading(true); setError(''); setRefresh((value) => value + 1) }}>Try again <span>↻</span></button></div>}
        {!loading && !error && !featured && <div className="blog-state blog-empty"><span className="section-kicker">NOTES ARE GATHERING</span><h2>No published articles yet.</h2><p>When an article is ready, it will appear here. Drafts remain private in the admin area.</p></div>}

        {!loading && !error && featured && <>
          <Link className="featured-article" to={`/blog/${featured.slug}`}>
            <div className="featured-art" aria-hidden="true"><span>FIELD<br />NOTES</span><i /><b /><small>TB / {String(featured.category).toUpperCase()}</small></div>
            <div className="featured-copy"><span className="section-kicker">FEATURED ARTICLE · {featured.category}</span><h2>{featured.title}</h2><p className="featured-subtitle">{featured.subtitle || featured.excerpt}</p><p className="article-meta">{formatDate(featured.publishedAt)} <span>·</span> {featured.readingTime} min read <span>·</span> {featured.authorName}</p><span className="article-open">Read article <ArrowUpRight size={15} aria-hidden="true" /></span></div>
          </Link>
          {rest.length > 0 && <div className="article-list"><div className="section-head"><span className="section-kicker">MORE WRITING</span><span className="muted">{articles.length} ARTICLES</span></div>{rest.map((article) => <ArticleRow key={article._id} article={article} />)}</div>}
        </>}
      </section>
    </main>
  )
}

function ArticleRow({ article }) {
  return <Link className="editorial-row" to={`/blog/${article.slug}`}><span className="editorial-date">{formatDate(article.publishedAt)}</span><span className="editorial-main"><span className="article-category">{article.category}</span><strong>{article.title}</strong><small>{article.excerpt}</small></span><span className="editorial-reading">{article.readingTime} min <ArrowUpRight size={15} aria-hidden="true" /></span></Link>
}

export default Blog
