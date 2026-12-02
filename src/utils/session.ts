import type { UserCookies } from '@/types'

const SESSION_KEY = 'mmf-auth'
const SESSION_KEYS = ['user', 'b_user', 'userid', 'username', 'useremail'] as const

/**
 * 读取本地保存的登录标记。HttpOnly Cookie 不能被脚本读取，这里只保存是否登录和展示用资料。
 * @returns 登录标记
 */
export function loadAuthSession(): UserCookies {
    if (typeof localStorage === 'undefined') {
        return {}
    }
    try {
        const raw = localStorage.getItem(SESSION_KEY)
        if (!raw) {
            return {}
        }
        const parsed: unknown = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') {
            return {}
        }
        const source = parsed as Record<string, unknown>
        const cookies: UserCookies = {}
        for (const key of SESSION_KEYS) {
            const value = source[key]
            if (typeof value === 'string' && value !== '') {
                cookies[key] = value
            }
        }
        return cookies
    }
    catch {
        return {}
    }
}

/**
 * 合并并保存登录标记。空字符串表示清除该字段。
 * @param cookies 当前登录标记
 * @param patch 要更新的字段
 * @returns 合并后的登录标记
 */
export function saveAuthSession(cookies: UserCookies, patch: Partial<UserCookies> = {}) {
    const merged: UserCookies = { ...cookies, ...patch }
    const next: UserCookies = {}
    for (const key of SESSION_KEYS) {
        const value = merged[key]
        if (typeof value === 'string' && value !== '') {
            next[key] = value
        }
    }
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SESSION_KEY, JSON.stringify(next))
    }
    return next
}
