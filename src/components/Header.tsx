import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import styles from './Header.module.css'
import { ChevronDown, Download, Moon, Sun } from 'lucide-react'
import { formatApkSize, selectDownloadAsset, type GitHubRelease } from '../services/github'
import GlucoseDemo from './GlucoseDemo'

interface HeaderProps {
  loading: boolean
  latestRelease: GitHubRelease | null
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

const Header: React.FC<HeaderProps> = ({ loading, latestRelease, theme, onToggleTheme }) => {
  const { t, i18n } = useTranslation()
  const [showDemo, setShowDemo] = useState(true)

  const toggleLang = () => {
    i18n.changeLanguage(i18n.resolvedLanguage === 'pt-BR' ? 'en-US' : 'pt-BR')
  }

  const downloadAsset = latestRelease ? selectDownloadAsset(latestRelease) : null

  const version = latestRelease?.tag_name.replace(/^glucon-v/, '')
  const locale = i18n.resolvedLanguage ?? i18n.language

  return (
    <header id="top" className="container">
      <nav className={styles.nav} aria-label={t('navigation.label')}>
        <a href="#top" className={styles.brand} aria-label={t('navigation.home')}>
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            aria-hidden="true"
            className={styles.logo}
            width={48}
            height={48}
          />
          <span>Glucontinuum</span>
        </a>

        <div className={styles.navActions}>
          <button
            type="button"
            onClick={onToggleTheme}
            className={styles.iconButton}
            aria-label={t(theme === 'light' ? 'theme.switchToDark' : 'theme.switchToLight')}
            title={t(theme === 'light' ? 'theme.switchToDark' : 'theme.switchToLight')}
          >
            {theme === 'light' ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
          </button>
          <button type="button" onClick={toggleLang} className={styles.langToggle} aria-label={t('language.switch')}>
            {t('lang')}
          </button>
        </div>
      </nav>

      <div className={`${styles.heroContent} ${showDemo ? styles.withPreview : ''}`}>
        <div className={styles.heroCopy}>
          <h1 className={styles.title}>{t('hero.title')} <span>{t('hero.emphasis')}</span></h1>
          <p className={styles.subtitle}>{t('hero.subtitle')}</p>
          <div className={styles.actions}>
            {loading || downloadAsset ? (
              <>
                <a href={downloadAsset?.browser_download_url ?? '?download=latest'} className={styles.primary} aria-describedby="apk-info">
                  <Download size={20} aria-hidden="true" />
                  {t('hero.download')}
                </a>
                <div className={styles.meta}>
                  <span id="apk-info" role="status">
                    {downloadAsset
                      ? t('hero.stable', { version, size: formatApkSize(downloadAsset.size, locale) })
                      : t('hero.loading')}
                  </span>
                  <a href="#releases">{t('hero.downloadFallback')}</a>
                </div>
              </>
            ) : (
              <a href="#releases" className={styles.primary}>{t('hero.downloadFallback')}</a>
            )}
            <a href="#watch-faces" className={styles.watch}>
              {t('hero.watch')} <ChevronDown size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
        {showDemo && <GlucoseDemo theme={theme} onUnavailable={() => setShowDemo(false)} />}
      </div>
    </header>
  )
}

export default Header
