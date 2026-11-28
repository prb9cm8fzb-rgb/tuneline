declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady?: () => void
    Spotify?: {
      Player: new (options: {
        name: string
        getOAuthToken: (callback: (token: string) => void) => void
        volume?: number
      }) => {
        connect: () => Promise<boolean>
        disconnect: () => void
        activateElement: () => Promise<void>
        addListener: (event: string, callback: (data: { device_id?: string; message?: string }) => void) => boolean
        pause: () => Promise<void>
        resume: () => Promise<void>
        seek: (position: number) => Promise<void>
        getCurrentState: () => Promise<{
          paused: boolean
          track_window: { current_track: { uri: string } }
        } | null>
      }
    }
  }
}

import { validSpotifyToken } from './spotifyAuth'

let player: NonNullable<Window['Spotify']>['Player'] extends new (...args: never[]) => infer T ? T | null : never = null
let ready = false
let currentDeviceId: string | null = null
let sdkPromise: Promise<void> | null = null
let initializationPromise: Promise<void> | null = null
let lastPlaybackError: string | null = null
let requestedTrackUri: string | null = null

const spotifyApi = 'https://api.spotify.com/v1'

function isIOSBrowser() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

async function playOnBrowser(uri: string, startMs: number, activation?: Promise<{ error?: unknown }>) {
  await initializeSpotifyPlayer()
  if (!player || !currentDeviceId) throw new Error('Spotify player is not ready.')
  const deviceId = currentDeviceId
  lastPlaybackError = null
  if (activation) {
    const result = await activation
    if (result.error) throw result.error
  } else {
    await player.activateElement()
  }

  const token = await validSpotifyToken()
  const transfer = await fetch(`${spotifyApi}/me/player`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ device_ids: [deviceId], play: false }),
  })
  if (!transfer.ok) throw new Error(`Could not select TuneLine as the Spotify player (${transfer.status}).`)
  requestedTrackUri = uri
  const startTrack = async () => {
    const play = await fetch(`${spotifyApi}/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ uris: [uri], position_ms: startMs }),
    })
    if (!play.ok) throw new Error(`Spotify could not start this track (${play.status}).`)
  }
  await startTrack()
  if (isIOSBrowser()) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (await waitForBrowserPlayback(uri, 8)) return
      if (attempt === 0) {
        lastPlaybackError = null
        await startTrack()
      }
    }
    if (lastPlaybackError) throw new Error(`Spotify could not play this track: ${lastPlaybackError}`)
    throw new Error('Spotify did not confirm audio playback. Tap Play Song to try this track again.')
  }
  await resumeBrowserPlayback()
}

async function waitForBrowserPlayback(uri: string, attempts = 12) {
  if (!player) throw new Error('Spotify browser player is not ready.')
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (lastPlaybackError) return false
    const state = await player.getCurrentState()
    if (state?.track_window.current_track.uri === uri && !state.paused) return true
    await new Promise((resolve) => window.setTimeout(resolve, 250))
  }
  return false
}

async function resumeBrowserPlayback() {
  if (!player) throw new Error('Spotify browser player is not ready.')
  try {
    await player.resume()
  } catch (reason) {
    const detail = reason instanceof Error ? ` ${reason.message}` : ''
    throw new Error(`Spotify could not resume audio.${detail} Try again and check the browser's sound output.`)
  }
  if (!requestedTrackUri || !await waitForBrowserPlayback(requestedTrackUri)) {
    if (lastPlaybackError) throw new Error(`Spotify could not play this track: ${lastPlaybackError}`)
    throw new Error('Spotify did not confirm audio playback. Try tapping Play Song again.')
  }
}

function loadSpotifySdk(): Promise<void> {
  if (window.Spotify) return Promise.resolve()
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://sdk.scdn.co/spotify-player.js'
    script.onerror = () => {
      sdkPromise = null
      reject(new Error('Could not load the Spotify playback SDK.'))
    }
    window.onSpotifyWebPlaybackSDKReady = () => resolve()
    document.head.append(script)
  })
  return sdkPromise
}

export function initializeSpotifyPlayer(): Promise<void> {
  if (ready && player && currentDeviceId) return Promise.resolve()
  if (initializationPromise) return initializationPromise
  initializationPromise = (async () => {
    await loadSpotifySdk()
    const Spotify = window.Spotify
    if (!Spotify) throw new Error('Spotify playback SDK did not initialize.')
    player = new Spotify.Player({
      name: 'TuneLine',
      getOAuthToken: (callback) => { void validSpotifyToken().then(callback) },
      volume: 0.8,
    })
    player.addListener('ready', ({ device_id }) => { currentDeviceId = device_id ?? null })
    player.addListener('playback_error', ({ message }) => {
      lastPlaybackError = message ?? 'Spotify could not play this track.'
    })
    player.addListener('autoplay_failed', () => {
      lastPlaybackError = 'The browser blocked playback. Tap the audio button to start it.'
    })
    const connected = await player.connect()
    if (!connected) throw new Error('Spotify could not connect to this device.')
    await new Promise<void>((resolve) => {
      const started = Date.now()
      const wait = () => {
        if (currentDeviceId || Date.now() - started > 8_000) return resolve()
        window.setTimeout(wait, 100)
      }
      wait()
    })
    if (!currentDeviceId) throw new Error('Spotify did not provide a playback device.')
    ready = true
  })().finally(() => {
    if (!ready || !currentDeviceId) initializationPromise = null
  })
  return initializationPromise
}

export async function playSpotifyFragment(uri: string, startMs: number): Promise<void> {
  const activation = player?.activateElement().then(
    () => ({}),
    (error: unknown) => ({ error }),
  )
  await playOnBrowser(uri, startMs, activation)
}

export async function pauseSpotify() {
  await player?.pause()
}
