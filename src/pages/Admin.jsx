import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, FilePlus2, ImagePlus, LogOut, Save, Send, Trash2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router'
import { apiRequest, formatDate } from '../lib/api.js'
import { usePageMetadata } from '../lib/usePageMetadata.js'

const emptyArticle = {
  title: '', subtitle: '', slug: '', excerpt: '', category: 'Artificial Intelligence', tags: '',
  content: '', coverImage: '', status: 'draft', metaDescription: '',
}

function Admin() {
  usePageMetadata('Admin', 'Private blog administration area.', true)
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const handleSessionExpired = useCallback(() => { setSession(null); setRefresh((value) => value + 1) }, [])

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/auth/session', { signal: controller.signal })
      .then((result) => setSession(result.admin))
      .catch((error) => { if (error.name !== 'AbortError' && error.status !== 401) setAuthError(error.message) })
      .finally(() => { if (!controller.signal.aborted) setChecking(false) })
    return () => controller.abort()
  }, [refresh])

  async function handleLogin(event) {
    event.preventDefault()
    setAuthError('')
    setSigningIn(true)
    const data = new FormData(event.currentTarget)
    try {
      const result = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email: data.get('email'), password: data.get('password') }) })
      setSession(result.admin)
    } catch (error) { setAuthError(error.message) } finally { setSigningIn(false) }
  }

  async function handleLogout() {
    try { await apiRequest('/auth/logout', { method: 'POST' }) } catch { /* Expired sessions are cleared client-side as well. */ } finally { setSession(null) }
  }

  if (checking) return <main className="admin-shell"><p role="status">Checking admin session…</p></main>
  if (!session) return <AdminLogin onSubmit={handleLogin} error={authError} signingIn={signingIn} />
  return <AdminDashboard admin={session} onLogout={handleLogout} onSessionExpired={handleSessionExpired} />
}

function AdminLogin({ onSubmit, error, signingIn }) {
  return (
    <main className="admin-shell admin-login-wrap">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to portfolio</Link>
      <form className="admin-login" onSubmit={onSubmit}>
        <p className="eyebrow"><i /> PRIVATE AREA / ADMIN</p>
        <h1>Sign in to<br /><em>your workspace.</em></h1>
        <label htmlFor="admin-email">Admin email</label>
        <input id="admin-email" name="email" type="email" autoComplete="username" required />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
        {error && <p className="admin-message error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={signingIn}>{signingIn ? 'Signing in…' : 'Sign in'} <ArrowLeft className="login-arrow" size={15} /></button>
        <p className="form-note">Admin access is configured through server environment variables. No credentials are stored in this page.</p>
      </form>
    </main>
  )
}

function AdminDashboard({ admin, onLogout, onSessionExpired }) {
  const [posts, setPosts] = useState([])
  const [taxonomy, setTaxonomy] = useState({ categories: [], usedCategories: [], tags: [] })
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState(null)
  const [refresh, setRefresh] = useState(0)
  const editRequest = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    async function loadDashboard() {
      try {
        const [postResult, taxonomyResult] = await Promise.all([
          apiRequest('/posts/admin/all', { signal: controller.signal }),
          apiRequest('/posts/admin/taxonomy', { signal: controller.signal }),
        ])
        setPosts(postResult.items)
        setTaxonomy(taxonomyResult)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message)
          if (requestError.status === 401) onSessionExpired()
        }
      } finally { if (!controller.signal.aborted) setLoading(false) }
    }
    loadDashboard()
    return () => controller.abort()
  }, [onSessionExpired, refresh])

  async function editPost(post) {
    const requestId = ++editRequest.current
    setOpeningId(post._id)
    setError('')
    setNotice('')
    try {
      const result = await apiRequest(`/posts/admin/${post._id}`)
      if (requestId !== editRequest.current) return
      setSelected({ ...emptyArticle, ...result.post, tags: Array.isArray(result.post.tags) ? result.post.tags.join(', ') : '' })
    } catch (requestError) {
      if (requestId !== editRequest.current) return
      setError(requestError.message)
      if (requestError.status === 401) onSessionExpired()
    } finally {
      if (requestId === editRequest.current) setOpeningId(null)
    }
  }

  async function deletePost(post) {
    if (!window.confirm(`Delete “${post.title}”? This permanently removes the article.`)) return
    setError('')
    try {
      await apiRequest(`/posts/admin/${post._id}`, { method: 'DELETE' })
      if (selected?._id === post._id) setSelected(null)
      setRefresh((value) => value + 1)
      setNotice('Article deleted.')
    } catch (requestError) { setError(requestError.message); if (requestError.status === 401) onSessionExpired() }
  }

  const publishedCount = posts.filter((post) => post.status === 'published').length
  const draftCount = posts.length - publishedCount

  return (
    <main className="admin-shell">
      <header className="admin-topbar"><Link className="wordmark" to="/">TAMANNA <span>BHALLA</span> <b>/ ADMIN</b></Link><div><span>{admin.email}</span><button className="admin-quiet-button" type="button" onClick={onLogout}><LogOut size={14} /> Sign out</button></div></header>
      <div className="admin-heading"><div><p className="eyebrow"><i /> ADMIN / EDITORIAL DESK</p><h1>Writing, in progress.</h1></div><button className="button button-primary" type="button" onClick={() => { editRequest.current += 1; setOpeningId(null); setSelected({ ...emptyArticle }); setNotice(''); setError('') }}><FilePlus2 size={15} /> New article</button></div>
      <section className="admin-stats" aria-label="Blog overview"><div><span>ALL ARTICLES</span><strong>{posts.length}</strong></div><div><span>PUBLISHED</span><strong>{publishedCount}</strong></div><div><span>DRAFTS</span><strong>{draftCount}</strong></div><div><span>CATEGORIES</span><strong>{taxonomy.usedCategories.length}</strong></div></section>
      {error && <p className="admin-message error" role="alert">{error}</p>}{notice && <p className="admin-message success" role="status">{notice}</p>}
      <div className="admin-layout">
        <section className="admin-list-panel"><div className="admin-panel-heading"><h2>Articles</h2><span>{loading ? 'Loading…' : `${posts.length} total`}</span><button className="admin-quiet-button" type="button" onClick={() => { setLoading(true); setError(''); setRefresh((value) => value + 1) }}>Refresh</button></div>{posts.length === 0 && !loading && !error ? <p className="admin-empty">No articles yet. Create a draft to begin.</p> : posts.map((post) => <article className={selected?._id === post._id ? 'admin-post is-selected' : 'admin-post'} key={post._id}><button className="admin-post-main" type="button" onClick={() => editPost(post)} disabled={openingId === post._id}><span className={`status-dot ${post.status}`} /> <span><strong>{openingId === post._id ? 'Opening…' : post.title}</strong><small>{post.category} · {post.status} · Edited {formatDate(post.updatedAt)}</small></span></button><button className="icon-button" aria-label={`Delete ${post.title}`} type="button" onClick={() => deletePost(post)}><Trash2 size={15} /></button></article>)}</section>
        {selected ? <ArticleEditor key={selected._id || 'new'} article={selected} taxonomy={taxonomy} onSaved={(message) => { setNotice(message); setSelected(null); setRefresh((value) => value + 1) }} onError={setError} onSessionExpired={onSessionExpired} onClose={() => { editRequest.current += 1; setOpeningId(null); setSelected(null) }} /> : openingId ? <p className="admin-empty" role="status">Loading article…</p> : <TaxonomyPanel taxonomy={taxonomy} />}
      </div>
    </main>
  )
}

function TaxonomyPanel({ taxonomy }) {
  return <aside className="taxonomy-panel"><p className="section-kicker">CATEGORIES &amp; TAGS</p><h2>Editorial vocabulary.</h2><p>Choose a category and add tags while editing an article. Categories and tags appear here once used.</p><div><span className="section-kicker">CATEGORIES</span>{taxonomy.usedCategories.length ? taxonomy.usedCategories.map((category) => <span className="taxonomy-value" key={category}>{category}</span>) : <small>None yet</small>}</div><div><span className="section-kicker">TAGS</span>{taxonomy.tags.length ? <div className="taxonomy-tags">{taxonomy.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div> : <small>None yet</small>}</div></aside>
}

function ArticleEditor({ article, taxonomy, onSaved, onError, onSessionExpired, onClose }) {
  const [form, setForm] = useState(article)
  const [slugEdited, setSlugEdited] = useState(Boolean(article.slug))
  const [tab, setTab] = useState('write')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [localError, setLocalError] = useState('')

  function setField(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value }
      if (field === 'title' && !slugEdited) next.slug = value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      return next
    })
    if (field === 'slug') setSlugEdited(true)
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setLocalError('')
    const data = new FormData()
    data.append('image', file)
    try {
      const result = await apiRequest('/uploads', { method: 'POST', body: data })
      setField('coverImage', result.url)
    } catch (uploadError) { setLocalError(uploadError.message); if (uploadError.status === 401) onSessionExpired() } finally { setUploading(false); event.target.value = '' }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const submitter = event.nativeEvent.submitter
    const status = submitter?.value || form.status
    setSaving(true)
    setLocalError('')
    const payload = { ...form, status }
    try {
      const path = form._id ? `/posts/admin/${form._id}` : '/posts/admin'
      await apiRequest(path, { method: form._id ? 'PUT' : 'POST', body: JSON.stringify(payload) })
      onSaved(status === 'published' ? 'Article published.' : 'Draft saved.')
    } catch (saveError) {
      setLocalError(saveError.message)
      onError(saveError.message)
      if (saveError.status === 401) onSessionExpired()
    } finally { setSaving(false) }
  }

  const categoryOptions = [...new Set([...taxonomy.categories, form.category].filter(Boolean))]

  return (
    <form className="editor-panel" onSubmit={handleSubmit}>
      <div className="admin-panel-heading"><div><span className="section-kicker">{form._id ? 'EDIT ARTICLE' : 'NEW ARTICLE'}</span><h2>{form._id ? 'Shape the story.' : 'Start with a thought.'}</h2></div><button className="admin-quiet-button" type="button" onClick={onClose}>Close</button></div>
      <div className="editor-fields">
        <label>Title<input required minLength={4} maxLength={160} value={form.title} onChange={(event) => setField('title', event.target.value)} /></label>
        <label>Subtitle<input maxLength={220} value={form.subtitle} onChange={(event) => setField('subtitle', event.target.value)} /></label>
        <div className="editor-two-col"><label>Slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(event) => setField('slug', event.target.value)} placeholder="article-url-slug" /></label><label>Category<select value={form.category} onChange={(event) => setField('category', event.target.value)}>{categoryOptions.map((category) => <option key={category}>{category}</option>)}</select></label></div>
        <label>Excerpt<textarea required minLength={10} maxLength={360} rows="2" value={form.excerpt} onChange={(event) => setField('excerpt', event.target.value)} /></label>
        <label>Tags <span className="field-hint">Comma-separated</span><input value={form.tags} onChange={(event) => setField('tags', event.target.value)} placeholder="machine learning, notes" /></label>
        <label>Meta description <span className="field-hint">Optional · up to 160 characters</span><input maxLength={160} value={form.metaDescription} onChange={(event) => setField('metaDescription', event.target.value)} /></label>
        <div className="editor-cover-field"><label htmlFor="cover-image-url">Cover image <span className="field-hint">Optional · JPG, PNG, WEBP or GIF · up to 5 MB</span></label><span className="upload-row"><input id="cover-image-url" value={form.coverImage} onChange={(event) => setField('coverImage', event.target.value)} placeholder="Image URL" /><label className="upload-button"><ImagePlus size={15} /> {uploading ? 'Uploading…' : 'Upload'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleUpload} disabled={uploading} /></label></span></div>
        {form.coverImage && <img className="editor-cover-preview" src={form.coverImage} alt="Article cover preview" loading="lazy" decoding="async" />}
        <div className="markdown-editor-heading"><span>Markdown article</span><div role="tablist" aria-label="Markdown editor view"><button type="button" role="tab" aria-selected={tab === 'write'} className={tab === 'write' ? 'is-active' : ''} onClick={() => setTab('write')}>Write</button><button type="button" role="tab" aria-selected={tab === 'preview'} className={tab === 'preview' ? 'is-active' : ''} onClick={() => setTab('preview')}>Preview</button></div></div>
        {tab === 'write' ? <textarea className="markdown-input" required minLength={20} rows="18" value={form.content} onChange={(event) => setField('content', event.target.value)} placeholder={'## Start here\n\nWrite in Markdown. Use fenced code blocks for syntax highlighting.'} /> : <div className="markdown-preview"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{form.content || '*Nothing to preview yet.*'}</ReactMarkdown></div>}
      </div>
      {localError && <p className="admin-message error" role="alert">{localError}</p>}
      <div className="editor-actions"><button className="button" type="submit" name="status" value="draft" disabled={saving}><Save size={15} /> {saving ? 'Saving…' : 'Save draft'}</button><button className="button button-primary" type="submit" name="status" value="published" disabled={saving}><Send size={15} /> {saving ? 'Saving…' : form.status === 'published' ? 'Update & publish' : 'Publish'}</button></div>
    </form>
  )
}

export default Admin
