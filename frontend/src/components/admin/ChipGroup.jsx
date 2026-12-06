import { translate } from '../../i18n.js'

/** Checkbox chips for multi-select filter tags (values stay in Kyrgyz, labels in Russian). */
export default function ChipGroup({ legend, name, options, defaultValues = [], type = 'checkbox' }) {
  return (
    <fieldset className="admin-chips">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option || 'none'}>
            <input type={type} name={name} value={option} defaultChecked={type === 'radio' ? defaultValues[0] === option : defaultValues.includes(option)} />
            <span>{option ? translate('ru', option) : 'Не указано'}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
