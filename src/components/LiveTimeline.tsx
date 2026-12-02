import { getTeamName, type RoundAnswer, type Song, type Team } from '../models/gameTypes'

export default function LiveTimeline({ songs, answers, teams }: {
  songs: Song[]
  answers: RoundAnswer[]
  teams: Team[]
}) {
  const earnedCards = answers
    .filter((answer) => answer.completed && answer.yearCorrect)
    .map((answer) => ({
      answer,
      song: songs.find((song) => song.id === answer.songId),
    }))
    .filter((card): card is { answer: RoundAnswer; song: Song } => Boolean(card.song))
  const cardsByTeam = teams.map((team) => ({
    team,
    cards: earnedCards
      .filter(({ answer }) => answer.teamId === team.id)
      .sort((a, b) => a.song.releaseYear - b.song.releaseYear || a.answer.roundNumber - b.answer.roundNumber),
  }))

  return (
    <section className="live-timeline" aria-label="Team timelines">
      <div className="live-timeline-heading"><strong>TEAM TIMELINES</strong><span>Each team builds its own timeline</span></div>
      <div className="live-timeline-teams">
        {cardsByTeam.map(({ team, cards }) => (
          <div className="live-timeline-team" key={team.id}>
            <div className="live-timeline-team-heading">
              <span className="team-dot" style={{ backgroundColor: team.color }} />
              <strong>{getTeamName(team, `Team ${team.id}`)}</strong>
              <small>{cards.length} {cards.length === 1 ? 'CARD' : 'CARDS'}</small>
            </div>
            {cards.length ? (
              <div className="live-timeline-track">
                {cards.map(({ answer, song }) => (
                  <article className="live-timeline-card" key={answer.id} style={{ borderColor: team.color }} aria-label={`${song.title}, ${song.releaseYear}`}>
                    <strong>{song.artist}</strong>
                    <span>{song.title}</span>
                    <b>{song.releaseYear}</b>
                    <small>♫ ROUND {answer.roundNumber}</small>
                  </article>
                ))}
              </div>
            ) : <p className="empty-timeline">No cards yet</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
