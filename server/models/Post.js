import mongoose from 'mongoose'

const categories = [
  'Artificial Intelligence',
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'DSA',
  'Web Development',
  'Computer Science',
]

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 4, maxlength: 160 },
  subtitle: { type: String, trim: true, maxlength: 220, default: '' },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  excerpt: { type: String, required: true, trim: true, minlength: 10, maxlength: 360 },
  authorName: { type: String, trim: true, default: 'Tamanna Bhalla' },
  category: { type: String, required: true, enum: categories },
  tags: {
    type: [{ type: String, trim: true, maxlength: 40 }],
    default: [],
    validate: { validator: (tags) => tags.length <= 12, message: 'An article can have at most 12 tags.' },
  },
  content: { type: String, required: true, minlength: 20, maxlength: 500000 },
  coverImage: {
    type: String,
    default: '',
    trim: true,
    maxlength: 1000,
    validate: {
      validator: (value) => !value || value.startsWith('/uploads/') || /^https:\/\//i.test(value),
      message: 'Cover images must use an /uploads/ path or an HTTPS URL.',
    },
  },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  readingTime: { type: Number, default: 1 },
  publishedAt: { type: Date, default: null },
  metaDescription: { type: String, trim: true, maxlength: 160, default: '' },
}, { timestamps: true, bufferCommands: false })

PostSchema.pre('validate', function preparePost() {
  if (!this.slug && this.title) this.slug = slugify(this.title)
  if (this.content) this.readingTime = Math.max(1, Math.ceil(this.content.trim().split(/\s+/).length / 220))
  if (this.status === 'published' && !this.publishedAt) this.publishedAt = new Date()
  if (this.status === 'draft') this.publishedAt = null
})

PostSchema.index({ status: 1, publishedAt: -1 })
PostSchema.index({ title: 'text', excerpt: 'text', tags: 'text' })

export { categories, slugify }
export default mongoose.model('Post', PostSchema)
