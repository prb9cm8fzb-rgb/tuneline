import { getTeamName, getTeamPlayers, type Team } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'
import { useLanguage } from '../i18n'

export default function FinalScoreScreen({ teams, songsPerTeam, onReview, onPlayAgain }: { teams: Team[]; songsPerTeam: number; onReview: () => void; onPlayAgain: () => void }) {
  const { t } = useLanguage()
  const leader = teams[0]
  const leaderScore = leader ? leader.guessingScore + leader.timelineScore : null
  const leaders = leader
    ? teams.filter((team) =>
        team.guessingScore + team.timelineScore === leaderScore
          && team.timelineScore === leader.timelineScore,
      )
    : []
  const isTie = leaders.length > 1
  const leaderIds = new Set(leaders.map((team) => team.id))
  return (
    <div className="stage-content final-screen">
      <div className="final-trophy">{isTie ? '=' : '✳'}</div><div className="step-kicker">{t.final.gameOver}</div><h2>{isTie ? t.final.tie : leader ? t.final.winner(getTeamName(leader, `${t.common.team} 1`), getTeamPlayers(leader).length) : t.final.generic}</h2>
      <p className="stage-description">{t.final.tieBreak}</p>
      <div className="final-score-list">{teams.map((team, index) => {
        const isLeader = leaderIds.has(team.id)
        return <div className={`final-score-row ${isLeader ? isTie ? 'tie' : 'winner' : ''}`} key={team.id}><span className="final-rank">{String(index + 1).padStart(2, '0')}</span><i className="team-dot" style={{ backgroundColor: team.color }} /><span className="final-team-names">{getTeamName(team, `${t.common.team} ${index + 1}`)}{isLeader && <small>{isTie ? t.final.tieBadge : t.final.winnerBadge}</small>}</span><span className="final-points">{team.guessingScore + team.timelineScore}<small> / {songsPerTeam * 4}</small></span><span className="final-breakdown">{team.guessingScore} {t.final.regular} · {team.timelineScore} {t.final.timelineCards} · +{team.timelineScore} {t.final.bonus}</span></div>
      })}</div>
      <div className="final-actions"><PrimaryButton variant="secondary" onClick={onReview}>{t.final.review}</PrimaryButton><PrimaryButton onClick={onPlayAgain}>{t.final.playAgain} <span>↗</span></PrimaryButton></div>
    </div>
  )
}
