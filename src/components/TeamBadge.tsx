import { getTeamName, type Team } from '../models/gameTypes'
import { useLanguage } from '../i18n'

export default function TeamBadge({ team, compact = false }: { team: Team; compact?: boolean }) {
  const { t } = useLanguage()
  return (
    <span className={`team-badge ${compact ? 'compact' : ''}`}>
      <i className="team-dot" style={{ backgroundColor: team.color }} />
      <span>{getTeamName(team, t.common.unnamedTeam)}</span>
    </span>
  )
}
