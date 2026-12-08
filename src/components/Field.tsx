import { useId } from 'react'
import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string | undefined
  hint?: string | undefined
}

export function TextField({ label, error, hint, className = '', ...rest }: TextFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-label font-medium text-muted">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error !== undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        className={`h-11 rounded-md bg-surface px-3.5 text-copy text-ink outline-none transition-[box-shadow] duration-120 placeholder:text-muted-soft focus:ring-2 ${
          error
            ? 'ring-1 ring-error focus:ring-error/35'
            : 'ring-1 ring-hairline focus:ring-primary/35'
        }`}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-label text-error">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-label text-muted-soft">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  label: string
  options: { value: string; label: string }[]
}

export function SelectField({ label, options, className = '', ...rest }: SelectFieldProps) {
  const id = useId()
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-label font-medium text-muted">
        {label}
      </label>
      <select
        id={id}
        className="h-11 rounded-md bg-surface px-3.5 text-copy text-ink outline-none ring-1 ring-hairline transition-[box-shadow] duration-120 focus:ring-2 focus:ring-primary/35"
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
