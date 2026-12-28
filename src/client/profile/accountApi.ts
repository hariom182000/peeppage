import type { Account, Profile } from '../../shared/types.ts'
import { request } from '../ui/request.ts'

export const fetchAccount = () => request<Account>('/api/account')
export const updateProfile = (profile: Profile) => request<Account>('/api/account', 'PUT', profile)
export const deleteAccount = (password: string) => request('/api/account', 'DELETE', { password })
export const saveLanguage = (language: string) => request('/api/account/language', 'PUT', { language })
