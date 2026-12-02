/** Shimmering placeholders while the live catalog loads. */
export default function ProductSkeleton({ count = 3 }) {
  return (
    <div className="product-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="product-card skeleton-card" key={index}>
          <span className="skeleton skeleton-image" />
          <span className="skeleton skeleton-line" />
          <span className="skeleton skeleton-line short" />
          <span className="skeleton skeleton-button" />
        </div>
      ))}
    </div>
  )
}
