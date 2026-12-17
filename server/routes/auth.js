import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import Admin from '../models/Admin.js'
import requireAdmin from '../middleware/requireAdmin.js'

const router = Router()
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' } })
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: 8 * 60 * 60 * 1000,
})

router.post('/login', loginLimiter, async (request, response, next) => {
  try {
    const email = String(request.body.email || '').trim().toLowerCase()
    const password = String(request.body.password || '')
    if (email.length > 254 || password.length > 1024) return response.status(401).json({ error: 'Email or password is incorrect.' })
    const admin = await Admin.findOne({ email }).select('+passwordHash')
    const matches = admin && await bcrypt.compare(password, admin.passwordHash)
    if (!matches) return response.status(401).json({ error: 'Email or password is incorrect.' })

    const token = jwt.sign({ sub: String(admin._id) }, process.env.JWT_SECRET, { expiresIn: '8h' })
    response.cookie('portfolio_session', token, cookieOptions())
    return response.json({ admin: { email: admin.email } })
  } catch (error) {
    return next(error)
  }
})

router.post('/logout', (_request, response) => {
  const options = cookieOptions()
  delete options.maxAge
  response.clearCookie('portfolio_session', options)
  response.status(204).end()
})

router.get('/session', requireAdmin, async (request, response, next) => {
  try {
    const admin = await Admin.findById(request.adminId).select('email')
    if (!admin) return response.status(401).json({ error: 'Administrator account not found.' })
    return response.json({ admin: { email: admin.email } })
  } catch (error) {
    return next(error)
  }
})

export default router
