import { getTeamName, type RoundAnswer, type Song, type Team, type YearTolerance } from '../models/gameTypes'
import { isYearCorrect, scoreAnswer } from '../store/gameStore'
import PrimaryButton from '../components/PrimaryButton'
import TeamBadge from '../components/TeamBadge'
import { useLanguage } from '../i18n'

function CheckToggle({ value, onChange }: { value: boolean | null; onChange: (value: boolean) => void }) {
  const { t } = useLanguage()
  return (
    <div className="check-toggle">
      <button className={value === true ? 'active' : ''} aria-label={t.check.markCorrect} aria-pressed={value === true} onClick={() => onChange(true)}>✓</button>
      <button className={value === false ? 'active wrong-active' : ''} aria-label={t.check.markWrong} aria-pressed={value === false} onClick={() => onChange(false)}>×</button>
    </div>
  )
}

export default function CheckAnswersScreen({ answer, song, team, round, tolerance, nextLabel, artistChoice, titleChoice, yearChoice, onArtistChoice, onTitleChoice, onYearChoice, onLock, onNext }: {
  answer: RoundAnswer
  song: Song
  team: Team
  round: number
  tolerance: YearTolerance
  nextLabel: string
  artistChoice: boolean | null
  titleChoice: boolean | null
  yearChoice: boolean | null
  onArtistChoice: (value: boolean) => void
  onTitleChoice: (value: boolean) => void
  onYearChoice: (value: boolean) => void
  onLock: () => void
  onNext: () => void
}) {
  const { t } = useLanguage()
  const automaticallyCorrectYear = isYearCorrect(answer.enteredYear, song.releaseYear, tolerance)
  const displayedYearCorrect = answer.completed ? answer.yearCorrect ?? false : yearChoice ?? automaticallyCorrectYear
  const rows = [
    { label: t.check.artist, entered: answer.enteredArtist, official: song.artist, correct: answer.completed ? answer.artistCorrect : artistChoice, onChange: onArtistChoice },
    { label: t.check.songTitle, entered: answer.enteredTitle, official: song.title, correct: answer.completed ? answer.titleCorrect : titleChoice, onChange: onTitleChoice },
  ]
  const resultHeading = !answer.completed
    ? t.check.compareHeading
    : answer.yearCorrect
      ? scoreAnswer(answer) === 3 ? t.check.niceOne : t.check.cardEarned
      : t.check.notQuite

  return (
    <div className={`stage-content check-content ${answer.completed ? answer.yearCorrect ? 'check-complete-earned' : 'check-complete-missed' : ''}`}>
      <div className="step-kicker">{t.check.roundResult(round, answer.completed ? t.check.result : t.check.revealed)}</div>
      <h2>{resultHeading}</h2>
      <p className="stage-description">{answer.completed
        ? answer.yearCorrect
          ? t.check.correctYear
          : t.check.officialYear(song.releaseYear)
        : t.check.compareDescription}</p>
      <div className="result-team"><TeamBadge team={team} /></div>
      <div className="comparison-table">
        <div className="comparison-head"><span /><span>{t.check.yourAnswer}</span><span>{t.check.correctAnswer}</span><span>{t.check.result}</span></div>
        {rows.map((row) => (
          <div className="comparison-row" key={row.label}>
            <div className="comparison-label">{row.label}</div>
            <b>{row.entered || '—'}</b>
            <b>{row.official}</b>
            {answer.completed
              ? <strong className={row.correct ? 'result-correct' : 'result-wrong'}>{row.correct ? '✓' : '×'}</strong>
              : <CheckToggle value={row.correct ?? null} onChange={row.onChange} />}
          </div>
        ))}
        <div className="comparison-row year-row">
          <div className="comparison-label">{t.check.year}<small>{t.check.accepted}: {tolerance === 0 ? t.check.exactYear : t.check.toleranceYear(tolerance)}</small></div>
          <b>{answer.enteredYear ?? '—'}</b>
          <b>{song.releaseYear}</b>
          {answer.completed
            ? <strong className={displayedYearCorrect ? 'result-correct' : 'result-wrong'}>{displayedYearCorrect ? '✓' : '×'}</strong>
            : <CheckToggle value={displayedYearCorrect} onChange={onYearChoice} />}
        </div>
      </div>
      {answer.completed ? (
        <>
          <div className={`timeline-earned ${answer.yearCorrect ? 'earned' : ''}`}>
            <strong>{answer.yearCorrect ? t.check.timelineCardEarned : t.check.noTimelineCard}</strong>
            <span>{answer.yearCorrect ? t.check.bonusPoint : t.check.yearHint}</span>
          </div>
          <div className="result-score">
            <span>{t.check.roundTotal}<small>{scoreAnswer(answer)}/3 {t.check.regularPoints} + {Number(answer.yearCorrect)} {t.check.timelineBonus}</small></span>
            <strong>{scoreAnswer(answer) + Number(answer.yearCorrect)} <small> / 4 {t.check.points}</small></strong>
          </div>
          <div className="stage-actions"><span className="tolerance-note">{getTeamName(team, t.common.unnamedTeam).toUpperCase()}</span><PrimaryButton onClick={onNext}>{nextLabel} <span>↗</span></PrimaryButton></div>
        </>
      ) : (
        <div className="stage-actions"><span className="tolerance-note">{t.check.yearChecked}</span><PrimaryButton onClick={onLock}>{t.check.confirmScore} <span>↗</span></PrimaryButton></div>
      )}
    </div>
  )
}
