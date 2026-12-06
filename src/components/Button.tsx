import type { ButtonHTMLAttributes } from 'react'
import s from './Button.module.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'plain' }

/** Primary = filled full-width CTA. Plain = text button. */
export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  return <button className={`${s[variant]} ${className}`} {...rest} />
}
