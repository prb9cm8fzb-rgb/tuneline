import { useState } from 'react'
import type { SpotifyPlaylist } from '../services/spotifyApi'
import PrimaryButton from '../components/PrimaryButton'
import type { Game } from '../models/gameTypes'
import { useLanguage } from '../i18n'

export default function MusicScreen({ game, connected, playlists, selectedPlaylist, trackCount, loadingPlaylists, loadingSongs, configured, configurationHelp, onConnect, onSelectPlaylist, onSpotifyStart, onBack }: {
  game: Game
  connected: boolean
  playlists: SpotifyPlaylist[]
  selectedPlaylist: string
  trackCount: number
  loadingPlaylists: boolean
  loadingSongs: boolean
  configured: boolean
  configurationHelp: string
  onConnect: () => void
  onSelectPlaylist: (playlistId: string) => void
  onSpotifyStart: () => void
  onBack: () => void
}) {
  const { t } = useLanguage()
  const required = game.settings.numberOfTeams * game.settings.songsPerTeam
  const [playlistInfoOpen, setPlaylistInfoOpen] = useState(false)
  return (
    <div className="stage-content music-content">
      <div className="step-kicker">{t.music.step}</div>
      <h2>{t.music.title}</h2>
      <p className="stage-description">{t.music.description}</p>
      <div className="music-options">
        <article className="music-option spotify-option">
          <div className="music-option-icon spotify-icon">◖</div>
          <div className="music-option-copy">
            <span className="option-tag">{t.music.yourMusic}</span>
            <div className="music-title-row">
              <h3>{connected ? t.music.spotifyConnected : t.music.connectSpotify}</h3>
              <button
                type="button"
                className="playlist-info-button"
                aria-label={t.music.playlistInfo}
                aria-expanded={playlistInfoOpen}
                aria-controls="spotify-playlist-info"
                onClick={() => setPlaylistInfoOpen((open) => !open)}
              >
                i
              </button>
            </div>
            <p>{t.music.playlistIntro(required)}</p>
            {playlistInfoOpen && (
              <aside className="playlist-info" id="spotify-playlist-info" aria-labelledby="spotify-playlist-info-title">
                <strong id="spotify-playlist-info-title">{t.music.playlistInfo}</strong>
                <p>{t.music.playlistInfoDescription}</p>
                <p>{t.music.tracksRequired(required)}</p>
                <button type="button" className="playlist-info-close" onClick={() => setPlaylistInfoOpen(false)}>{t.music.close}</button>
              </aside>
            )}
          </div>
          {!connected ? (
            <div className="spotify-connect"><PrimaryButton variant="secondary" onClick={onConnect}>{t.music.connectSpotify.toUpperCase()}</PrimaryButton><small>{configured ? t.music.signInHelp : configurationHelp}</small></div>
          ) : (
            <div className="playlist-picker">
              {loadingPlaylists ? <span className="loading-label">{t.music.loadingPlaylists}</span> : <select value={selectedPlaylist} onChange={(event) => onSelectPlaylist(event.target.value)}><option value="">{t.music.choosePlaylist}</option>{playlists.map((playlist) => <option value={playlist.id} key={playlist.id}>{playlist.name} · {playlist.trackCount} {t.music.tracks}</option>)}</select>}
              {selectedPlaylist && <span className="track-count">{loadingSongs ? t.music.loadingTracks : t.music.trackCount(trackCount)} · {t.music.needed(required)}</span>}
              <PrimaryButton disabled={!selectedPlaylist || loadingSongs || trackCount < required} onClick={onSpotifyStart}>{t.music.dealTracks} <span>↗</span></PrimaryButton>
            </div>
          )}
        </article>
      </div>
      <div className="stage-actions"><PrimaryButton variant="quiet" onClick={onBack}>{t.music.backToTeams}</PrimaryButton></div>
    </div>
  )
}
