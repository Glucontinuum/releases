import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { NativePreview } from '../services/native-preview'
import styles from './NativePreviewCarousel.module.css'

interface Props {
  preview: NativePreview
  theme: 'light' | 'dark'
  onUnavailable: () => void
}

export default function NativePreviewCarousel({ preview, theme, onUnavailable }: Props) {
  const { t } = useTranslation()
  const region = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined')
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [loadedSource, setLoadedSource] = useState<string | null>(null)
  const screen = preview.screens[index]
  const source = screen[theme]
  const multiple = preview.screens.length > 1
  const shortcuts = preview.screens.filter(item => ['home', 'alerts', 'doses'].includes(item.route))
  const automatic = multiple && !paused && !reducedMotion && !hovered && !focused && visible && inView
  const name = t(`hero.screens.${screen.route}.name`)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const motionChanged = () => setReducedMotion(preference.matches)
    const visibilityChanged = () => setVisible(document.visibilityState !== 'hidden')
    preference.addEventListener('change', motionChanged)
    document.addEventListener('visibilitychange', visibilityChanged)
    return () => {
      preference.removeEventListener('change', motionChanged)
      document.removeEventListener('visibilitychange', visibilityChanged)
    }
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !region.current) return
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25)
    }, { threshold: [0, 0.25] })
    observer.observe(region.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!automatic || loadedSource !== source) return
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % preview.screens.length), 5000)
    return () => window.clearTimeout(timer)
  }, [automatic, loadedSource, source, preview.screens.length])

  useEffect(() => {
    if (!multiple || reducedMotion || !visible || !inView) return
    const nextImage = new Image()
    nextImage.src = preview.screens[(index + 1) % preview.screens.length][theme]
  }, [preview.screens, index, theme, multiple, reducedMotion, visible, inView])

  function move(offset: number) {
    setIndex((current) => (current + offset + preview.screens.length) % preview.screens.length)
  }

  return (
    <figure
      ref={region}
      className={styles.preview}
      role="region"
      aria-roledescription={t('hero.carouselRole')}
      aria-label={t('hero.carouselLabel')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLSelectElement) return
        if (multiple && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault()
          move(event.key === 'ArrowRight' ? 1 : -1)
        }
      }}
    >
      <figcaption className={styles.caption} aria-live={automatic ? 'off' : 'polite'} aria-atomic="true">
        <strong>{name}</strong> · {t('hero.previewLabel')}
      </figcaption>
      <div className={styles.stage}>
        <a href={source} className={styles.screenLink} target="_blank" rel="noopener noreferrer"
          aria-label={t('hero.previewOpen', { screen: name })}>
          {source !== loadedSource && <span className={styles.loading}>{t('hero.loadingPreview')}</span>}
          <img key={source} src={source}
            alt={t('hero.previewAlt', { screen: name, theme: t(`hero.${theme}Theme`) })}
            width={preview.width} height={preview.height}
            className={styles.screenImage} decoding="sync" fetchPriority="high"
            onLoad={() => setLoadedSource(source)} onError={onUnavailable} />
        </a>
        {multiple && <>
          <button type="button" className={styles.previous} onClick={() => move(-1)} aria-label={t('hero.previousScreen')}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.next} onClick={() => move(1)} aria-label={t('hero.nextScreen')}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>}
      </div>
      <p className={styles.description}>{t(`hero.screens.${screen.route}.description`)}</p>
      {multiple && <>
        <div className={styles.shortcuts} role="group" aria-label={t('hero.carouselControls')}>
          {shortcuts.map(item => (
            <button key={item.route} type="button" aria-current={screen === item ? 'true' : undefined}
              onClick={() => setIndex(preview.screens.indexOf(item))}>
              {t(`hero.screens.${item.route}.name`)}
            </button>
          ))}
          <label className={styles.more} aria-current={!shortcuts.includes(screen) ? 'true' : undefined}>
            {t('hero.moreScreens')} <ChevronDown size={14} aria-hidden="true" />
            <select aria-label={t('hero.chooseScreen')} value={index} onChange={event => setIndex(Number(event.target.value))}>
              {preview.screens.map((item, position) => (
                <option key={item.route} value={position}>{t(`hero.screens.${item.route}.name`)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className={styles.playback}>
          <span>{t('hero.screenPosition', { current: index + 1, total: preview.screens.length })}</span>
          <button type="button" onClick={() => setPaused(current => !current)} disabled={reducedMotion}
            aria-label={t(paused || reducedMotion ? 'hero.playCarousel' : 'hero.pauseCarousel')}
            title={t(reducedMotion ? 'hero.reducedMotion' : paused ? 'hero.playCarousel' : 'hero.pauseCarousel')}>
            {paused || reducedMotion ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        </div>
      </>}
    </figure>
  )
}
