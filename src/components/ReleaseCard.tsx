import { useTranslation } from 'react-i18next'
import ReactMarkdown from 'react-markdown'
import { ChevronDown, Download, ExternalLink } from 'lucide-react'
import { formatApkSize, selectDownloadAsset, type GitHubRelease } from '../services/github'
import styles from './ReleaseCard.module.css'

export default function ReleaseCard({ release }: { release: GitHubRelease }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.resolvedLanguage ?? i18n.language
  const date = new Date(release.published_at).toLocaleDateString(locale, { dateStyle: 'long' })
  const apkAssets = release.assets.filter(asset => asset.name.toLowerCase().endsWith('.apk'))
  const stable = selectDownloadAsset(release)

  return (
    <article className={styles.release}>
      <details>
        <summary>
          <span>
            <strong>{release.tag_name.replace(/^glucon-v/, '')}</strong>
            {stable && <span className={styles.stable}> · {t('releases.stable')}</span>}
            {release.prerelease && <span className={styles.pre}>{t('releases.prerelease')}</span>}
            <time dateTime={release.published_at}>{date}</time>
          </span>
          <ChevronDown size={20} aria-hidden="true" />
        </summary>
        <div className={styles.body}>
          {release.name && release.name !== release.tag_name && <h3>{release.name}</h3>}
          {release.body && <ReactMarkdown>{release.body}</ReactMarkdown>}
          {apkAssets.length === 0 && <p>{t('releases.noApk')}</p>}
          {apkAssets.map(asset => (
            <a key={asset.id} href={asset.browser_download_url} className={styles.asset}>
              <Download size={18} aria-hidden="true" />
              <span>{asset.name}</span>
              <small>{t('releases.size', { size: formatApkSize(asset.size, locale) })}</small>
            </a>
          ))}
          <a className={styles.github} href={release.html_url}>
            {t('releases.viewOnGithub')} <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      </details>
    </article>
  )
}
