<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps({
  audioSrc: String
})

const audioRef = ref(null)
const wrapperRef = ref(null)
// Collapsed by default: a "Listen" chip expands into the playback
// controller on first click (user gesture also licenses autoplay).
const isListening = ref(false)
const startListening = async () => {
  isListening.value = true
  await nextTick()
  audioRef.value?.play().catch(() => {})
}
let animationFrameId = null
let isMounted = true

// --- NEW: Scroll State & FAB Logic ---
const isAutoScrollActive = ref(true)
const showScrollTop = ref(false)
let isSystemScroll = false
let scrollTimeout = null

const handleScroll = () => {
  // Show "Return to top" if scrolled down more than 300px
  showScrollTop.value = window.scrollY > 300

  // If user scrolls manually while playing, suspend auto-scroll
  if (!isSystemScroll && audioRef.value && !audioRef.value.paused) {
    isAutoScrollActive.value = false
  }
}

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const syncToAudio = () => {
  isAutoScrollActive.value = true
  const currentActive = document.querySelector('.sync-text.active')
  if (currentActive) {
    isSystemScroll = true
    const offsetHeight = 150
    const elementPosition = currentActive.getBoundingClientRect().top + window.pageYOffset
    window.scrollTo({
      top: elementPosition - offsetHeight,
      behavior: 'smooth'
    })
    
    clearTimeout(scrollTimeout)
    scrollTimeout = setTimeout(() => {
      isSystemScroll = false
    }, 800)
  }
}
// -------------------------------------

onMounted(async () => {
  isMounted = true
  window.addEventListener('scroll', handleScroll, { passive: true })

  if (!audioRef.value || !wrapperRef.value) return

  // Polling function to wait for VitePress to render the LocalNav across route changes
  let injectAttempts = 0
  const injectPlayer = () => {
    if (!isMounted) return
    const localNavContainer = document.querySelector('.VPLocalNav .container')
    // layout:home has no LocalNav banner — the hero action row is the
    // fallback host so the chip still lands above the fold.
    const heroActions = document.querySelector('.VPHero .actions')
    // Doc pages with no h2+ outline get no LocalNav either — dock the
    // chip in its own sticky bar at the top of the content instead of
    // leaving it inline mid-article.
    const docContainer = document.querySelector('.VPDoc .content-container')

    if (localNavContainer) {
      const existingWrappers = localNavContainer.querySelectorAll('.embedded-audio-wrapper')
      existingWrappers.forEach(el => el.remove())
      wrapperRef.value.classList.remove('in-hero', 'in-doc')
      localNavContainer.appendChild(wrapperRef.value)
    } else if (heroActions) {
      // First child of the (wrapping) .actions flex at flex-basis:100%
      // renders as its own centered row above the CTAs — inheriting the
      // actions row's designed gap to the tagline and its row-gap to
      // the buttons, instead of hugging the tagline.
      heroActions.querySelectorAll('.embedded-audio-wrapper').forEach(el => el.remove())
      wrapperRef.value.classList.remove('in-doc')
      wrapperRef.value.classList.add('in-hero')
      heroActions.prepend(wrapperRef.value)
    } else if (docContainer) {
      wrapperRef.value.classList.remove('in-hero')
      wrapperRef.value.classList.add('in-doc')
      docContainer.prepend(wrapperRef.value)
    } else if (injectAttempts < 100) {
      // Retry injection up to 100 times (max 5 seconds) if the nav isn't in the DOM yet
      injectAttempts++
      setTimeout(injectPlayer, 50)
    }
  }
  
  injectPlayer()

  // Sync maps are keyed by the mp3's flat basename — pages sharing a
  // filename (the two ontology.md files) disambiguate via the audio:
  // frontmatter, not the URL, so derive the map name from audioSrc.
  const audioName = props.audioSrc.split('/').pop().replace(/\.mp3$/, '')

  try {
    const response = await fetch(withBase(`/audio/sync-maps/${audioName}.json`))
    // Dev server falls back to HTML for missing files (200 + text/html);
    // sync maps are generated artifacts, so absence is expected locally.
    const isJson = response.headers.get('content-type')?.includes('application/json')
    if (!response.ok || !isJson || !isMounted) {
      if (response.ok && !isJson) {
        console.warn(`No sync map for "${audioName}" — run npm run generate-audio to enable narration sync`)
      }
      return
    }
    const syncMap = await response.json()

    // The map carries one entry per narrated AST node — which includes
    // markdown tables and $$ display math (both parse as plain text in
    // remark). The DOM selector must count the same set or every element
    // after an unpaired entry highlights one segment early.
    const rawElements = document.querySelectorAll('.vp-doc h1, .vp-doc h2, .vp-doc h3, .vp-doc p, .vp-doc li, .vp-doc table, .vp-doc mjx-container')
    const contentElements = Array.from(rawElements).filter(el => {
      if (el.tagName === 'LI' && el.querySelector('p')) {
        return false
      }
      if (el.tagName === 'MJX-CONTAINER') {
        // Only standalone display math has its own map entry — inline
        // $x$ inside a paragraph is part of the paragraph's entry.
        if (el.closest('p, li, table, blockquote')) return false
        return !!el.querySelector('math[display="block"]')
      }
      // Media-only elements (a p wrapping just an <img>) never get a map
      // entry — the pipeline drops nodes with no narratable text.
      if (!el.textContent.trim()) return false
      return true
    })
    
    contentElements.forEach((el, index) => {
      if (syncMap[index]) {
        el.classList.add('sync-text')
        el.dataset.start = syncMap[index].start
        el.dataset.end = syncMap[index].end
      }
    })

    const syncSpans = document.querySelectorAll(".sync-text")
    let currentActiveElement = null

    const syncText = () => {
      if (!isMounted || !audioRef.value || audioRef.value.paused) return
      
      const currentTime = audioRef.value.currentTime
      let foundActive = false

      syncSpans.forEach(el => {
        const start = parseFloat(el.dataset.start)
        const end = parseFloat(el.dataset.end)
        
        if (currentTime >= start && currentTime < end) {
          foundActive = true
          if (currentActiveElement !== el) {
            if (currentActiveElement) currentActiveElement.classList.remove('active')
            el.classList.add('active')
            currentActiveElement = el
            
            // --- UPDATED: Only auto-scroll if active ---
            if (isAutoScrollActive.value) {
              isSystemScroll = true
              const offsetHeight = 150 
              const elementPosition = el.getBoundingClientRect().top + window.pageYOffset
              window.scrollTo({
                top: elementPosition - offsetHeight,
                behavior: 'smooth'
              })
              
              clearTimeout(scrollTimeout)
              scrollTimeout = setTimeout(() => {
                isSystemScroll = false
              }, 800)
            }
            // ------------------------------------------
          }
        }
      })

      if (!foundActive && currentActiveElement) {
        currentActiveElement.classList.remove('active')
        currentActiveElement = null
      }

      animationFrameId = requestAnimationFrame(syncText)
    }

    const handlePlay = () => {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = requestAnimationFrame(syncText)
    }

    if (audioRef.value) {
      audioRef.value.addEventListener("play", handlePlay)
    }
    
    syncSpans.forEach(el => {
      el.style.cursor = 'pointer'
      el.addEventListener('click', () => {
        if (audioRef.value) {
          // If the user manually clicks a paragraph, we assume they want to sync
          isAutoScrollActive.value = true 
          audioRef.value.currentTime = parseFloat(el.dataset.start)
          audioRef.value.play()
        }
      })
    })

  } catch (err) {
    console.error("Failed to load sync map:", err)
  }
})

onUnmounted(() => {
  isMounted = false
  window.removeEventListener('scroll', handleScroll)
  clearTimeout(scrollTimeout)

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  if (audioRef.value) {
    audioRef.value.pause()
  }
  if (wrapperRef.value && wrapperRef.value.parentNode) {
    wrapperRef.value.parentNode.removeChild(wrapperRef.value)
  }
})
</script>

<template>
  <!-- Audio injector: collapsed "Listen" chip -> full controller -->
  <div ref="wrapperRef" class="embedded-audio-wrapper" v-if="audioSrc">
    <button
      v-show="!isListening"
      class="listen-btn"
      @click="startListening"
      aria-label="Listen to a narrated reading of this page"
      title="Listen — narrated audio for this page"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <!-- ear with signal arcs (material "hearing") -->
        <path d="M17 20c-.29 0-.56-.06-.76-.15-.71-.37-1.21-.88-1.71-2.38-.51-1.56-1.47-2.29-2.39-3-.79-.62-1.61-1.24-2.32-2.53C9.29 10.48 9 9.3 9 8c0-2.8 2.2-5 5-5s5 2.2 5 5h2c0-3.93-3.07-7-7-7S7 4.07 7 8c0 1.26.38 2.65 1.07 3.9.91 1.65 1.98 2.48 2.85 3.15.81.62 1.39 1.07 1.71 2.05.6 1.82 1.37 2.84 2.73 3.55.51.23 1.07.35 1.64.35 2.21 0 4-1.79 4-4h-2c0 1.1-.9 2-2 2zM7.64 2.64 6.22 1.22C4.23 3.21 3 5.96 3 9s1.23 5.79 3.22 7.78l1.41-1.41C6.01 13.74 5 11.49 5 9s1.01-4.74 2.64-6.36zM11.5 9c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5-1.12-2.5-2.5-2.5-2.5 1.12-2.5 2.5z"/>
      </svg>
      <span>Listen</span>
    </button>
    <audio v-show="isListening" ref="audioRef" controls preload="metadata">
      <source :src="withBase(audioSrc)" type="audio/mpeg">
    </audio>
  </div>

  <!-- New Floating Controls -->
  <div class="floating-controls">
    <transition name="fade-slide">
      <button 
        v-if="!isAutoScrollActive && audioRef && !audioRef.paused" 
        @click="syncToAudio" 
        class="fab sync-fab"
        title="Sync to Audio"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="17 8 12 3 7 8"></polyline>
          <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
        Sync Audio
      </button>
    </transition>

    <transition name="fade-slide">
      <button 
        v-if="showScrollTop" 
        @click="scrollToTop" 
        class="fab top-fab"
        title="Scroll to Top"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </button>
    </transition>
  </div>
</template>

<style scoped>
/* Original Styles */
.embedded-audio-wrapper {
  display: flex;
  align-items: center;
  margin-left: auto;
  max-width: 380px;
  width: 100%;
  height: 32px;
  padding: 0 4px;
  background: transparent;
  border: none;
  box-shadow: none;
}

.embedded-audio-wrapper audio {
  width: 100%;
  height: 28px;
  outline: none;
}

.listen-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  padding: 4px 12px;
  border: 1px solid var(--vp-c-brand-2);
  border-radius: 999px;
  /* Opaque surface — a translucent chip reads as noise, not a button. */
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
  animation: listen-chip-glow 3s infinite cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* Breathing bright-leaf halo, always on at rest. Brand-2 (#3a7533) is
   too dark to glow on a light page — it reads as a shadow — so the halo
   uses a vivid green regardless of theme. */
@keyframes listen-chip-glow {
  0%, 100% {
    box-shadow:
      0 0 10px 2px rgba(74, 222, 128, 0.65),
      0 0 28px 6px rgba(74, 222, 128, 0.40),
      0 0 60px 12px rgba(74, 222, 128, 0.22);
  }
  50% {
    box-shadow:
      0 0 16px 4px rgba(74, 222, 128, 0.9),
      0 0 44px 10px rgba(74, 222, 128, 0.60),
      0 0 90px 20px rgba(74, 222, 128, 0.35);
  }
}

.listen-btn:hover {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-default-soft);
  animation: none;
  box-shadow:
    0 0 18px 4px rgba(74, 222, 128, 0.95),
    0 0 50px 12px rgba(74, 222, 128, 0.65),
    0 0 100px 24px rgba(74, 222, 128, 0.40);
}

/* Injected as the first child of the hero .actions flex on layout:home —
   flex-basis:100% makes it a full-width centered row above the CTAs. */
.embedded-audio-wrapper.in-hero {
  flex-basis: 100%;
  width: auto;
  max-width: none;
  margin: 0 0 4px;
  height: auto;
  justify-content: center;
}

.in-hero .listen-btn {
  margin-left: 0;
  padding: 8px 18px;
  font-size: 14px;
  height: 40px;
}

.in-hero audio {
  width: 320px;
  height: 40px;
}

/* Standalone bar for doc pages with no outline — replaces the missing
   LocalNav row, sticky under the main nav like the real one. */
.embedded-audio-wrapper.in-doc {
  position: sticky;
  top: var(--vp-nav-height);
  z-index: 10;
  width: auto;
  max-width: none;
  height: auto;
  margin: 0 0 24px;
  padding: 8px 0;
  background: var(--vp-c-bg);
  border-bottom: 1px solid var(--vp-c-divider);
}

/* New Floating Controls Styles */
.floating-controls {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  z-index: 100;
  align-items: flex-end;
}

/* Mobile-specific adjustments for iOS Safari */
@media (max-width: 768px) {
  .floating-controls {
    /* Pushes the buttons up 5rem + the height of the iPhone gesture bar */
    bottom: calc(5rem + env(safe-area-inset-bottom));
    right: 1rem; /* Brings it slightly closer to the edge to save horizontal space */
  }
}

.fab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background-color: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 0.75rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.875rem;
  font-weight: 500;
}

.fab:hover {
  background-color: var(--vp-c-default-soft);
  color: var(--vp-c-brand);
  border-color: var(--vp-c-brand);
  transform: translateY(-2px);
}

.sync-fab {
  padding: 0.5rem 1rem 0.5rem 0.75rem;
}

.top-fab {
  padding: 0.75rem;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(15px);
}
</style>
