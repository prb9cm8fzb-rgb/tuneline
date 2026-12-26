import type { Team } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'
import TeamBadge from '../components/TeamBadge'
import { useLanguage } from '../i18n'

export default function ReadyScreen({ team, round, total, duration, onReady }: {
  team: Team
  round: number
  total: number
  duration: number
  onReady: () => void
}) {
  const { t } = useLanguage()
  return (
    <div className="ready-screen">
      <div className="ready-disc"><span>♫</span></div>
      <div className="step-kicker">{t.ready.round(round, total)}</div>
      <h2>{t.ready.title}</h2>
      <TeamBadge team={team} />
      <p className="stage-description">{t.ready.description(duration)}</p>
      <PrimaryButton onClick={onReady}>{t.ready.button} <span>↗</span></PrimaryButton>
    </div>
  )
}
