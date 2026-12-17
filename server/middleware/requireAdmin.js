import jwt from 'jsonwebtoken'

export default function requireAdmin(request, response, next) {
  const token = request.cookies?.portfolio_session
  if (!token) return response.status(401).json({ error: 'Authentication required.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    request.adminId = payload.sub
    next()
  } catch {
    response.clearCookie('portfolio_session')
    return response.status(401).json({ error: 'Your session has expired. Please sign in again.' })
  }
}
