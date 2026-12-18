import { useEffect } from 'react'

function setMeta(name, content, attribute = 'name') {
  let element = document.querySelector(`meta[${attribute}="${name}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.append(element)
  }
  element.content = content
}

export function usePageMetadata(title, description, noIndex = false, type = 'website', image = '') {
  useEffect(() => {
    const pageTitle = `${title} — Tamanna Bhalla`
    document.title = pageTitle
    setMeta('description', description)
    setMeta('og:title', pageTitle, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:type', type, 'property')
    setMeta('og:url', window.location.href, 'property')
    setMeta('twitter:card', image ? 'summary_large_image' : 'summary', 'name')
    setMeta('twitter:title', pageTitle, 'name')
    setMeta('twitter:description', description, 'name')
    if (image) {
      const imageUrl = new URL(image, window.location.origin).href
      setMeta('og:image', imageUrl, 'property')
      setMeta('twitter:image', imageUrl, 'name')
    } else {
      document.querySelector('meta[property="og:image"]')?.remove()
      document.querySelector('meta[name="twitter:image"]')?.remove()
    }
    setMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow')
    const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin
    if (siteUrl) {
      let canonical = document.querySelector('link[rel="canonical"]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.append(canonical)
      }
      canonical.href = new URL(window.location.pathname, siteUrl).href
      setMeta('og:url', canonical.href, 'property')
    }
  }, [title, description, noIndex, type, image])
}
