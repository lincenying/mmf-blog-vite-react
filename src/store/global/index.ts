import type { PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '..'
import type { GlobalStore, Message, UserCookies } from '@/types'
import { createSlice } from '@reduxjs/toolkit'
import { loadAuthSession, saveAuthSession } from '@/utils/session'

const initialState: GlobalStore = {
    cookies: loadAuthSession(),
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
        receiveCookies: (state, action: PayloadAction<Partial<UserCookies>>) => {
            state.cookies = saveAuthSession(state.cookies, action.payload)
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
 * 更新登录标记。HttpOnly Cookie 由浏览器自动携带，这里只记录界面需要的登录态。
 * @param config 要合并的登录字段，空字符串表示清除
 * @returns Redux action
 */
export function setCookies(config: Partial<UserCookies>) {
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
