import type { Team } from '../models/gameTypes'
import TeamBadge from './TeamBadge'
import { useLanguage } from '../i18n'

export default function Scoreboard({ teams, activeTeamId, compact = false }: {
  teams: Team[]
  activeTeamId?: string
  compact?: boolean
}) {
  const { t } = useLanguage()
  return (
    <div className={`scoreboard ${compact ? 'scoreboard-compact' : ''}`}>
      {teams.map((team, index) => (
        <div className={`score-row ${team.id === activeTeamId ? 'score-row-active' : ''}`} key={team.id}>
          <div className="score-card-heading">
            <span className="score-rank">{t.scoreboard.rank(String(index + 1).padStart(2, '0'))}</span>
            {team.id === activeTeamId && <span className="score-current-turn">{t.scoreboard.playing}</span>}
          </div>
          <div className="score-card-main">
            <TeamBadge team={team} compact />
            <strong>{team.guessingScore + team.timelineScore}<small>{t.scoreboard.points}</small></strong>
          </div>
        </div>
      ))}
    </div>
  )
}
