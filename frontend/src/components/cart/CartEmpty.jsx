import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function CartEmpty({ onClose }) {
  const { t } = usePreferences()
  const navigate = useNavigate()
  return (
    <div className="cart-empty">
      <span className="cart-empty-icon"><ShoppingBag size={27} strokeWidth={1.4} /></span>
      <p>{t('Пока здесь пусто')}</p>
      <span>{t('Добавьте букет, который вам понравился.')}</span>
      <button className="button button-dark" type="button" onClick={() => {
        onClose()
        navigate('/catalog')
      }}>{t('Выбрать букет')} <ArrowRight size={16} /></button>
    </div>
  )
}
