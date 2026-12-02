import { getTeamName, getTeamPlayers, type Team } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'

export default function FinalScoreScreen({ teams, songsPerTeam, onReview, onPlayAgain }: { teams: Team[]; songsPerTeam: number; onReview: () => void; onPlayAgain: () => void }) {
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
      <div className="final-trophy">{isTie ? '=' : '✳'}</div><div className="step-kicker">GAME OVER</div><h2>{isTie ? "It's a tie!" : leader ? `${getTeamName(leader, 'Team 1')} ${getTeamPlayers(leader).length > 1 ? 'win' : 'wins'}!` : 'What a soundtrack.'}</h2>
      <p className="stage-description">Teams tied on points are ranked by timeline cards. If those are tied too, the game is a draw.</p>
      <div className="final-score-list">{teams.map((team, index) => {
        const isLeader = leaderIds.has(team.id)
        return <div className={`final-score-row ${isLeader ? isTie ? 'tie' : 'winner' : ''}`} key={team.id}><span className="final-rank">{String(index + 1).padStart(2, '0')}</span><i className="team-dot" style={{ backgroundColor: team.color }} /><span className="final-team-names">{getTeamName(team, `Team ${index + 1}`)}{isLeader && <small>{isTie ? 'TIE' : 'WINNER'}</small>}</span><span className="final-points">{team.guessingScore + team.timelineScore}<small> / {songsPerTeam * 4}</small></span><span className="final-breakdown">{team.guessingScore} REGULAR · {team.timelineScore} TIMELINE CARDS · +{team.timelineScore} BONUS</span></div>
      })}</div>
      <div className="final-actions"><PrimaryButton variant="secondary" onClick={onReview}>REVIEW GAME</PrimaryButton><PrimaryButton onClick={onPlayAgain}>PLAY AGAIN <span>↗</span></PrimaryButton></div>
    </div>
  )
}
