import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { ChevronUp, Languages, MapPin, Volume2, VolumeX } from 'lucide-react'
import { useLanguage } from './i18n.jsx'
import { WEDDING } from './config.js'
import { createMusic } from './lib/music.js'
import { Cover, Hero } from './components/HeroIntro.jsx'
import { Blessing, Countdown, Couple, Gallery, Rsvp, SaveTheDate, Schedule, ThankYou, Venue, Welcome } from './components/Sections.jsx'

const pill = 'bg-paper/90 backdrop-blur-md border border-line shadow-[0_8px_24px_-10px_rgba(60,70,50,.5)]'

// Thin sage bar at the top that fills as the page scrolls (spring-smoothed)
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.4 })
  return (
    <motion.div
      className="fixed top-0 inset-x-0 z-[150] h-1 origin-left bg-gradient-to-r from-sage via-moss to-gold"
      style={{ scaleX }}
    />
  )
}

function MusicToggle({ playing, onToggle }) {
  return (
    <motion.button
      type="button"
      aria-label={playing ? 'Pause music' : 'Play music'}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.2 }}
      whileTap={{ scale: 0.9 }}
      onClick={onToggle}
      className={`fixed top-4 left-4 z-[100] w-11 h-11 rounded-full flex items-center justify-center ${playing ? 'bg-sage text-ivory border border-gold-light/50 shadow-lg' : `${pill} text-olive`}`}
    >
      {playing ? (
        <motion.span animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <Volume2 size={18} />
        </motion.span>
      ) : (
        <VolumeX size={18} />
      )}
      {playing && (
        <motion.span className="absolute inset-0 rounded-full border border-sage" animate={{ scale: [1, 1.5], opacity: [0.6, 0] }} transition={{ duration: 2, repeat: Infinity }} />
      )}
    </motion.button>
  )
}

function LanguageToggle() {
  const { language, setLanguage } = useLanguage()
  const btn = (lang, label) => (
    <button
      type="button"
      onClick={() => setLanguage(lang)}
      className={`px-3.5 py-1 rounded-full font-caps text-xs tracking-wider transition-colors ${language === lang ? 'bg-sage text-ivory' : 'text-olive hover:bg-linen'}`}
    >
      {label}
    </button>
  )
  return (
    <motion.div className="fixed top-4 right-4 z-[100]" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1 }}>
      <div className={`flex items-center gap-1 rounded-full p-1 pl-3 ${pill}`}>
        <Languages size={15} className="text-bronze mr-1" />
        {btn('en', 'EN')}
        {btn('hi', 'हि')}
      </div>
    </motion.div>
  )
}

function MapButton() {
  const { t } = useLanguage()
  return (
    <motion.a
      href={WEDDING.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('map.navigate')}
      title={t('map.navigate')}
      className="fixed bottom-20 right-4 z-40 w-12 h-12 rounded-full bg-sage text-ivory border border-gold-light/50 shadow-lg flex items-center justify-center"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 2, type: 'spring', stiffness: 200 }}
      whileTap={{ scale: 0.9 }}
    >
      <motion.span className="absolute inset-0 rounded-full bg-sage" animate={{ scale: [1, 1.5], opacity: [0.4, 0] }} transition={{ duration: 2, repeat: Infinity }} />
      <MapPin size={20} className="relative" />
    </motion.a>
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [playing, setPlaying] = useState(false)
  const musicRef = useRef(null)
  const musicReady = useRef(null)

  // Prepare music (real mp3 if present, generated melody otherwise)
  useEffect(() => {
    let cancelled = false
    musicReady.current = createMusic(WEDDING.music).then((m) => {
      if (cancelled) { m.destroy(); return null }
      musicRef.current = m
      return m
    })
    return () => {
      cancelled = true
      musicRef.current?.destroy()
      musicRef.current = null
    }
  }, [])

  const playMusic = async () => {
    const m = musicRef.current || (await musicReady.current)
    if (!m) return
    try {
      await m.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
    }
  }

  const toggleMusic = () => {
    if (playing) {
      musicRef.current?.pause()
      setPlaying(false)
    } else {
      playMusic()
    }
  }

  const open = () => {
    if (opened) return
    playMusic()
    window.scrollTo({ top: 0 })
    setOpened(true)
  }

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Cinematic auto-scroll from top to bottom after opening:
  // hold on a section, then glide to the next one with ease-in-out (tall sections in screen-sized steps).
  // Pauses while the guest scrolls/touches/types and resumes after a few idle seconds.
  useEffect(() => {
    if (!opened) return
    const START_DELAY = 4500 // let the hero names finish animating
    const HOLD = 3200 // reading time between glides
    const RESUME_AFTER = 5000
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

    let raf = 0
    let glide = null // { from, to, start, dur }
    let holdUntil = performance.now() + START_DELAY

    const nextTarget = () => {
      const cur = window.scrollY
      const vh = window.innerHeight
      const max = document.documentElement.scrollHeight - vh
      const tops = [...document.querySelectorAll('main section')]
        .map((s) => s.getBoundingClientRect().top + cur)
        .filter((top) => top > cur + 8)
      const nextSection = tops.length ? Math.min(...tops) : max
      return Math.min(nextSection, cur + vh * 0.8, max)
    }

    const tick = (now) => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (glide) {
        const p = Math.min(1, (now - glide.start) / glide.dur)
        window.scrollTo({ top: glide.from + (glide.to - glide.from) * easeInOutCubic(p), behavior: 'instant' })
        if (p >= 1) {
          glide = null
          holdUntil = now + HOLD
        }
      } else if (now >= holdUntil && window.scrollY < max - 1) {
        const from = window.scrollY
        const to = nextTarget()
        const dist = Math.abs(to - from)
        // longer distance = longer glide, kept between ~1.1s and 2.2s
        const dur = Math.max(1100, Math.min(2200, (dist / window.innerHeight) * 2000))
        glide = { from, to, start: now, dur }
      }
      raf = requestAnimationFrame(tick)
    }
    const pause = () => {
      glide = null
      holdUntil = performance.now() + RESUME_AFTER
    }

    const events = ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown']
    events.forEach((e) => window.addEventListener(e, pause, { passive: true }))
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      events.forEach((e) => window.removeEventListener(e, pause))
    }
  }, [opened])

  const sections = [Welcome, SaveTheDate, Countdown, Couple, Gallery, Schedule, Venue, Blessing, Rsvp, ThankYou]

  return (
    <div className="min-h-screen w-full">
      <AnimatePresence>{!opened && <Cover key="cover" onOpen={open} />}</AnimatePresence>

      {opened && <ScrollProgress />}
      {opened && <MusicToggle playing={playing} onToggle={toggleMusic} />}
      {opened && <LanguageToggle />}

      <main>
        <Hero opened={opened} />
        <div className="bg-grace">
          {sections.map((Section, i) => (
            <Section key={i} />
          ))}
        </div>
      </main>

      {opened && <MapButton />}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            aria-label="Scroll to top"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            whileTap={{ scale: 0.9 }}
            className={`fixed bottom-5 right-4 z-50 w-12 h-12 rounded-full text-olive flex items-center justify-center ${pill}`}
          >
            <ChevronUp size={22} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
