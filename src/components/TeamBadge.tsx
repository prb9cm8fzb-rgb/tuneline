import { getTeamName, type Team } from '../models/gameTypes'

export default function TeamBadge({ team, compact = false }: { team: Team; compact?: boolean }) {
  return (
    <span className={`team-badge ${compact ? 'compact' : ''}`}>
      <i className="team-dot" style={{ backgroundColor: team.color }} />
      <span>{getTeamName(team, 'Unnamed team')}</span>
    </span>
  )
}
