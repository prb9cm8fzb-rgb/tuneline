import type { Team } from '../models/gameTypes'
import { teamColors } from '../store/gameStore'
import AnswerField from '../components/AnswerField'
import PrimaryButton from '../components/PrimaryButton'
import { useLanguage } from '../i18n'

export default function PlayersScreen({ teams, onUpdateTeam, onBack, onNext }: {
  teams: Team[]
  onUpdateTeam: (teamId: string, changes: Partial<Team>) => void
  onBack: () => void
  onNext: () => void
}) {
  const { t } = useLanguage()
  return (
    <div className="stage-content">
      <div className="step-kicker">{t.players.step}</div>
      <h2>{t.players.title}</h2>
      <p className="stage-description">{t.players.description}</p>
      <div className="team-grid">
        {teams.map((team, index) => {
          const used = teams.filter((other) => other.id !== team.id).map((other) => other.color)
          const players = Array.from({ length: 4 }, (_, playerIndex) =>
            team.players?.[playerIndex] ?? (playerIndex === 0 ? team.player1 : playerIndex === 1 ? team.player2 : ''),
          )
          return <article className="team-editor" key={team.id}>
            <div className="team-editor-head"><span>{t.players.team(String(index + 1).padStart(2, '0'))}</span><span className="color-preview" style={{ backgroundColor: team.color }} /></div>
            <div className="color-options">
              {teamColors.map((color) => (
                <button key={color} type="button" className={`color-choice ${team.color === color ? 'selected' : ''}`} style={{ backgroundColor: color }} disabled={used.includes(color)} onClick={() => onUpdateTeam(team.id, { color })} aria-label={t.players.chooseColor(color, index + 1)} />
              ))}
            </div>
            <div className="player-fields">
              {players.map((player, playerIndex) => (
                <AnswerField
                  key={playerIndex}
                  label={t.players.player(playerIndex + 1)}
                  value={player}
                  placeholder={t.players.placeholders[playerIndex]}
                  onChange={(value) => {
                    const updatedPlayers = [...players]
                    updatedPlayers[playerIndex] = value
                    onUpdateTeam(team.id, { players: updatedPlayers, player1: updatedPlayers[0], player2: updatedPlayers[1] })
                  }}
                />
              ))}
            </div>
          </article>
        })}
      </div>
      <div className="stage-actions"><PrimaryButton variant="secondary" onClick={onBack}>{t.players.back}</PrimaryButton><PrimaryButton onClick={onNext}>{t.players.nextMusic} <span>↗</span></PrimaryButton></div>
    </div>
  )
}
