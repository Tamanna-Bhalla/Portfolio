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

export function usePageMetadata(title, description, noIndex = false) {
  useEffect(() => {
    const pageTitle = `${title} — Tamanna Bhalla`
    document.title = pageTitle
    setMeta('description', description)
    setMeta('og:title', pageTitle, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:type', 'website', 'property')
    setMeta('og:url', window.location.href, 'property')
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
    }
  }, [title, description, noIndex])
}
