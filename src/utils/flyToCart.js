const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Flies a copy of the product image along an arc into the cart button. */
export function flyToCart(sourceImage) {
  const target = document.querySelector('[data-cart-target]')
  if (!sourceImage || !target || reducedMotion() || !sourceImage.animate) return
  const from = sourceImage.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const clone = sourceImage.cloneNode()
  clone.removeAttribute('loading')
  clone.className = 'fly-to-cart'
  clone.alt = ''
  Object.assign(clone.style, {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  })
  document.body.appendChild(clone)

  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const animation = clone.animate([
    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1, borderRadius: '17px' },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 140}px) scale(.42) rotate(-10deg)`, opacity: 1, borderRadius: '42%', offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.05) rotate(14deg)`, opacity: 0.35, borderRadius: '50%' },
  ], { duration: 900, easing: 'cubic-bezier(.55,0,.3,1)' })

  const finish = () => {
    clone.remove()
    target.classList.remove('is-bumping')
    void target.offsetWidth
    target.classList.add('is-bumping')
  }
  animation.onfinish = finish
  animation.oncancel = finish
}
