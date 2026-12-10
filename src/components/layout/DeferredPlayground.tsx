import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const DraggableScene = lazy(() => import('./DraggableScene'))

/** Keep the physics bundle off the initial route until the footer scene is approaching. */
export default function DeferredPlayground({ routeKey }: { routeKey: string }) {
  const placeholderRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    const placeholder = placeholderRef.current
    if (!placeholder || shouldLoad) return
    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setShouldLoad(true)
      observer.disconnect()
    }, { rootMargin: '600px 0px' })
    observer.observe(placeholder)
    return () => observer.disconnect()
  }, [shouldLoad])

  if (shouldLoad) return <Suspense fallback={<div className="deferred-playground" aria-busy="true" />}><DraggableScene key={routeKey} /></Suspense>
  return <div ref={placeholderRef} className="deferred-playground" aria-hidden="true" />
}
