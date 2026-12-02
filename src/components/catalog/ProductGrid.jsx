import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
    </div>
  )
}
