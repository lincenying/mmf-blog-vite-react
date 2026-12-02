import type { AppDispatch } from '..'
import type { User, UserCookies } from '@/types'
import api from '@/api'
import { setCookies } from '.'

/**
 * 用 HttpOnly Cookie 向账号接口确认前台登录态，并写入展示资料。
 * @param dispatch Redux dispatch
 * @returns 是否已登录
 */
export async function syncFrontendSession(dispatch: AppDispatch) {
    const { code, data } = await api.get<User>('frontend/user/account', undefined, true)
    if (code === 200 && data) {
        dispatch(setCookies({
            user: '1',
            userid: data._id,
            username: data.username,
            useremail: data.email,
        }))
        return true
    }
    if (code === -400) {
        dispatch(setCookies({
            user: '',
            userid: '',
            username: '',
            useremail: '',
        }))
    }
    return false
}

/**
 * 用 HttpOnly Cookie 向后台接口确认管理员登录态。
 * @param dispatch Redux dispatch
 * @returns 是否已登录
 */
export async function syncBackendSession(dispatch: AppDispatch) {
    const { code } = await api.get('backend/admin/list', { page: 1, limit: 1 }, true)
    if (code === 200) {
        dispatch(setCookies({ b_user: '1' }))
        return true
    }
    if (code === -500) {
        dispatch(setCookies({ b_user: '' }))
    }
    return false
}

/**
 * 把登录接口返回的资料转成登录标记。
 * @param data 登录接口 data
 * @param username 表单里的昵称
 * @returns 可写入 store 的字段
 */
export function toUserSession(data: unknown, username: string): Partial<UserCookies> {
    const session: Partial<UserCookies> = {
        user: '1',
        username,
    }
    if (!data || typeof data !== 'object') {
        return session
    }
    const row = data as Record<string, unknown>
    const userid = row.userid || row._id
    const name = row.username
    const email = row.useremail || row.email
    if (typeof userid === 'string' && userid) {
        session.userid = userid
    }
    if (typeof name === 'string' && name) {
        session.username = name
    }
    if (typeof email === 'string' && email) {
        session.useremail = email
    }
    return session
}
