import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function SelectFilter({ id, label, allLabel, options, value, onChange }) {
  const { t } = usePreferences()
  return (
    <div className="select-filter">
      <label htmlFor={id}>{t(label)}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t(allLabel)}</option>
        {options.map((option) => <option value={option} key={option}>{t(option)}</option>)}
      </select>
    </div>
  )
}
