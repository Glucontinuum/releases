import { useLayoutEffect, useRef, useState } from 'react'
import { Pointer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import homeLight from '../assets/demo/home-light.png'
import homeDark from '../assets/demo/home-dark.png'
import predictionLight from '../assets/demo/prediction-light.png'
import predictionDark from '../assets/demo/prediction-dark.png'
import styles from './GlucoseDemo.module.css'

const screens = {
  light: { home: homeLight, prediction: predictionLight },
  dark: { home: homeDark, prediction: predictionDark },
}

interface Props {
  theme: 'light' | 'dark'
  onUnavailable: () => void
}

export default function GlucoseDemo({ theme, onUnavailable }: Props) {
  const { t } = useTranslation()
  const [detail, setDetail] = useState(false)
  const { home, prediction } = screens[theme]
  const demo = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (window.location.hash === '#demo') {
      demo.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [])

  return (
    <figure ref={demo} id="demo" className={styles.demo}>
      <button type="button" className={styles.toggle}
        aria-labelledby="demo-action" aria-describedby="demo-screen demo-caption"
        onClick={() => {
          setDetail(current => !current)
          demo.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
        }}>
        <span id="demo-action" className={styles.hint}>
          <Pointer size={20} aria-hidden="true" />
          {t(detail ? 'hero.backHome' : 'hero.openPrediction')}
        </span>
        <span className={styles.phone}>
          <img src={home} hidden={detail} width={824} height={1768} alt="" onError={onUnavailable} />
          <img src={prediction} hidden={!detail} width={824} height={1768} alt="" onError={onUnavailable} />
          {!detail && <span className={styles.spotlight} aria-hidden="true" />}
        </span>
      </button>
      <span id="demo-screen" className={styles.visuallyHidden} aria-live="polite">
        {t(detail ? 'hero.predictionAlt' : 'hero.homeAlt')}
      </span>
      <figcaption id="demo-caption">{t('hero.previewLabel')}</figcaption>
    </figure>
  )
}
