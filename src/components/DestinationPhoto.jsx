import { useState } from 'react'
import { destinosAssetUrl } from '../data/destinos'
import '../styles/destino-photo.css'

/**
 * Foto de destino local (WebP). Sem fallback para outra cidade/país.
 * Em falha, mantém o espaço com fundo neutro.
 */
export function DestinationPhoto({
  arquivo,
  alt,
  objectPosition,
  width,
  height,
  className = '',
  variant = 'panorama',
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(false)
  if (!arquivo) return null

  const classes = ['destino-photo', `is-${variant}`, className].filter(Boolean).join(' ')

  return (
    <div className={classes} aria-hidden={failed ? true : undefined}>
      {!failed ? (
        <img
          src={destinosAssetUrl(arquivo)}
          alt={alt || ''}
          width={width || undefined}
          height={height || undefined}
          loading={loading}
          decoding="async"
          style={objectPosition ? { objectPosition } : undefined}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  )
}
