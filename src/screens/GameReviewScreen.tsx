import { getTeamName, type Game } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'
import { useLanguage } from '../i18n'

export default function GameReviewScreen({ game, onBack }: { game: Game; onBack: () => void }) {
  const { t } = useLanguage()
  return (
    <div className="stage-content review-screen">
      <div className="step-kicker">{t.review.step}</div><h2>{t.review.title}</h2>
      <p className="stage-description">{t.review.description}</p>
      <div className="review-list">{game.answers.map((answer) => {
        const song = game.songs.find((item) => item.id === answer.songId)
        const team = game.teams.find((item) => item.id === answer.teamId)
        if (!song || !team) return null
        return <article className="review-item" key={answer.id}><span className="review-round">{t.review.round(answer.roundNumber)}</span><span className="review-team"><i className="team-dot" style={{ backgroundColor: team.color }} />{getTeamName(team, `${t.common.team} ${game.teams.indexOf(team) + 1}`)}</span><b>{song.artist} — {song.title}</b><span className="review-year">{song.releaseYear}</span><small>{t.review.guessed} {answer.enteredYear ?? '—'} · {answer.score}/3 {t.review.regular} · {answer.yearCorrect ? '+1 ' + t.review.timeline : t.review.noTimelineCard}</small></article>
      })}</div>
      <div className="stage-actions"><span className="tolerance-note">{t.review.trackCount(game.answers.length)}</span><PrimaryButton onClick={onBack}>{t.review.back}</PrimaryButton></div>
    </div>
  )
}
