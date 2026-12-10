import {
  siCss,
  siFigma,
  siGin,
  siGit,
  siGithub,
  siGo,
  siHtml5,
  siJavascript,
  siMysql,
  siPostgresql,
  siSupabase,
  siTypescript,
  siVite,
} from 'simple-icons'
import type { SkillIconKey } from '../config/site-content'

export type IconSpec = {
  path: string
  hex: string
  scale?: number
  needsDarkBackdrop?: boolean
}

const VSCODE_PATH =
  'M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z'

const EXCEL_PATH =
  'M14.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9.5L14.5 3zm-4.1 13.8L8 13.4l-2.4 3.4H3.8l3.2-4.6L4 8h1.9l2.1 3.1L10.2 8H12l-3 4.2 3.2 4.6h-1.8zm8.6 1.2h-4.5v-1.8H19V18zm0-3.4h-4.5v-1.8H19v1.8zm0-3.4h-4.5V9.4H19v1.8z'

const ZAHIR_PATH =
  'M4 5.5A1.5 1.5 0 0 1 5.5 4h13a1.5 1.5 0 0 1 1.15 2.46L10.3 17.5H19a1.5 1.5 0 0 1 0 3H5.5a1.5 1.5 0 0 1-1.15-2.46L13.7 7H5.5A1.5 1.5 0 0 1 4 5.5z'

export const iconSpecs: Record<SkillIconKey, IconSpec> = {
  html: { path: siHtml5.path, hex: `#${siHtml5.hex}`, scale: 0.94 },
  css: { path: siCss.path, hex: '#264DE4', scale: 0.94 },
  javascript: { path: siJavascript.path, hex: '#E6C200', scale: 0.92, needsDarkBackdrop: true },
  typescript: { path: siTypescript.path, hex: `#${siTypescript.hex}`, scale: 0.92 },
  vite: { path: siVite.path, hex: `#${siVite.hex}`, scale: 0.98 },
  go: { path: siGo.path, hex: `#${siGo.hex}`, scale: 1.18 },
  gin: { path: siGin.path, hex: `#${siGin.hex}`, scale: 0.96 },
  git: { path: siGit.path, hex: `#${siGit.hex}`, scale: 0.96 },
  github: { path: siGithub.path, hex: 'var(--github-brand)', scale: 0.96 },
  vscode: { path: VSCODE_PATH, hex: '#007ACC', scale: 0.94 },
  postgresql: { path: siPostgresql.path, hex: `#${siPostgresql.hex}`, scale: 0.95 },
  mysql: { path: siMysql.path, hex: `#${siMysql.hex}`, scale: 1.05 },
  figma: { path: siFigma.path, hex: `#${siFigma.hex}`, scale: 0.96 },
  supabase: { path: siSupabase.path, hex: `#${siSupabase.hex}`, scale: 0.96, needsDarkBackdrop: true },
  excel: { path: EXCEL_PATH, hex: '#1D6F42', scale: 0.94 },
  zahir: { path: ZAHIR_PATH, hex: '#2E6BD9', scale: 0.92 },
}

const techNameToKey: Record<string, SkillIconKey> = {
  html: 'html',
  css: 'css',
  javascript: 'javascript',
  typescript: 'typescript',
  vite: 'vite',
  go: 'go',
  gin: 'gin',
  git: 'git',
  github: 'github',
  'vs code': 'vscode',
  vscode: 'vscode',
  postgresql: 'postgresql',
  mysql: 'mysql',
  figma: 'figma',
  supabase: 'supabase',
  excel: 'excel',
  zahir: 'zahir',
}

export function resolveSkillIconKey(nameOrKey: string): SkillIconKey | null {
  const normalized = nameOrKey.trim().toLowerCase()
  return techNameToKey[normalized] ?? (normalized in iconSpecs ? (normalized as SkillIconKey) : null)
}
