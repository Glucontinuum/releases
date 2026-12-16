import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Header from './components/Header'
import ReleaseCard from './components/ReleaseCard'
import WatchFaces from './components/WatchFaces'
import { useReleases } from './hooks/useReleases'
import { selectDownloadAsset } from './services/github'
import { ArrowUp, ExternalLink } from 'lucide-react'
import './App.css'

type ThemeMode = 'light' | 'dark'

function getInitialTheme(): ThemeMode {
  try {
    const savedTheme = window.localStorage.getItem('glucontinuum-theme')
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
  } catch {
    // Continue with the operating system preference when storage is unavailable.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const REPO_OWNER = 'Glucontinuum'
const REPO_NAME = 'releases'

function App() {
  const { t, i18n } = useTranslation()
  const [showAll, setShowAll] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const { releases, latestRelease, loading, error } = useReleases(REPO_OWNER, REPO_NAME)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    try {
      window.localStorage.setItem('glucontinuum-theme', nextTheme)
    } catch {
      // The selected theme still applies for this session when storage is unavailable.
    }
    setTheme(nextTheme)
  }

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? i18n.language
  }, [i18n.language, i18n.resolvedLanguage])

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('download') !== 'latest' || loading) return

    if (!latestRelease) {
      window.location.hash = 'releases'
      return
    }

    const downloadAsset = selectDownloadAsset(latestRelease)
    window.location.assign(downloadAsset?.browser_download_url ?? latestRelease.html_url)
  }, [latestRelease, loading])

  return (
    <>
      <Header
        loading={loading}
        latestRelease={latestRelease}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="container">
        <WatchFaces />
        <section className="section" id="releases" aria-labelledby="versions-title">
          <h2 id="versions-title">{t('releases.title')}</h2>
          {loading && <p role="status">{t('releases.loading')}</p>}
          {error && <p role="alert">{t('releases.error')}</p>}
          {!loading && !error && releases.length === 0 && <p>{t('releases.empty')}</p>}
          <div id="release-list">
            {(showAll ? releases : releases.slice(0, 3)).map(release => (
              <ReleaseCard key={release.id} release={release} />
            ))}
          </div>
          <div className="history-actions">
            {releases.length > 3 && (
              <button type="button" aria-expanded={showAll} aria-controls="release-list"
                onClick={() => setShowAll(!showAll)}>
                {t(showAll ? 'releases.less' : 'releases.more')}
              </button>
            )}
            <a href={`https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`}>
              {t('releases.archive')} <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="page-footer container">
        <a href={`https://github.com/${REPO_OWNER}/${REPO_NAME}`}>GitHub</a>
        <span>{t('footer.copyright', { year: new Date().getFullYear() })}</span>
        <a href="#top">{t('footer.top')} <ArrowUp size={16} aria-hidden="true" /></a>
      </footer>
    </>
  )
}

export default App
