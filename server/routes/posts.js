import { Router } from 'express'
import Post, { categories, slugify } from '../models/Post.js'
import requireAdmin from '../middleware/requireAdmin.js'

const router = Router()
const editableFields = ['title', 'subtitle', 'slug', 'excerpt', 'category', 'tags', 'content', 'coverImage', 'status', 'metaDescription']

function pickPostFields(body = {}) {
  const fields = Object.fromEntries(editableFields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]))
  if (typeof fields.title === 'string' && !fields.slug) fields.slug = slugify(fields.title)
  if (typeof fields.slug === 'string') fields.slug = slugify(fields.slug)
  if (typeof fields.tags === 'string') fields.tags = fields.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
  if (Array.isArray(fields.tags)) fields.tags = [...new Set(fields.tags.map((tag) => String(tag).trim()).filter(Boolean))].slice(0, 12)
  return fields
}

router.get('/categories', async (_request, response, next) => {
  try {
    const counts = await Post.aggregate([
      { $match: { status: 'published' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    response.json({ categories: categories.map((name) => ({ name, count: counts.find((item) => item._id === name)?.count || 0 })) })
  } catch (error) { next(error) }
})

router.get('/', async (request, response, next) => {
  try {
    const page = Math.min(100000, Math.max(1, Number.parseInt(request.query.page, 10) || 1))
    const limit = Math.min(24, Math.max(1, Number.parseInt(request.query.limit, 10) || 12))
    const filter = { status: 'published' }
    if (categories.includes(request.query.category)) filter.category = request.query.category
    if (request.query.tag) filter.tags = String(request.query.tag).trim().slice(0, 40)
    if (request.query.q) {
      const term = String(request.query.q).trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      if (term) filter.$or = [{ title: new RegExp(term, 'i') }, { excerpt: new RegExp(term, 'i') }, { tags: new RegExp(term, 'i') }]
    }
    const [items, total] = await Promise.all([
      Post.find(filter).select('-content').sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(filter),
    ])
    response.json({ items, total, page, pages: Math.ceil(total / limit) })
  } catch (error) { next(error) }
})

router.get('/admin/all', requireAdmin, async (request, response, next) => {
  try {
    const filter = request.query.status && ['draft', 'published'].includes(request.query.status) ? { status: request.query.status } : {}
    const posts = await Post.find(filter).select('-content').sort({ updatedAt: -1 }).lean()
    response.json({ items: posts })
  } catch (error) { next(error) }
})

router.get('/admin/taxonomy', requireAdmin, async (_request, response, next) => {
  try {
    const [usedCategories, tags] = await Promise.all([Post.distinct('category'), Post.distinct('tags')])
    response.json({ categories, usedCategories, tags: tags.sort((a, b) => a.localeCompare(b)) })
  } catch (error) { next(error) }
})

router.get('/admin/:id', requireAdmin, async (request, response, next) => {
  try {
    const post = await Post.findById(request.params.id).lean()
    if (!post) return response.status(404).json({ error: 'Article not found.' })
    return response.json({ post })
  } catch (error) { next(error) }
})

router.post('/admin', requireAdmin, async (request, response, next) => {
  try {
    const post = await Post.create(pickPostFields(request.body))
    response.status(201).json({ post })
  } catch (error) { next(error) }
})

router.put('/admin/:id', requireAdmin, async (request, response, next) => {
  try {
    const post = await Post.findById(request.params.id)
    if (!post) return response.status(404).json({ error: 'Article not found.' })
    Object.assign(post, pickPostFields(request.body))
    await post.save()
    response.json({ post })
  } catch (error) { next(error) }
})

router.delete('/admin/:id', requireAdmin, async (request, response, next) => {
  try {
    const post = await Post.findByIdAndDelete(request.params.id)
    if (!post) return response.status(404).json({ error: 'Article not found.' })
    response.status(204).end()
  } catch (error) { next(error) }
})

router.get('/:slug', async (request, response, next) => {
  try {
    const post = await Post.findOne({ slug: request.params.slug, status: 'published' }).lean()
    if (!post) return response.status(404).json({ error: 'Article not found.' })
    response.json({ post })
  } catch (error) { next(error) }
})

export default router
