import { useState } from 'react'
import { destinosAssetUrl } from '../data/destinos'
import '../styles/destino-photo.css'

/**
 * Foto de destino local (WebP). Sem fallback para outra cidade/país.
 * Sem arquivo ou em falha, mostra um placeholder com o nome do lugar.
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
  placeholder,
}) {
  const [failed, setFailed] = useState(false)
  const classes = ['destino-photo', `is-${variant}`, className].filter(Boolean).join(' ')
  const label = placeholder || alt || 'Foto'

  if (!arquivo || failed) {
    return (
      <div className={`${classes} is-fallback`} role="img" aria-label={label}>
        <span>{placeholder || 'Sem foto'}</span>
      </div>
    )
  }

  return (
    <div className={classes}>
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
    </div>
  )
}
