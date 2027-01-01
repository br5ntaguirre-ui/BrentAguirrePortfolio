// Spotify's own embedded player, driven by its iFrame API: https://developer.spotify.com/documentation/embeds
export interface State { isPaused: boolean; position: number; duration: number }
export interface Player {
  loadEntity(link: string): void
  play(): void
  pause(): void
  resume(): void
  restart(): void
  destroy(): void
  addListener(event: 'ready', heard: () => void): void
  addListener(event: 'playback_update', heard: (state: { data: State }) => void): void
}
interface Api {
  createController(el: HTMLElement, options: { url: string; width: string; height: number }, made: (player: Player) => void): void
}

let api: Promise<Api> | undefined

// The script is only fetched where a player is shown.
export function spotify() {
  return (api ??= new Promise<Api>((done, failed) => {
    ;(window as unknown as { onSpotifyIframeApiReady: (found: Api) => void }).onSpotifyIframeApiReady = done
    const script = document.createElement('script')
    script.src = 'https://open.spotify.com/embed/iframe-api/v1'
    script.async = true
    script.onerror = () => {
      api = undefined
      failed(new Error('Spotify could not be reached'))
    }
    document.head.append(script)
  }))
}
