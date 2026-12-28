// WebGazer (GPL-3.0-or-later) loading, setup and teardown. Only gaze/ touches it.
//
// Privacy: the script and MediaPipe face model are served from this origin (public/), and
// saveDataAcrossSessions(false) stops WebGazer writing eye patches to IndexedDB.
// Frames and gaze points stay in memory in this tab.

export type WebGazer = {
  params: { faceMeshSolutionPath: string; videoViewerWidth: number; videoViewerHeight: number }
  saveDataAcrossSessions(v: boolean): void
  showVideo(v: boolean): void
  showFaceOverlay(v: boolean): void
  showFaceFeedbackBox(v: boolean): void
  showPredictionPoints(v: boolean): void
  setGazeListener(fn: (data: { x: number; y: number } | null) => void): void
  clearGazeListener(): void
  begin(): Promise<unknown>
  pause(): void
  end(): void
  removeMouseEventListeners(): void
  clearData(): Promise<void>
  getTracker(): { getPositions(): number[][] | null }
}

let script: Promise<WebGazer> | undefined

export function loadWebGazer() {
  return (script ??= new Promise<WebGazer>((resolve, reject) => {
    const el = document.createElement('script')
    el.src = '/vendor/webgazer.js'
    el.onload = () => resolve((window as unknown as { webgazer: WebGazer }).webgazer)
    el.onerror = () => {
      script = undefined
      el.remove()
      reject(new Error('Could not load the eye tracker'))
    }
    document.head.append(el)
  }))
}

/** The camera preview and gaze dot, shown only while calibrating. */
export function showPreview(wg: WebGazer, visible: boolean) {
  wg.showVideo(visible)
  wg.showFaceOverlay(visible)
  wg.showFaceFeedbackBox(visible)
  wg.showPredictionPoints(visible)
}

export function clearCalibration() {
  void (window as unknown as { webgazer?: WebGazer }).webgazer?.clearData()
}

export function configure(wg: WebGazer, preview: boolean) {
  wg.params.faceMeshSolutionPath = '/mediapipe/face_mesh'
  wg.params.videoViewerWidth = 240 // small enough to sit between the calibration dots
  wg.params.videoViewerHeight = 180
  wg.saveDataAcrossSessions(false)
  showPreview(wg, preview)
}

/** Stops the camera tracks and removes everything WebGazer added. */
export function release(wg: WebGazer) {
  const video = document.getElementById('webgazerVideoFeed') as HTMLVideoElement | null
  const stream = video?.srcObject as MediaStream | null
  stream?.getTracks().forEach((track) => track.stop())
  if (video) video.srcObject = null
  wg.pause()
  wg.clearGazeListener()
  wg.removeMouseEventListeners() // end() leaves these attached
  try {
    wg.end()
  } catch {
    // begin() failed before building its elements
  }
  document.getElementById('webgazerVideoContainer')?.remove()
  document.getElementById('webgazerGazeDot')?.remove()
}
