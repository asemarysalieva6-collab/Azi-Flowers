import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import PetalRain from '../motion/PetalRain.jsx'
import SplitWords from '../motion/SplitWords.jsx'
import HeroMedia from './HeroMedia.jsx'

export default function Hero() {
  const { t } = usePreferences()
  return (
    <section className="hero" aria-labelledby="hero-title">
      <PetalRain count={18} />
      <div className="hero-copy">
        <p className="eyebrow hero-enter" style={{ '--delay': '0ms' }}><span /> {t('Цветочная студия · Бишкек')}</p>
        <h1 id="hero-title" className="hero-title">
          <SplitWords text={t('Там, где цветут цветы, живет надежда.')} />
        </h1>
        <p className="hero-description hero-enter" style={{ '--delay': '700ms' }}>
          {t('Собираем букеты с настроением и доставляем их бережно — прямо в ваш особенный момент.')}
        </p>
        <div className="hero-actions hero-enter" style={{ '--delay': '850ms' }}>
          <Link className="button button-dark button-shine" to="/catalog">{t('Выбрать букет')} <ArrowRight size={16} /></Link>
          <Link className="text-link" to="/about">{t('Наша история')} <ArrowUpRight size={15} /></Link>
        </div>
        <div className="hero-note hero-enter" style={{ '--delay': '1000ms' }}>
          <span className="note-mark">✳</span>
          <span>{t('Каждый букет — единственный в своём роде')}</span>
        </div>
        <a className="scroll-cue" href="#categories" aria-label={t('Прокрутить к категориям')}>
          <ArrowDown size={16} /> {t('Листайте вниз')}
        </a>
      </div>
      <HeroMedia />
    </section>
  )
}
