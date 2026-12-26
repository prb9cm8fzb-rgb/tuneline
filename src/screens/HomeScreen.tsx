import { useEffect, useRef, useState } from 'react'
import PrimaryButton from '../components/PrimaryButton'
import { useLanguage } from '../i18n'

const rules = {
  en: {
    title: 'HOW TO PLAY',
    subtitle: 'Six quick steps to TuneLine.',
    languageLabel: 'LANGUAGE',
    steps: [
      ['Listen', 'Teams take turns listening to a music fragment.'],
      ['Guess', 'Enter the artist, song title, and release year, then lock your answers.'],
      ['Reveal', 'TuneLine suggests matches for Artist and Title, including typos, phonetic spellings, and omitted featured artists. It also checks Spotify’s year. Your team can adjust any result.'],
      ['Score', 'Earn 1 point each for Artist, Title, and Year. A correct year also earns a timeline card and 1 bonus point — up to 4 points per song.'],
      ['Grow your team timeline', 'Each team gets its own timeline. TuneLine places earned cards in order by the song’s actual release year.'],
      ['Win', 'The highest total wins. If teams tie on points, the longer timeline wins; if still tied, it’s a draw.'],
    ],
  },
  nl: {
    title: 'SPELREGELS',
    subtitle: 'TuneLine in zes korte stappen.',
    languageLabel: 'TAAL',
    steps: [
      ['Luister', 'Teams luisteren om de beurt naar een muziekfragment.'],
      ['Raad', 'Vul artiest, titel en jaartal in en leg jullie antwoord vast.'],
      ['Onthul', 'TuneLine stelt artiest en titel voor, ook bij spelfouten, fonetische schrijfwijzen of weggelaten gastartiesten. Het controleert ook het Spotify-jaartal. Jullie kunnen elke beoordeling aanpassen.'],
      ['Scoor punten', 'Jullie krijgen 1 punt voor elk goed antwoord: artiest, titel en jaartal. Een goedgekeurd jaartal levert ook een tijdlijnkaart en bonuspunt op: maximaal 4 punten per nummer.'],
      ['Bouw jullie tijdlijn', 'Elk team bouwt een eigen tijdlijn. TuneLine zet verdiende tijdlijnkaarten op volgorde van het uitgavejaar.'],
      ['Win', 'Het team met de meeste punten wint. Bij een gelijke score wint het team met de meeste tijdlijnkaarten. Is het aantal kaarten ook gelijk, dan is het gelijkspel.'],
    ],
  },
  es: {
    title: 'REGLAS DEL JUEGO',
    subtitle: 'TuneLine en seis pasos.',
    languageLabel: 'IDIOMA',
    steps: [
      ['Escucha', 'Los equipos escuchan por turnos un fragmento musical.'],
      ['Adivina', 'Escribe el artista, el título y el año de lanzamiento; después, bloquea tus respuestas.'],
      ['Revela', 'Compara con las respuestas oficiales. Tu equipo marca Artista y Título como correctos o incorrectos; TuneLine comprueba el año según el margen elegido.'],
      ['Puntúa', 'Consigue 1 punto por Artista, Título y Año. Si aciertas el año, también ganas una tarjeta para la línea del tiempo y 1 punto extra: hasta 4 por canción.'],
      ['Completa tu línea del tiempo', 'Cada equipo tiene su propia línea del tiempo. TuneLine ordena las tarjetas por el año real de lanzamiento.'],
      ['Gana', 'Gana la puntuación total más alta. Si hay empate, gana quien tenga más tarjetas; si continúa, es empate.'],
    ],
  },
  de: {
    title: 'SPIELREGELN',
    subtitle: 'TuneLine in sechs kurzen Schritten.',
    languageLabel: 'SPRACHE',
    steps: [
      ['Zuhören', 'Die Teams hören sich reihum einen Musikausschnitt an.'],
      ['Raten', 'Gebt Interpret, Songtitel und Erscheinungsjahr ein und sperrt eure Antworten.'],
      ['Auflösen', 'Vergleicht mit den offiziellen Antworten. Euer Team markiert Interpret und Titel als richtig oder falsch; TuneLine prüft das Jahr mit der gewählten Toleranz.'],
      ['Punkte sammeln', 'Für Interpret, Titel und Jahr gibt es jeweils 1 Punkt. Ein richtiges Jahr bringt zusätzlich eine Zeitachsenkarte und 1 Bonuspunkt — höchstens 4 Punkte pro Song.'],
      ['Eure Team-Zeitachse', 'Jedes Team hat eine eigene Zeitachse. TuneLine ordnet die Karten nach dem tatsächlichen Erscheinungsjahr.'],
      ['Gewinnen', 'Die höchste Gesamtpunktzahl gewinnt. Bei Gleichstand gewinnt das Team mit mehr Karten; sonst gibt es ein Unentschieden.'],
    ],
  },
  fr: {
    title: 'RÈGLES DU JEU',
    subtitle: 'TuneLine en six étapes.',
    languageLabel: 'LANGUE',
    steps: [
      ['Écouter', 'Les équipes écoutent à tour de rôle un extrait musical.'],
      ['Deviner', 'Saisissez l’artiste, le titre et l’année de sortie, puis verrouillez vos réponses.'],
      ['Révéler', 'Comparez avec les réponses officielles. Votre équipe indique si l’artiste et le titre sont corrects ; TuneLine vérifie l’année selon la marge choisie.'],
      ['Marquer des points', 'Gagnez 1 point pour l’artiste, le titre et l’année. Une année correcte rapporte aussi une carte de frise chronologique et 1 point bonus — jusqu’à 4 points par chanson.'],
      ['Votre frise d’équipe', 'Chaque équipe a sa propre frise. TuneLine classe les cartes selon l’année de sortie réelle.'],
      ['Gagner', 'Le meilleur total gagne. En cas d’égalité, l’équipe avec le plus de cartes gagne ; sinon, c’est une égalité.'],
    ],
  },
} as const

type RulesLanguage = keyof typeof rules

export default function HomeScreen({ canContinue, onStart, onContinue }: {
  canContinue: boolean
  onStart: () => void
  onContinue: () => void
}) {
  const { language: appLanguage, setLanguage: setAppLanguage, t } = useLanguage()
  const [rulesOpen, setRulesOpen] = useState(false)
  const [rulesLanguage, setRulesLanguage] = useState<RulesLanguage>('en')
  const rulesButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const rulesDialogRef = useRef<HTMLElement>(null)
  const wasRulesOpen = useRef(false)
  const selectedRules = rules[rulesLanguage]

  useEffect(() => {
    if (!rulesOpen) {
      if (wasRulesOpen.current) rulesButtonRef.current?.focus()
      wasRulesOpen.current = false
      return
    }
    wasRulesOpen.current = true
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setRulesOpen(false)
      if (event.key === 'Tab') {
        const focusable = rulesDialogRef.current?.querySelectorAll<HTMLElement>('button, select')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [rulesOpen])

  return (
    <>
      <main className="home-screen">
        <section className="home-copy">
          <div className="home-topline">
            <p className="eyebrow"><span className="live-dot" /> {t.home.eyebrow}</p>
            <label className="home-language-picker">
              <span>{t.common.language}</span>
              <select aria-label={t.common.language} value={appLanguage} onChange={(event) => setAppLanguage(event.currentTarget.value === 'nl' ? 'nl' : 'en')}>
                <option value="en">{t.common.english}</option>
                <option value="nl">{t.common.dutch}</option>
              </select>
            </label>
          </div>
          <h1>{t.home.headlineHear}<br /><span>{t.home.headlineName}</span><br />{t.home.headlinePlace}</h1>
          <p className="home-description">{t.home.description}</p>
          <div className="home-actions">
            <PrimaryButton onClick={onStart}>{t.home.start} <span>↗</span></PrimaryButton>
            {canContinue && <PrimaryButton variant="secondary" onClick={onContinue}>{t.home.continue} <span>↗</span></PrimaryButton>}
            <button
              ref={rulesButtonRef}
              className="button button-quiet rules-open-button"
              onClick={() => { setRulesLanguage(appLanguage); setRulesOpen(true) }}
            >
              {t.home.rules}
            </button>
          </div>
          <p className="micro-note"><span className="lock-icon">▣</span> {t.home.saved} · {t.home.noAccount}</p>
        </section>
        <section className="hero-art" aria-label={t.home.illustration}>
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-disc"><div className="disc-grooves"><span>♫</span></div></div>
          <div className="hero-note note-a">♪</div><div className="hero-note note-b">♫</div>
          <div className="hero-label label-old">1984 <i /> 1999 <i /> 2024</div>
          <div className="floating-card card-left"><span className="mini-cover">♫</span><span><b>{t.home.track}</b><small>{t.home.readyToPlay}</small></span><i className="sound-bars"><b /><b /><b /><b /></i></div>
          <div className="floating-card card-right"><span className="card-check">✓</span><span><b>{t.home.niceOne}</b><small>{t.home.pointsEarned(2)}</small></span></div>
          <div className="hero-label label-play">{t.home.playIt}</div>
        </section>
        <div className="home-foot"><span>01 — {t.home.listen}</span><i /><span>02 — {t.home.name}</span><i /><span>03 — {t.home.place}</span><i /><span>04 — {t.home.celebrate}</span></div>
      </main>
      {rulesOpen && (
        <div className="rules-overlay" onClick={() => setRulesOpen(false)}>
          <section
            ref={rulesDialogRef}
            className="rules-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rules-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="rules-dialog-header">
              <div>
                <p className="eyebrow">TUNELINE</p>
                <h2 id="rules-title">{selectedRules.title}</h2>
                <p className="rules-subtitle">{selectedRules.subtitle}</p>
              </div>
              <button
                ref={closeButtonRef}
                className="rules-close"
                onClick={() => setRulesOpen(false)}
                aria-label={t.home.closeRules}
              >
                ×
              </button>
            </div>
            <label className="rules-language">
              <span>{selectedRules.languageLabel}</span>
              <select value={rulesLanguage} onChange={(event) => {
                const value = event.currentTarget.value
                if (value === 'en' || value === 'nl' || value === 'es' || value === 'de' || value === 'fr') setRulesLanguage(value)
              }}>
                <option value="en">English</option>
                <option value="nl">Nederlands</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <ol className="rules-steps">
              {selectedRules.steps.map(([heading, description], index) => (
                <li key={heading}>
                  <span className="rules-step-number">{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{heading}</h3><p>{description}</p></div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
      <footer className="site-footer"><span>© TUNELINE — {t.home.footer}</span><span>{t.home.footerTagline} <i>✳</i></span></footer>
    </>
  )
}
