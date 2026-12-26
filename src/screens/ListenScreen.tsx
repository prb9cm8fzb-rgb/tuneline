import type { Team } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'
import TeamBadge from '../components/TeamBadge'
import { useLanguage } from '../i18n'

function formatTime(seconds: number) {
  return `00:${String(seconds).padStart(2, '0')}`
}

export default function ListenScreen({ team, round, total, duration, secondsLeft, isPlaying, hasPlayed, hasAlternativeTracks, isReplacingTrack, playbackNotice, onPlay, onReplaceTrack, onContinue }: {
  team: Team
  round: number
  total: number
  duration: number
  secondsLeft: number
  isPlaying: boolean
  hasPlayed: boolean
  hasAlternativeTracks: boolean
  isReplacingTrack: boolean
  playbackNotice: string
  onPlay: () => void
  onReplaceTrack: () => void
  onContinue: () => void
}) {
  const { t } = useLanguage()
  return (
    <div className="listen-screen">
      <div className="round-meta"><span className="step-kicker">{t.listen.round(round, total)}</span><span className="live-dot">{t.listen.room}</span></div>
      <div className="listen-columns">
        <div className="listen-context"><span className="eyebrow">{t.listen.playing}</span><TeamBadge team={team} /></div>
        <div className="listen-player"><div className={`vinyl-mini ${isPlaying ? 'spinning' : ''}`}><span>♫</span></div><div className="waveform" aria-hidden="true">{Array.from({ length: 38 }, (_, index) => <i key={index} style={{ height: `${18 + ((index * 19) % 54)}%` }} />)}</div><div className="timer-row"><span>{formatTime(duration - secondsLeft)}</span><span>{formatTime(duration)}</span></div><div className="timer-track"><i style={{ width: `${((duration - secondsLeft) / duration) * 100}%` }} /></div>
          {playbackNotice && <small className="playback-route">{playbackNotice}</small>}
          {!hasPlayed ? <PrimaryButton className="play-song-button" onClick={onPlay}>▶ &nbsp; {t.listen.playSong}</PrimaryButton> : !isPlaying ? <PrimaryButton className="play-song-button" variant="secondary" onClick={onContinue}>{t.listen.continue} <span>↗</span></PrimaryButton> : <div className="countdown">{secondsLeft}<small>{t.listen.secondsLeft}</small></div>}
          <PrimaryButton className="replace-track-button" variant="secondary" disabled={!hasAlternativeTracks || isReplacingTrack} onClick={onReplaceTrack}>
            {isReplacingTrack ? t.listen.chooseTrack : hasAlternativeTracks ? t.listen.tryAnother : t.listen.noTracks}
          </PrimaryButton>
          <small className="replace-track-hint">{hasAlternativeTracks ? t.listen.replacementHint : t.listen.noReplacementHint}</small>
        </div>
      </div>
    </div>
  )
}
