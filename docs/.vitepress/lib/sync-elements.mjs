// Single source of truth for which DOM elements pair 1:1 with sync-map
// entries. The Kokoro pipeline emits one map entry per narrated AST node
// (remark collects headings, paragraphs, and leaf list items — markdown
// tables and $$ display math parse as plain text and ARE narrated, while
// image-only paragraphs produce no narratable text and get NO entry).
// The DOM side must count the same set or every element after an
// unpaired entry highlights one segment early/late.
//
// Used by StickyAudioPlayer.vue (real DOM) and script/check-audio-sync.mjs
// (linkedom DOM of the built site) — keep them in lockstep here.

export const SYNC_SELECTOR =
  '.vp-doc h1, .vp-doc h2, .vp-doc h3, .vp-doc h4, .vp-doc h5, .vp-doc h6, .vp-doc p, .vp-doc li, .vp-doc table, .vp-doc mjx-container'

export function isSyncElement(el) {
  if (el.tagName === 'LI' && el.querySelector('p')) return false
  if (el.tagName === 'MJX-CONTAINER') {
    // Only standalone display math has its own map entry — inline
    // $x$ inside a paragraph is part of the paragraph's entry.
    if (el.closest('p, li, table, blockquote')) return false
    return !!el.querySelector('math[display="block"]')
  }
  // Media-only elements (a p wrapping just an <img>) never get a map
  // entry — the pipeline drops nodes with no narratable text.
  return !!el.textContent.trim()
}

export function collectSyncElements(root = document) {
  return Array.from(root.querySelectorAll(SYNC_SELECTOR)).filter(isSyncElement)
}
