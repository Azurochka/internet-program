export function ToolImage({ src, alt, className = 'tool-image' }) {
  if (!src) return <div className={`${className} tool-image-empty`}>Нет фото</div>
  return <img className={className} src={src} alt={alt} loading="lazy" />
}
