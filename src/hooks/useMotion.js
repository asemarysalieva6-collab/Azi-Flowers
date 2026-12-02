import { useEffect } from 'react'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Global motion layer: scroll reveals for [data-reveal], scrolled-header state,
 * scroll progress, hero parallax and 3D tilt on cards. Mount once.
 */
export default function useMotion() {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('motion-ready')
    const reduced = prefersReducedMotion()

    const revealObserver = 'IntersectionObserver' in window && !reduced
      ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          revealObserver.unobserve(entry.target)
        })
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
      : null

    const observeReveals = (scope) => {
      const targets = [
        ...(scope.matches?.('[data-reveal]') ? [scope] : []),
        ...(scope.querySelectorAll?.('[data-reveal]') ?? []),
      ]
      targets.forEach((element) => {
        if (element.classList.contains('is-visible')) return
        if (revealObserver) revealObserver.observe(element)
        else element.classList.add('is-visible')
      })
    }
    observeReveals(document)

    // Routes and filtered lists mount new nodes — reveal them too.
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) observeReveals(node)
      }))
    })
    mutationObserver.observe(document.getElementById('root'), { childList: true, subtree: true })

    let frame = 0
    const updateScroll = () => {
      frame = 0
      const scrollY = window.scrollY
      const max = root.scrollHeight - window.innerHeight
      root.style.setProperty('--scroll-progress', max > 0 ? (scrollY / max).toFixed(4) : '0')
      root.classList.toggle('is-scrolled', scrollY > 40)
      if (!reduced && scrollY < window.innerHeight * 1.3) {
        root.style.setProperty('--hero-shift', `${(scrollY * 0.18).toFixed(1)}px`)
      }
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScroll)
    }
    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    const canTilt = !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const tiltSelector = '[data-tilt]'
    const onPointerMove = (event) => {
      const card = event.target.closest?.(tiltSelector)
      if (!card) return
      const rect = card.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      card.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`)
      card.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`)
    }
    const onPointerOut = (event) => {
      const card = event.target.closest?.(tiltSelector)
      if (!card || card.contains(event.relatedTarget)) return
      card.style.removeProperty('--rx')
      card.style.removeProperty('--ry')
    }
    if (canTilt) {
      document.addEventListener('pointermove', onPointerMove, { passive: true })
      document.addEventListener('pointerout', onPointerOut, { passive: true })
    }

    return () => {
      revealObserver?.disconnect()
      mutationObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onPointerOut)
      if (frame) window.cancelAnimationFrame(frame)
      root.classList.remove('motion-ready')
    }
  }, [])
}
