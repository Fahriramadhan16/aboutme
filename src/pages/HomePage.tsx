import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import ConfessionForm from '../components/ConfessionForm'
import SiteHeader from '../components/SiteHeader'
import { useAdminSession } from '../hooks/useAdminSession'
import { useExperience } from '../hooks/useExperience'

export default function HomePage() {
  const { audioEntry, audioError, enterWithSound, enterSilently } = useExperience()
  const adminSession = useAdminSession()

  return (
    <>
      <main className="home-shell">
        <SiteHeader isAdmin={adminSession.status === 'authorized'} />

        <section className="hero-section" aria-labelledby="hero-title">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="hero-copy"
          >
            <p className="eyebrow"><span /> Sometimes, the words we can't say deserve a place to be heard</p>
            <h1 id="hero-title">HI I'M FAHRI<br /><em>Silahkan sampaikan apapun kepadaku</em></h1>
            <p className="hero-description">
              tempat dari segala tempat untuk menyampaikan pikiran, perasaan, atau cerita secara anonim. Kirim pesan tanpa mencantumkan nama
            </p>
            <button
              type="button"
              className="hero-scroll"
              onClick={() => document.getElementById('share-message')?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
              })}
            >
              <span>Take a moment for yourself</span>
              <ArrowDown size={15} />
            </button>
          </motion.div>
          <motion.aside
            className="hero-note"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            aria-label="Privacy promise"
          >
          </motion.aside>
        </section>

        <div id="share-message" className="form-anchor">
          <ConfessionForm />
        </div>

        <section className="about-whisper" aria-label="Tentang WHISPER">
          <p>WHISPER merupakan sebuah platform digital yang dirancang sebagai ruang terbuka bagi siapa saja untuk menyampaikan pesan, cerita, pendapat, kritik, apresiasi, maupun perasaan yang mungkin sulit diungkapkan secara langsung. Melalui konsep penyampaian pesan anonim, WHISPER memberikan kesempatan kepada setiap orang untuk mengekspresikan pikiran dan menyampaikan sesuatu tanpa harus mencantumkan nama atau memperkenalkan identitasnya. Tujuan utama platform ini adalah menghadirkan ruang komunikasi yang lebih bebas, sederhana, dan nyaman, sehingga setiap pesan dapat disampaikan tanpa rasa canggung, takut dihakimi, ataupun terbebani oleh ekspektasi orang lain. Pengguna hanya perlu mengakses tautan WHISPER, menuliskan pesan yang ingin disampaikan, kemudian mengirimkannya secara langsung kepada pemilik platform. Pada akhirnya, WHISPER hadir dengan satu filosofi sederhana: memberikan ruang bagi setiap kata yang mungkin sulit terucap, tetapi tetap layak untuk didengar.</p>
        </section>

        <footer className="site-footer">
          <span>© {new Date().getFullYear()} WHISPER Create by fahri ramadhan</span>
        </footer>
      </main>

      {audioError && <p className="audio-toast" role="status">{audioError}</p>}

      <AnimatePresence>
        {audioEntry === null && (
          <motion.div
            className="entry-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="presentation"
          >
            <motion.section
              className="entry-dialog"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.28 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="entry-title"
              aria-describedby="entry-copy"
            >
              <div className="entry-symbol"><span className="brand-symbol" /></div>
              <p className="eyebrow"><span /> ARRIVE AT YOUR OWN PACE</p>
              <h2 id="entry-title">A moment of quiet.</h2>
              <p id="entry-copy">Settle in with a soft instrumental, or step into WHISPER in silence.</p>
              <button type="button" className="send-button" onClick={() => void enterWithSound()} autoFocus>
                <span>Enter with sound</span><ArrowUpRight size={17} />
              </button>
              <button type="button" className="entry-silent" onClick={enterSilently}>
                Enter silently
              </button>
              <p className="entry-footnote">Sound is always optional and can be changed at any time.</p>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
