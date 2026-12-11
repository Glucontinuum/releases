import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

type WatchFace = { id: string; name: string; revision: string; model: string; assets: { preview: { path: string } } }

function readFaces(value: unknown): WatchFace[] {
  if (!value || typeof value !== 'object' || !('contractVersion' in value) || value.contractVersion !== 1
    || !('faces' in value) || !Array.isArray(value.faces) || value.faces.length === 0) {
    throw new Error('Invalid watch faces catalog')
  }

  return value.faces.map(face => {
    if (typeof face?.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(face.id)
      || typeof face.revision !== 'string' || !/^[a-z0-9][a-z0-9._-]*$/i.test(face.revision)
      || face.revision.includes('..')
      || typeof face.name !== 'string' || typeof face.model !== 'string'
      || face.assets?.preview?.path !== 'watch-faces/' + face.id + '/' + face.revision + '/preview.png') {
      throw new Error('Invalid watch face entry')
    }
    return face
  })
}

export default function WatchFaces() {
  const { t } = useTranslation()
  const [faces, setFaces] = useState<WatchFace[] | null>(null)
  const [failed, setFailed] = useState(false)
  const base = import.meta.env.BASE_URL
  const sectionRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (window.location.hash === '#watch-faces') {
      sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(base + 'watch-faces/catalog.json', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Watch faces catalog unavailable')
        return response.json()
      })
      .then(readFaces)
      .then(items => { if (!controller.signal.aborted) setFaces(items) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [base])

  return (
    <section ref={sectionRef} id="watch-faces" className="section" aria-labelledby="watch-faces-title">
      <div className="container">
        <h2 id="watch-faces-title" className="section-title">{t('watchFaces.title')}</h2>
        {faces && (
          <>
            <p className="watch-faces-note">{t('watchFaces.installation')}</p>
            <ul className="watch-faces-grid">
              {faces.map(face => (
                <li className="watch-face-card" key={face.id}>
                  <img
                    src={base + face.assets.preview.path}
                    alt={t('watchFaces.preview', { name: face.name })}
                    width="390"
                    height="450"
                    loading="lazy"
                  />
                  <h3>{face.name}</h3>
                  <p>{face.model}</p>
                </li>
              ))}
            </ul>
          </>
        )}
        {!faces && <p className="status" role="status">{t(failed ? 'watchFaces.error' : 'watchFaces.loading')}</p>}
      </div>
    </section>
  )
}
