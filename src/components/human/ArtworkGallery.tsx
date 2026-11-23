import './ArtworkGallery.css'

export type ArtworkGalleryItem = {
  src: string
  alt: string
  title?: string
  description?: string
}

/** Reusable gallery shell. It renders only user-supplied artwork entries. */
export default function ArtworkGallery({ items }: { items: ArtworkGalleryItem[] }) {
  if (!items.length) return null
  return <section className="artwork-gallery" aria-label="Illustration gallery">
    {items.map((item) => <figure key={`${item.src}-${item.title ?? item.alt}`}>
      <img src={item.src} alt={item.alt} loading="lazy" />
      {(item.title || item.description) && <figcaption>{item.title && <strong>{item.title}</strong>}{item.description && <span>{item.description}</span>}</figcaption>}
    </figure>)}
  </section>
}
