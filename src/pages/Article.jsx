import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import 'highlight.js/styles/github-dark-dimmed.css'
import { apiRequest, formatDate } from '../lib/api.js'
import { usePageMetadata } from '../lib/usePageMetadata.js'

function headingSlug(text) {
  return text.toLowerCase().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-')
}

function textContent(children) {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(textContent).join('')
  if (children?.props?.children) return textContent(children.props.children)
  return ''
}

function extractHeadings(markdown = '') {
  let insideCode = false
  return markdown.split('\n').flatMap((line) => {
    if (/^```/.test(line.trim())) insideCode = !insideCode
    if (insideCode) return []
    const match = line.match(/^(#{2,3})\s+(.+)$/)
    if (!match) return []
    const title = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_~]/g, '').trim()
    return [{ title, level: match[1].length, id: headingSlug(title) }]
  })
}

function Article() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [loadedSlug, setLoadedSlug] = useState('')
  usePageMetadata(post?.title || 'Article', post?.metaDescription || post?.excerpt || 'Technical writing and learning notes by Tamanna Bhalla.', false, 'article', post?.coverImage || '')

  useEffect(() => {
    const controller = new AbortController()
    Promise.allSettled([
      apiRequest(`/posts/${encodeURIComponent(slug)}`, { signal: controller.signal }),
      apiRequest('/posts?limit=24', { signal: controller.signal }),
    ]).then(([postResult, listResult]) => {
      if (postResult.status === 'rejected') throw postResult.reason
      setPost(postResult.value.post)
      setArticles(listResult.status === 'fulfilled' ? listResult.value.items : [])
      setError('')
      setLoadedSlug(slug)
    }).catch((requestError) => {
      if (requestError.name !== 'AbortError') {
        setError(requestError.message)
        setLoadedSlug(slug)
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [slug])

  const headings = useMemo(() => extractHeadings(post?.content), [post?.content])
  const articleIndex = articles.findIndex((article) => article.slug === slug)
  const newer = articleIndex > 0 ? articles[articleIndex - 1] : null
  const older = articleIndex >= 0 ? articles[articleIndex + 1] : null
  const related = articles.filter((article) => article.slug !== slug && article.category === post?.category).slice(0, 3)

  if (loading || loadedSlug !== slug) return <main className="wrap article-state" role="status">Loading article…</main>
  if (error || !post) return <main className="wrap article-state"><p className="eyebrow"><i /> ARTICLE / UNAVAILABLE</p><h1>{error ? 'This note could not be loaded.' : 'Article not found.'}</h1><p>{error || 'The article may have been removed or is still a draft.'}</p><Link className="text-link" to="/blog">Back to all articles <span>↗</span></Link></main>

  const MarkdownH2 = ({ children, ...props }) => <h2 id={headingSlug(textContent(children))} {...props}>{children}</h2>
  const MarkdownH3 = ({ children, ...props }) => <h3 id={headingSlug(textContent(children))} {...props}>{children}</h3>

  return (
    <main className="interior-page article-page">
      <header className="article-header wrap">
        <Link className="back-link" to="/blog"><ArrowLeft size={15} aria-hidden="true" /> All articles</Link>
        <div className="article-header-inner">
          <p className="eyebrow"><i /> {post.category.toUpperCase()}</p>
          <h1>{post.title}</h1>
          {post.subtitle && <p className="article-deck">{post.subtitle}</p>}
          <div className="article-byline"><span className="author-monogram">TB</span><span><strong>{post.authorName}</strong><small>{formatDate(post.publishedAt)}</small></span><span className="reading-time"><Clock3 size={14} aria-hidden="true" /> {post.readingTime} min read</span></div>
        </div>
          {post.coverImage && <img className="article-cover" src={post.coverImage} alt="" fetchPriority="high" decoding="async" />}
      </header>

      <div className="wrap article-layout">
        <aside className="article-toc"><span className="section-kicker">ON THIS PAGE</span><nav aria-label="Table of contents">{headings.map((heading) => <a key={heading.id} className={heading.level === 3 ? 'toc-subheading' : ''} href={`#${heading.id}`}>{heading.title}</a>)}</nav></aside>
        <article className="markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={{ h2: MarkdownH2, h3: MarkdownH3 }}>{post.content}</ReactMarkdown>
          {post.tags?.length > 0 && <div className="article-tags">{post.tags.map((tag) => <Link key={tag} to={`/blog?tag=${encodeURIComponent(tag)}`}>#{tag}</Link>)}</div>}
        </article>
      </div>

      <section className="wrap article-navigation" aria-label="Article navigation">
        {older ? <Link to={`/blog/${older.slug}`}><span><ArrowLeft size={14} /> Previous article</span><strong>{older.title}</strong></Link> : <span />}
        {newer ? <Link className="next-article" to={`/blog/${newer.slug}`}><span>Next article <ArrowRight size={14} /></span><strong>{newer.title}</strong></Link> : <span />}
      </section>
      {related.length > 0 && <section className="wrap related-articles"><div className="section-head"><span className="section-kicker">KEEP READING</span><span className="muted">MORE IN {post.category.toUpperCase()}</span></div>{related.map((article) => <Link key={article.slug} className="editorial-row" to={`/blog/${article.slug}`}><span className="editorial-main"><span className="article-category">{article.category}</span><strong>{article.title}</strong><small>{article.excerpt}</small></span><span className="editorial-reading">{article.readingTime} min <ArrowRight size={15} /></span></Link>)}</section>}
    </main>
  )
}

export default Article
