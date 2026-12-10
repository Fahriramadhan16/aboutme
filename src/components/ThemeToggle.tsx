import { Moon, Sun } from 'lucide-react'
import { useExperience } from '../hooks/useExperience'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useExperience()
  const nextLabel = theme === 'dark' ? 'terang' : 'gelap'

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={(event) => toggleTheme(event)}
      aria-label={`Ganti ke mode ${nextLabel}`}
      title={`Mode ${nextLabel}`}
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
    </button>
  )
}
