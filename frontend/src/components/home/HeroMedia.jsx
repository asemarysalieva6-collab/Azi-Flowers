import { usePreferences } from '../../context/PreferencesContext.jsx'
import heroVideo from '../../video/8753867765_1_tiktok_6a76210a7254d6_57326040.mp4'

export default function HeroMedia() {
  const { t } = usePreferences()
  return (
    <div className="hero-image-wrap">
      <video className="hero-image" src={heroVideo} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" />
      <div className="image-caption"><span>{t('Коллекция «Сейчас»')}</span><span>azi · 2026</span></div>
      <div className="hero-stamp" aria-hidden="true">
        <svg className="hero-stamp-ring" viewBox="0 0 100 100">
          <defs><path id="stamp-circle" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
          <text><textPath href="#stamp-circle">{`${t('с любовью')} · ${t('для вас')} · ${t('с любовью')} · ${t('для вас')} ·`}</textPath></text>
        </svg>
        <strong>azi</strong>
      </div>
    </div>
  )
}
