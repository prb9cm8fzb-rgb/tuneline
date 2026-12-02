import type { Team } from '../models/gameTypes'
import { teamColors } from '../store/gameStore'
import AnswerField from '../components/AnswerField'
import PrimaryButton from '../components/PrimaryButton'

export default function PlayersScreen({ teams, onUpdateTeam, onBack, onNext }: {
  teams: Team[]
  onUpdateTeam: (teamId: string, changes: Partial<Team>) => void
  onBack: () => void
  onNext: () => void
}) {
  return (
    <div className="stage-content">
      <div className="step-kicker">01 / TEAM SETUP</div>
      <h2>Who's playing?</h2>
      <p className="stage-description">Pick a color and enter 1-4 player names. All names are optional.</p>
      <div className="team-grid">
        {teams.map((team, index) => {
          const used = teams.filter((other) => other.id !== team.id).map((other) => other.color)
          const players = Array.from({ length: 4 }, (_, playerIndex) =>
            team.players?.[playerIndex] ?? (playerIndex === 0 ? team.player1 : playerIndex === 1 ? team.player2 : ''),
          )
          return <article className="team-editor" key={team.id}>
            <div className="team-editor-head"><span>TEAM {String(index + 1).padStart(2, '0')}</span><span className="color-preview" style={{ backgroundColor: team.color }} /></div>
            <div className="color-options">
              {teamColors.map((color) => (
                <button key={color} type="button" className={`color-choice ${team.color === color ? 'selected' : ''}`} style={{ backgroundColor: color }} disabled={used.includes(color)} onClick={() => onUpdateTeam(team.id, { color })} aria-label={`Choose ${color} for team ${index + 1}`} />
              ))}
            </div>
            <div className="player-fields">
              {players.map((player, playerIndex) => (
                <AnswerField
                  key={playerIndex}
                  label={`PLAYER ${playerIndex + 1}`}
                  value={player}
                  placeholder={['e.g. Alex', 'e.g. Sam', 'e.g. Jamie', 'e.g. Taylor'][playerIndex]}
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
      <div className="stage-actions"><PrimaryButton variant="secondary" onClick={onBack}>BACK</PrimaryButton><PrimaryButton onClick={onNext}>NEXT: MUSIC <span>↗</span></PrimaryButton></div>
    </div>
  )
}
