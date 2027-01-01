import { defineConfig } from 'vitepress'
import { createRequire } from 'module'
import mathjax3 from 'markdown-it-mathjax3'

const pkg = createRequire(import.meta.url)('../../package.json')

// Short share URLs: stub .md files at docs/ root whose frontmatter
// carries `redirect: /canonical-path` plus a meta-refresh `head` entry.
// They emit at /<stubname> and bounce to the canonical long URL, so
// internal links keep pointing at the real paths while external shares
// can use /paper5-style links. The walk below skips any page marked
// `redirect:` so stubs never join the reading order or footer chain.

// One sequence drives two surfaces: the navbar folds it into
// dropdowns, and transformPageData turns it into prev/next footers —
// so reading order and navigation order can never diverge again.
const readingOrder = [
  { text: 'Planck Field', link: '/field' },
  { text: 'Theory', link: '/theory' },
  { text: 'Paradoxes', link: '/paradox' },
  { text: 'Quantum Floor', link: '/paradox/quantum' },
  { text: 'Relativistic Horizon', link: '/paradox/relativistic' },
  { text: 'Macro-Scale', link: '/paradox/macro' },
  { text: 'Abstract Illusions', link: '/paradox/abstract' },
  { text: 'Source', link: '/source' },
  { text: 'Math', link: '/math' },
  { text: 'Interface', link: '/interface' },
  { text: 'Vanguard', link: '/vanguard' },

  { text: 'Interference', link: '/interference' },
  { text: 'Theory→Wind Tunnel I', link: '/interference/essays/theory-to-wind-tunnel-1' },
  { text: 'Theory→Wind Tunnel II', link: '/interference/essays/theory-to-wind-tunnel-2' },
  { text: 'Theory→Wind Tunnel III', link: '/interference/essays/theory-to-wind-tunnel-3' },
  { text: 'The Cost of Remembering', link: '/interference/essays/cost-of-remembering' },
  { text: 'The Price of a Fact', link: '/interference/essays/price-of-a-fact' },
  { text: 'The Infinite Logbook in the Garage', link: '/interference/essays/infinite-logbook' },
  { text: 'Friction Substrate', link: '/interference/archive/meso-monograph' },
  { text: 'Substrate Ontology', link: '/interference/ontology' },
  { text: 'Roadmap', link: '/interference/roadmap' },
  { text: 'Moore26 Substrate', link: '/moore26-substrate' },
  { text: 'Moore26 Tour', link: '/moore26-tour' },
  { text: 'Moore26 Findings (technical)', link: '/interference/archive/moore26-findings' },
  { text: 'Moore26 Constants', link: '/moore26-constants' },
  { text: 'Moore26 Calibration', link: '/moore26-calibration' },
  { text: 'Moore26 Targets', link: '/moore26-targets' },
  { text: 'Moore26 Contexts', link: '/moore26-contexts' },
  { text: 'Transaction Ledger', link: '/transaction-ledger' },
  { text: 'Field Guide', link: '/field-guide' },
  { text: 'Paper I — Lattice Ledger', link: '/moore26-paper1' },
  { text: 'Paper II — The Second Sheet', link: '/bravais-paper2' },
  { text: 'Paper III — The Measurement Floor', link: '/bravais-paper3' },
  { text: 'Paper IV — The Closed 36-Byte Loop', link: '/bravais-paper4' },
  { text: 'Paper V — The 384-Byte Counterexample', link: '/weyl-paper5' },
  { text: 'rel-link-1 Checkpoint', link: '/rel-link-1-findings' },
  { text: 'bravais Findings (v2)', link: '/bravais-findings' },
  { text: 'bravais3 Findings (v3)', link: '/bravais3-findings' },
  { text: 'weyl Findings (v4)', link: '/weyl-findings' },
  { text: 'weyl Tour (v4)', link: '/weyl-tour' },
  { text: 'weyl Bounds Audit', link: '/weyl-bounds' },
  { text: 'Descriptor Spec (clean-room)', link: '/contractive-descriptor' },
  { text: 'W37 Exchange Spec', link: '/w37-exchange' },
  { text: 'Engineering Patterns', link: '/engineering-patterns' },
  { text: 'Nature → Substrate', link: '/nature-translation' },

  { text: 'Build & Validate', link: '/interference/reproduce' },
  { text: 'Methodology', link: '/interference/archive/methodology' },
  { text: 'Frontier', link: '/interference/archive/frontier' },
  { text: 'Audits', link: '/interference/archive/audits' },
  { text: 'Redactions', link: '/interference/archive/redactions' },
  { text: 'Collider Matrix', link: '/interference/archive/collider' },
  { text: 'Why Simulate', link: '/interference/usefulness' },

  { text: 'Audiocast', link: '/interference/sessions' },
  { text: 'Intent', link: '/intent' },
  // — engine archive: the retired substrates stay linked as
  // provenance, below the current engine's record
  { text: 'Moore26 Campaigns', link: '/interference/archive/moore26-findings-legacy' },
  { text: 'Moore26 Chirality–Bell', link: '/interference/archive/moore26-findings-chirality-bell' },
  { text: 'Moore26 Scattering–Spin', link: '/interference/archive/moore26-findings-scattering-spin' },
  { text: 'Moore26 Descriptors–Contact', link: '/interference/archive/moore26-findings-desc-contact' },
  { text: 'Clock Program', link: '/interference/archive/clock-program' },
  { text: 'Meso Bridge', link: '/interference/archive/meso-bridge' },
  { text: 'qi3 Findings', link: '/interference/archive/qi3-findings' },
  { text: 'qi3 Design', link: '/interference/archive/qi3-design' },
  { text: 'qi3 Overview', link: '/interference/archive/qi3' },
  { text: 'qi3 Method', link: '/interference/archive/qi3-method' },
  { text: 'qi3 Summary', link: '/interference/archive/qi3-summary' },
  { text: 'link3 Report', link: '/interference/archive/link3-substrate-report' },
  { text: 'FCC Substrate', link: '/interference/archive/fcc-substrate' },
  { text: 'Knot Primer', link: '/interference/archive/knot-primer' },
  { text: 'Identification Bridge', link: '/interference/archive/identification' },
  { text: 'Archive Ontology', link: '/interference/archive/ontology' },

  // — external-source analysis shelf: analyses of library papers,
  // each ending in a Substrate mappings section
  { text: 'Flexoelectricity', link: '/interference/archive/flexoelectricity' },
  { text: "Dirac's Zig-Zag", link: '/refs/dirac-zigzag' },
  { text: 'Electron Spin', link: '/refs/electron-spin' },
  { text: 'Flavour Physics', link: '/refs/flavour-physics' },
  { text: 'Maxwell Equations', link: '/refs/maxwell-equations' },
  { text: 'Vinen Turbulence', link: '/refs/vinen-turbulence' },
  { text: 'Visualizing the Neutrino', link: '/refs/visualizing-the-neutrino' },
  { text: 'Visualizing the Nucleus', link: '/refs/visualizing-the-nucleus' },
  { text: 'Visualizing the Proton', link: '/refs/visualizing-the-proton' },
  { text: 'What Is Mass?', link: '/refs/what-is-mass' }
]

// The instrument demos are deliberately OUT of the footer chain — they
// render as full-canvas simulators with no prose/footer flow, so a
// prev/next step that lands on one dead-ends the walk. They stay
// reachable through the navbar Instruments dropdown.
const CHAIN_EXCLUDE = new Set([
  'cascade-demo.md',
  'belt-demo.md',
  'belt3-demo.md',
  'ember-demo.md',
  'mill-demo.md',
  'loom-demo.md',
  'hopfion-zoo.md',
  'flux-demo.md',
  'wake-demo.md',
  'index.md',
])

// Guard the chain: transformPageData resolves links via findIndex (FIRST
// match wins), so a duplicate link silently loops prev/next — /moore26-tour
// appeared twice and produced a 3-page cycle. And any docs/*.md not listed
// here (or whitelisted above) is invisible to the footer path — fail loudly
// on both.
{
  const seen = new Set()
  for (const { link } of readingOrder) {
    if (seen.has(link)) throw new Error(`readingOrder duplicate link: ${link}`)
    seen.add(link)
  }
  const { readdirSync, readFileSync, statSync } = createRequire(import.meta.url)('fs')
  const { join, dirname } = createRequire(import.meta.url)('path')
  const { fileURLToPath } = createRequire(import.meta.url)('url')
  const DOCS = dirname(dirname(fileURLToPath(import.meta.url))) // repo docs/
  const skip = (rel) => rel.startsWith('public') || rel.startsWith('.vitepress')
  const walk = (d, out = []) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name)
      const rel = p.slice(DOCS.length + 1).replace(/\\/g, '/')
      if (skip(rel)) continue
      if (statSync(p).isDirectory()) walk(p, out)
      else if (name.endsWith('.md') && !CHAIN_EXCLUDE.has(name)) out.push(rel)
    }
    return out
  }
  for (const rel of walk(DOCS)) {
    if (/^redirect:/m.test(readFileSync(`${DOCS}/${rel}`, 'utf8').slice(0, 800)))
      continue
    const route = '/' + rel.slice(0, -3).replace(/\/index$/, '')
    if (!seen.has(route))
      throw new Error(`page missing from readingOrder: ${rel} (route ${route})`)
  }
}

const paradoxItems = [
  { text: 'Overview', link: '/paradox' },
  { text: 'Quantum Floor', link: '/paradox/quantum' },
  { text: 'Relativistic Horizon', link: '/paradox/relativistic' },
  { text: 'Macro-Scale', link: '/paradox/macro' },
  { text: 'Abstract Illusions', link: '/paradox/abstract' }
]

const theoryItems = [
  { text: 'Overview', link: '/theory' },
  { text: 'Paradoxes', link: '/paradox', items: paradoxItems },
  { text: 'Source', link: '/source' },
  { text: 'Math', link: '/math' },
  { text: 'Interface', link: '/interface' },
  { text: 'Vanguard', link: '/vanguard' }
]

const interferenceItems = [
  { text: 'Overview', link: '/interference' },
  { text: 'Essays', items: [
    { text: 'Part I — Letting the Machine Talk Back', link: '/interference/essays/theory-to-wind-tunnel-1' },
    { text: 'Part II — Waves, Entanglement & Time', link: '/interference/essays/theory-to-wind-tunnel-2' },
    { text: 'Part III — What the Boundaries Taught Us', link: '/interference/essays/theory-to-wind-tunnel-3' },
    { text: 'The Cost of Remembering', link: '/interference/essays/cost-of-remembering' },
    { text: 'The Price of a Fact', link: '/interference/essays/price-of-a-fact' },
    { text: 'The Infinite Logbook in the Garage', link: '/interference/essays/infinite-logbook' }
  ]},
  { text: 'Substrate Ontology', link: '/interference/ontology' },
  { text: 'Roadmap', link: '/interference/roadmap' },
  { text: 'Moore26', items: [
    { text: 'Substrate', link: '/moore26-substrate' },
    { text: 'Tour', link: '/moore26-tour' },
    { text: 'Findings (technical)', link: '/interference/archive/moore26-findings' },
    { text: 'Constants', link: '/moore26-constants' },
    { text: 'Calibration', link: '/moore26-calibration' },
    { text: 'Targets', link: '/moore26-targets' },
    { text: 'Contexts', link: '/moore26-contexts' },
    { text: 'Transaction Ledger', link: '/transaction-ledger' },
    { text: 'Field Guide', link: '/field-guide' },
    { text: 'Paper I — Lattice Ledger', link: '/moore26-paper1' },
    { text: 'Paper II — The Second Sheet', link: '/bravais-paper2' },
    { text: 'Paper III — The Measurement Floor', link: '/bravais-paper3' },
    { text: 'Paper IV — The Closed 36-Byte Loop', link: '/bravais-paper4' },
    { text: 'Paper V — The 384-Byte Counterexample', link: '/weyl-paper5' },
    { text: 'rel-link-1 Checkpoint', link: '/rel-link-1-findings' },
    { text: 'bravais Findings (v2)', link: '/bravais-findings' },
    { text: 'bravais3 Findings (v3)', link: '/bravais3-findings' },
    { text: 'weyl Findings (v4)', link: '/weyl-findings' },
    { text: 'weyl Tour (v4)', link: '/weyl-tour' },
    { text: 'weyl Bounds Audit', link: '/weyl-bounds' },
    { text: 'Descriptor Spec (clean-room)', link: '/contractive-descriptor' },
    { text: 'W37 Exchange Spec', link: '/w37-exchange' },
    { text: 'Engineering Patterns', link: '/engineering-patterns' },
    { text: 'Nature → Substrate', link: '/nature-translation' }
  ]},
  { text: 'Build & Validate', link: '/interference/reproduce' },
  { text: 'Why Simulate', link: '/interference/usefulness' },
  { text: 'Audiocast', link: '/interference/sessions' },
  { text: 'Reference Analyses', items: [
    { text: "Dirac's Zig-Zag", link: '/refs/dirac-zigzag' },
    { text: 'Electron Spin', link: '/refs/electron-spin' },
    { text: 'Flavour Physics', link: '/refs/flavour-physics' },
    { text: 'Maxwell Equations', link: '/refs/maxwell-equations' },
    { text: 'Vinen Turbulence', link: '/refs/vinen-turbulence' },
    { text: 'Visualizing the Neutrino', link: '/refs/visualizing-the-neutrino' },
    { text: 'Visualizing the Nucleus', link: '/refs/visualizing-the-nucleus' },
    { text: 'Visualizing the Proton', link: '/refs/visualizing-the-proton' },
    { text: 'What Is Mass?', link: '/refs/what-is-mass' }
  ]}
]

// The active instrument first; milestone builds preserved underneath.
const instrumentItems = [
  { text: "Wilson's Flux · Engine v4", link: '/flux-demo' },
  { text: "Cartan's Cascade · Flagship", link: '/cascade-demo' },
  { text: "Dirac's Belt · Engine v2", link: '/belt-demo' },
  { text: "Dirac's Belt · Engine v3", link: '/belt3-demo' },
  { text: "Joule's Mill · Milestone", link: '/mill-demo' },
  { text: "Yarkovsky's Ember · Milestone", link: '/ember-demo' },
  { text: "Hopf's Loom · Milestone", link: '/loom-demo' },
  { text: 'Hopfion Zoo · Milestone', link: '/hopfion-zoo' },
  { text: "Langevin's Wake · Milestone", link: '/wake-demo' }
]

// Earlier campaigns, prototype engines, and superseded proposals —
// the provenance of the current model, kept for context.
const historyItems = [
  { text: 'Friction Substrate', link: '/interference/archive/meso-monograph' },
  { text: 'Methodology', link: '/interference/archive/methodology' },
  { text: 'Open Frontier', link: '/interference/archive/frontier' },
  { text: 'Theoretical Audits', link: '/interference/archive/audits' },
  { text: 'Redactions', link: '/interference/archive/redactions' },
  { text: 'Collider Matrix', link: '/interference/archive/collider' },
  { text: 'Moore26 Campaigns', link: '/interference/archive/moore26-findings-legacy' },
  { text: 'Moore26 Chirality–Bell', link: '/interference/archive/moore26-findings-chirality-bell' },
  { text: 'Moore26 Scattering–Spin', link: '/interference/archive/moore26-findings-scattering-spin' },
  { text: 'Moore26 Descriptors–Contact', link: '/interference/archive/moore26-findings-desc-contact' },
  { text: 'Clock Program', link: '/interference/archive/clock-program' },
  { text: 'Meso Bridge', link: '/interference/archive/meso-bridge' },
  { text: 'qi3 Findings', link: '/interference/archive/qi3-findings' },
  { text: 'qi3 Design', link: '/interference/archive/qi3-design' },
  { text: 'qi3 Overview', link: '/interference/archive/qi3' },
  { text: 'qi3 Method', link: '/interference/archive/qi3-method' },
  { text: 'qi3 Summary', link: '/interference/archive/qi3-summary' },
  { text: 'link3 Report', link: '/interference/archive/link3-substrate-report' },
  { text: 'FCC Substrate', link: '/interference/archive/fcc-substrate' },
  { text: 'Knot Primer', link: '/interference/archive/knot-primer' },
  { text: 'Identification Bridge', link: '/interference/archive/identification' },
  { text: 'Substrate Ontology', link: '/interference/archive/ontology' },
  { text: 'Flexoelectricity', link: '/interference/archive/flexoelectricity' }
]

// Dropdown order must follow chain order: within each items[] group,
// links that are on the tour (in readingOrder) must appear in ascending
// chain position — otherwise the footer walk and the menus disagree
// (the moore26 cluster drifted exactly this way).
{
  const idx = new Map(readingOrder.map((it, i) => [it.link, i]))
  const checkGroup = (groupName, items) => {
    let last = -1
    for (const it of items) {
      const i = idx.get(it.link)
      if (i === undefined) continue // off-chain page (instruments etc.)
      if (i < last)
        throw new Error(`${groupName} dropdown order diverges from readingOrder at ${it.link}`)
      last = i
    }
  }
  checkGroup('theoryItems', theoryItems.flatMap(i => i.items ?? [i]))
  checkGroup('interferenceItems', interferenceItems.flatMap(i => i.items ?? [i]))
  checkGroup('historyItems', historyItems)
  checkGroup('paradoxItems', paradoxItems)
}

// Top bar = section heads only. Everything else in readingOrder is
// dropdown content, so the map whitelists the two standalone links —
// a new page added to readingOrder can't leak into the top bar.
const navBar = readingOrder.flatMap(item => {
  if (item.link === '/theory')
    return [{ text: 'Theory', items: theoryItems }]
  if (item.link === '/interference')
    return [{ text: 'Interference', items: [...interferenceItems, { text: 'Instruments', items: instrumentItems }, { text: 'Program History', items: historyItems }] }]
  return (item.link === '/field' || item.link === '/intent') ? [item] : []
})

// No sidebars — navbar dropdowns + prev/next footers carry the whole
// information architecture.

export default defineConfig({
  title: "The Open Universe",
  description: "A live-rendering, zero-storage computational substrate built to work like reality.",
  base: '/', 
  cleanUrls: true,

  // Single source of truth for the app version: package.json.
  // Stays on 0.9.x until there's a formal release process.
  vite: {
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      // Per-deploy cache-bust token for the unversioned wasm URLs under
      // public/. CI provides GITHUB_SHA; local builds fall back to the
      // build timestamp.
      __WAKE_BUILD__: JSON.stringify(process.env.GITHUB_SHA || String(Date.now()))
    },
    // COOP/COEP -> crossOriginIsolated -> SharedArrayBuffer -> the
    // threaded moore26-mt wasm (8-thread OpenMP) can load in dev.
    // Scoped to cascade-demo only: a site-wide require-corp blocks
    // every cross-origin subresource (umami etc). 'credentialless' is
    // the gentler COEP — still yields crossOriginIsolated but lets
    // no-cors resources through. Static host uses coi-serviceworker.js.
    plugins: [{
      name: 'coop-coep',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = req.url || '';
          /* Worker scripts need their own require-corp to get an
           * isolated global (SharedArrayBuffer) — page-level COEP does
           * NOT propagate into dedicated workers. */
          if (url.startsWith('/cascade-demo') || url.startsWith('/wasm/')) {
            /* require-corp (not credentialless): dedicated workers only
             * get SharedArrayBuffer under full cross-origin isolation —
             * credentialless leaves workers un-isolated -> the mt
             * wasm's threads error silently on shared memory. */
            res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
            res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
          }
          next();
        });
      }
    }]
  },
  
  // Enable LaTeX Math Rendering
  markdown: {
    config: (md) => {
      md.use(mathjax3)
    }
  },

  // markdown-it-mathjax3 emits MathJax <mjx-*> custom elements;
  // without this Vue resolves them as unknown components and
  // renders comment placeholders, blanking every equation.
  vue: {
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag.startsWith('mjx-')
      }
    }
  },
  
  head: [
    ['link', { rel: 'icon', href: '/images/favicon.ico' }],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/images/favicon.svg' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/images/favicon-96x96.png' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/images/apple-touch-icon.png' }],
    ['link', { rel: 'manifest', href: '/images/site.webmanifest' }],
    ['meta', { name: 'theme-color', content: '#00e5ff' }],
    [
      'script',
      {
        async: '',
        defer: '',
        src: 'https://cloud.umami.is/script.js',
        'data-website-id': '3532a46b-30cf-4984-ba30-292b1f6ca95e'
      }
    ]
  ],

  themeConfig: {
    nav: navBar,

    footer: {
      copyright: 'The Open Universe Audit'
    },

    socialLinks: [
      { 
        icon: 'github', 
        link: 'https://github.com/B-2Me/open-universe',
        ariaLabel: 'Site Sourcecode'
      },
      //{ 
      //  icon: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z"/></svg>' },
      //  link: 'https://buymeacoffee.com/nathan_',
      //  ariaLabel: 'Buy me a coffee'
      //},
      { 
        icon: { svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>' },
        link: '/interference#contact',
        ariaLabel: 'Contact Me'
      },
      {
        icon: {
          svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <defs>
              <filter id="heavyGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur1" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <rect width="100" height="100" fill="#050014" rx="15"/>
            <path d="M 15.36 30 A 40 40 0 1 0 84.64 30" fill="none" stroke="#1A0033" stroke-width="12" stroke-linecap="round" />
            <g filter="url(#heavyGlow)">
              <path d="M 15.36 30 A 40 40 0 0 1 84.64 30" fill="none" stroke="#00FFFF" stroke-width="12" stroke-linecap="round" />
              <path d="M 50 50 L 15.36 30 M 50 50 L 84.64 30 M 50 50 L 84.64 70 M 50 50 L 50 90" fill="none" stroke="#00FFFF" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <path d="M 15.36 30 A 40 40 0 0 1 84.64 30" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" />
            <path d="M 50 50 L 15.36 30 M 50 50 L 84.64 30 M 50 50 L 84.64 70 M 50 50 L 50 90" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>`
        },
        link: 'https://btwo.me',
        ariaLabel: 'Published by btwo.me'
      }
    ]
  },

  transformPageData(pageData) {
    const route = `/${pageData.relativePath.replace(/\.md$/, '').replace(/\/index$/, '/')}`
    const currentIndex = readingOrder.findIndex(item => item.link === route)
    
    if (currentIndex > -1) {
      if (currentIndex > 0) {
        pageData.frontmatter.prev = readingOrder[currentIndex - 1]
      }
      if (currentIndex < readingOrder.length - 1) {
        pageData.frontmatter.next = readingOrder[currentIndex + 1]
      }
    }
  }
})
