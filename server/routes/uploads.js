import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import requireAdmin from '../middleware/requireAdmin.js'
import { uploadsDirectory } from '../config.js'

const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }
const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, uploadsDirectory),
  filename: (_request, file, callback) => callback(null, `${randomUUID()}${extensions[file.mimetype] || '.img'}`),
})
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!extensions[file.mimetype]) return callback(new Error('Use a JPG, PNG, WEBP, or GIF image.'))
    callback(null, true)
  },
})
const router = Router()

router.post('/', requireAdmin, upload.single('image'), async (request, response, next) => {
  if (!request.file) return response.status(400).json({ error: 'Choose an image to upload.' })
  try {
    const bytes = await readFile(request.file.path)
    const mime = request.file.mimetype
    const valid = mime === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : mime === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        : mime === 'image/gif' ? ['GIF87a', 'GIF89a'].includes(bytes.toString('ascii', 0, 6))
          : mime === 'image/webp' ? bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP'
            : false
    if (!valid) {
      await unlink(request.file.path)
      return response.status(400).json({ error: 'The uploaded file does not match its image type.' })
    }
    return response.status(201).json({ url: `/uploads/${path.basename(request.file.path)}` })
  } catch (error) { return next(error) }
})

export default router
