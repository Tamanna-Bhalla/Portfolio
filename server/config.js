import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
export const rootDirectory = path.resolve(serverDirectory, '..')
export const uploadsDirectory = process.env.UPLOAD_DIR
  ? path.resolve(rootDirectory, process.env.UPLOAD_DIR)
  : path.join(serverDirectory, 'uploads')
