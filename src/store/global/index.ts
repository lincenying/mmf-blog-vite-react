import type { PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
import type { GlobalStore, Message, UserCookies } from '@/types'
import { createSlice } from '@reduxjs/toolkit'

/**
 * 读取单个 Cookie
 * @param name Cookie 名
 * @returns 解码后的值；不存在时返回 undefined
 */
function readCookie(name: string) {
    if (typeof document === 'undefined') {
        return undefined
    }
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const matched = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`))
    if (!matched?.[1]) {
        return undefined
    }
    try {
        return decodeURIComponent(matched[1])
    }
    catch {
        return matched[1]
    }
}

/**
 * 去掉后端 JSON Cookie 的包裹
 * @param value 原始 userid
 * @returns 纯 userid
 */
function normalizeUserId(value?: string) {
    if (!value) {
        return undefined
    }
    return value.replace('j:"', '').replace('"', '')
}

/**
 * 从 document.cookie 读取当前登录信息
 * @returns 前台与后台登录 Cookie
 */
export function readCookies(): UserCookies {
    return {
        b_user: readCookie('b_user'),
        user: readCookie('user'),
        userid: normalizeUserId(readCookie('userid')),
        username: readCookie('username'),
        useremail: readCookie('useremail'),
    }
}

const initialState: GlobalStore = {
    cookies: readCookies(),
    showLoginModal: false,
    showRegisterModal: false,
    message: {
        type: 'success',
        content: '',
    },
}

export const slice = createSlice({
    name: 'global',
    initialState,
    reducers: {
        setMessage: (state, action: PayloadAction<{ message: Message }>) => {
            let message = action.payload.message
            if (typeof message === 'string') {
                message = {
                    type: 'success',
                    title: '',
                    content: message,
                }
            }
            state.message = message
        },
        receiveCookies: (state, action: PayloadAction<UserCookies>) => {
            const { payload } = action
            state.cookies = {
                b_user: payload.b_user,
                user: payload.user,
                userid: payload.userid,
                username: payload.username,
                useremail: payload.useremail,
            }
        },
        showLoginModal: (state, action: PayloadAction<boolean>) => {
            const { payload } = action
            state.showLoginModal = payload
        },
        showRegisterModal: (state, action: PayloadAction<boolean>) => {
            const { payload } = action
            state.showRegisterModal = payload
        },
    },
})

export const { setMessage, receiveCookies, showLoginModal, showRegisterModal } = slice.actions

/**
 * 写入登录 Cookie 到 store
 * @param config 登录用户信息
 * @returns Redux action
 */
export function setCookies(config: UserCookies) {
    return receiveCookies(config)
}

interface ErrConfig {
    type: string
    message: Message
}

export const errConfig: ErrConfig = {
    type: 'setMessage',
    message: {
        type: 'error',
        content: 'api 接口错误',
    },
}

export const globalState = (state: RootState) => state.global

export default slice.reducer
