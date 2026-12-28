import type { Baseline, NudgeReport, SessionReport, SweepSample } from '../../shared/types.ts'
import { request } from '../ui/request.ts'

export const fetchBaseline = (docId: string) => request<Baseline>(`/api/history/${docId}`)
export const sendNudge = (report: NudgeReport) => request('/api/history/nudges', 'POST', report)
export const sendSweeps = (sample: SweepSample) => request('/api/history/sweeps', 'POST', sample)
export const forgetHistory = () => request('/api/history', 'DELETE')

/** `keepalive` lets the last report leave as the page closes. */
export const sendSession = (id: string, report: SessionReport) =>
  fetch(`/api/history/sessions/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(report),
    keepalive: true,
  })
