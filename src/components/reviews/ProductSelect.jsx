import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'

/** Select of "service" + every bouquet, used by review filter and form. */
export default function ProductSelect({ id, value, onChange, emptyLabel, required }) {
  const { t } = usePreferences()
  const { products } = useShop()
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value)} required={required}>
      <option value="">{t(emptyLabel)}</option>
      <option value="service">{t('Сервис в целом')}</option>
      {products.map((product) => <option value={product.id} key={product.id}>{t(product.name)}</option>)}
    </select>
  )
}
