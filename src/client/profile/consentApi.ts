import type { Consent } from '../../shared/types.ts'
import { request } from '../ui/request.ts'

export const fetchConsent = () => request<Consent>('/api/account/consent')
export const saveConsent = (camera: boolean, history: boolean) =>
  request<Consent>('/api/account/consent', 'PUT', { camera, history })
