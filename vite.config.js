import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { GoogleGenAI } from '@google/genai'
import { products } from './src/data/products.js'

const maxPhotoBytes = 8 * 1024 * 1024
const maxRequestBytes = 12 * 1024 * 1024
const allowedPhotoTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

function productImageError(message) {
  return Object.assign(new Error(message), { kind: 'product-image' })
}

function respond(response, status, body) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.end(JSON.stringify(body))
}

async function readJsonBody(request) {
  if (!request.headers['content-type']?.includes('application/json')) {
    const error = new Error('Send a JSON request.')
    error.statusCode = 415
    throw error
  }

  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > maxRequestBytes) {
      const error = new Error('Request is too large. Choose a smaller photo.')
      error.statusCode = 413
      throw error
    }
    chunks.push(chunk)
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    const error = new Error('The request body is not valid JSON.')
    error.statusCode = 400
    throw error
  }
}

function parsePhotoDataUrl(value) {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value || '')
  if (!match || !allowedPhotoTypes.has(match[1])) {
    const error = new Error('Choose a JPG, PNG, or WebP photo.')
    error.statusCode = 400
    throw error
  }

  const bytes = Buffer.from(match[2], 'base64')
  if (bytes.length > maxPhotoBytes) {
    const error = new Error('Choose an image smaller than 8 MB.')
    error.statusCode = 413
    throw error
  }

  return { mimeType: match[1], data: bytes.toString('base64') }
}

async function getProductImage(product) {
  const imageUrl = new URL(product.image)
  if (imageUrl.protocol !== 'https:' || imageUrl.hostname !== 'images.unsplash.com') {
    throw productImageError('The selected product image is not available for virtual try-on.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    let response
    try {
      response = await fetch(imageUrl, { signal: controller.signal, redirect: 'error' })
    } catch {
      throw productImageError('Could not load the selected product image. Check your internet connection and try again.')
    }
    if (!response.ok) throw productImageError('Could not load the selected product image.')

    const mimeType = response.headers.get('content-type')?.split(';')[0]
    if (!mimeType || !allowedPhotoTypes.has(mimeType)) {
      throw productImageError('The selected product image has an unsupported format.')
    }
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > maxPhotoBytes) throw productImageError('The selected product image is too large.')
    return { mimeType, data: bytes.toString('base64') }
  } finally {
    clearTimeout(timeout)
  }
}

function geminiErrorMessage(error) {
  const status = Number(error?.status || error?.code)
  if (status === 401 || status === 403) return 'Gemini rejected the API key. Check GEMINI_API_KEY in your local environment.'
  if (status === 429) return 'Gemini API quota or rate limit reached. Try again later.'
  if (status >= 500) return 'Gemini is temporarily unavailable. Try again in a moment.'
  return 'Gemini could not complete this request. Check the image and try again.'
}

function geminiApi() {
  const apiKey = process.env.GEMINI_API_KEY || loadEnv('development', process.cwd(), '').GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenAI({ apiKey })
}

function geminiMiddleware() {
  return async (request, response, next) => {
    const path = new URL(request.url, 'http://localhost').pathname
    if (path !== '/api/gemini/try-on' && path !== '/api/gemini/chat') return next()
    if (request.method !== 'POST') return respond(response, 405, { error: 'Use POST for Gemini requests.' })

    const ai = geminiApi()
    if (!ai) return respond(response, 503, { error: 'Gemini is not configured. Add GEMINI_API_KEY to a .env.local file in the project folder, then restart the dev server.' })

    try {
      const body = await readJsonBody(request)
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return respond(response, 400, { error: 'Send a valid JSON object.' })
      }
      if (path === '/api/gemini/try-on') {
        const photo = parsePhotoDataUrl(body.photo)
        const product = products.find(item => item.id === body.productId)
        if (!product) return respond(response, 400, { error: 'Choose a valid product.' })

        const garment = await getProductImage(product)
        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: [{
            parts: [
              { text: `Create a photorealistic virtual try-on by editing the PERSON PHOTO to wear the exact garment shown in the GARMENT REFERENCE. Use the person from the first image, not the model in the product image. Preserve the person's identity, face, hair, body shape, pose, skin tone, and photo background. Replace only the clothing, fitting it naturally and preserving the garment's color, cut, pattern, and details. Return one realistic edited image, not a collage or a description. Product: ${product.name}. Description: ${product.description}` },
              { inlineData: { mimeType: photo.mimeType, data: photo.data } },
              { inlineData: { mimeType: garment.mimeType, data: garment.data } },
            ],
          }],
          config: { responseModalities: ['IMAGE', 'TEXT'] },
        })

        const imagePart = result.candidates?.flatMap(candidate => candidate.content?.parts || [])
          .find(part => part.inlineData?.data)
        if (!imagePart) return respond(response, 502, { error: 'Gemini returned no generated image. Try a clear, full-body photo and run the try-on again.' })
        return respond(response, 200, {
          image: `data:${imagePart.inlineData.mimeType || 'image/png'};base64,${imagePart.inlineData.data}`,
        })
      }

      const message = typeof body.message === 'string' ? body.message.trim() : ''
      if (!message || message.length > 2000) {
        return respond(response, 400, { error: 'Enter a message of 1–2,000 characters.' })
      }
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are Style Center's shopping assistant. Give concise, helpful outfit and product advice. Products: ${products.map(item => `${item.name} (${item.audience}, ${item.category}, ${item.colors.join('/')}, ₹${item.price})`).join('; ')}\n\nCustomer: ${message}`,
      })
      if (!result.text) return respond(response, 502, { error: 'Gemini returned an empty reply. Please try again.' })
      return respond(response, 200, { reply: result.text })
    } catch (error) {
      if (error.statusCode) return respond(response, error.statusCode, { error: error.message })
      if (error.kind === 'product-image') return respond(response, 502, { error: error.message })
      return respond(response, 502, { error: geminiErrorMessage(error) })
    }
  }
}

function geminiPlugin() {
  return {
    name: 'style-center-gemini-api',
    configureServer(server) {
      server.middlewares.use(geminiMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(geminiMiddleware())
    },
  }
}

export default defineConfig({
  base: '/DemoWeb/',
  plugins: [react(), geminiPlugin()],
  server: { host: '127.0.0.1' },
})
