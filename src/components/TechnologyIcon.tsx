import type { CSSProperties } from 'react'
import type { Skill } from '../config/site-content'
import { iconSpecs } from '../utils/technologyIcons'

type Props = {
  skill: Pick<Skill, 'name' | 'icon'>
  size?: number
  className?: string
  alwaysColored?: boolean
}

export default function TechnologyIcon({
  skill,
  size = 32,
  className = '',
  alwaysColored = false,
}: Props) {
  const spec = iconSpecs[skill.icon]
  const style = {
    '--tech-brand': spec.hex,
    '--tech-scale': spec.scale ?? 1,
    width: `${size}px`,
    height: `${size}px`,
  } as CSSProperties

  return (
    <span
      className={`technology-icon-box ${spec.needsDarkBackdrop ? 'has-contrast-backing' : ''} ${alwaysColored ? 'is-brand-active' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className="technology-svg-icon"
        style={{ transform: `scale(${spec.scale ?? 1})` }}
      >
        <path d={spec.path} fill="currentColor" />
      </svg>
    </span>
  )
}
