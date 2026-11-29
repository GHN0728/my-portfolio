'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/* data-reveal이 붙은 요소를 화면에 들어올 때 부드럽게 나타나게 한다.
   이미 화면 안에 있는 요소는 바로 보이게 표시한 뒤 효과를 켜서 깜빡임을 막는다.
   움직임 줄이기 설정을 켠 사용자에게는 효과를 쓰지 않는다. */
export default function Revealer() {
  const pathname = usePathname()

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          ;(entry.target as HTMLElement).dataset.shown = ''
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])')) {
      if (el.getBoundingClientRect().top < innerHeight) el.dataset.shown = ''
      else observer.observe(el)
    }
    document.documentElement.classList.add('reveal-ready')

    return () => observer.disconnect()
  }, [pathname])

  return null
}
