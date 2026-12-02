import { Fragment } from 'react'

/** Wraps each word in a mask so it can slide up with a stagger. */
export default function SplitWords({ text, offset = 0 }) {
  // The space must sit outside the inline-block, or it collapses and words merge.
  return text.split(' ').map((word, index) => (
    <Fragment key={`${index}-${word}`}>
      {index > 0 && ' '}
      <span className="split-word"><span style={{ '--i': index + offset }}>{word}</span></span>
    </Fragment>
  ))
}
