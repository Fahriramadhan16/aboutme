import {
  siCss,
  siGit,
  siGithub,
  siGo,
  siHtml5,
  siJavascript,
  siMysql,
  siPostgresql,
  siTypescript,
  siVite,
} from 'simple-icons'
import type { Skill } from '../config/site-content'

const icons = {
  html: siHtml5,
  css: siCss,
  javascript: siJavascript,
  typescript: siTypescript,
  vite: siVite,
  go: siGo,
  git: siGit,
  github: siGithub,
  vscode: null,
  gin: null,
  postgresql: siPostgresql,
  mysql: siMysql,
  figma: null,
  excel: null,
  zahir: null,
} as const

export default function TechnologyIcon({ skill }: { skill: Skill }) {
  const icon = icons[skill.icon]
  if (!icon) {
    return <span className="technology-text-icon" aria-hidden="true">{skill.name.slice(0, 2).toUpperCase()}</span>
  }
  return (
    <svg viewBox="0 0 24 24" width="32" height="32" role="img" aria-label={skill.name} className="technology-svg-icon">
      <path d={icon.path} fill="currentColor" />
    </svg>
  )
}
