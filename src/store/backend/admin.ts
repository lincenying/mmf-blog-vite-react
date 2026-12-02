import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '..'

import type { AdminStore, AdminStoreItem, User } from '@/types'
import { createSlice } from '@reduxjs/toolkit'
import api from '@/api'
import { errConfig, setMessage } from '../global'
import { mergePagedList } from '../paged-list'

const initialState: AdminStore = {
    lists: {
        hasNext: 0,
        hasPrev: 0,
        pathname: '',
        page: 1,
        data: [],
    },
    item: {
        data: null,
        pathname: '',
    },
}

export const slice = createSlice({
    name: 'backendAdmin',
    initialState,
    reducers: {
        /** 接收管理员列表 */
        receiveAdminList: (state, action: PayloadAction<{ list?: User[], pathname?: string, hasNext?: number | boolean, hasPrev?: number | boolean, page?: number }>) => {
            const { list, pathname, hasNext, hasPrev, page } = action.payload
            const merged = mergePagedList(state.lists.data, { list, page })
            state.lists = {
                data: merged.data,
                hasNext: hasNext ? 1 : 0,
                hasPrev: hasPrev ? 1 : 0,
                page: merged.page,
                pathname: pathname || '',
            }
        },
        receiveAdminItem: (state, action: PayloadAction<AdminStoreItem>) => {
            const { data, pathname } = action.payload
            state.item = {
                data,
                pathname,
            }
        },
        updateAdminItem: (state, action: PayloadAction<User>) => {
            const { lists } = state
            const data = action.payload
            const index = lists.data.findIndex(ii => ii._id === data._id)
            if (index > -1) {
                lists.data.splice(index, 1, data)
            }

            state.lists = lists
        },
        deleteAdmin: (state, action: PayloadAction<string>) => {
            const id = action.payload
            const obj = state.lists.data.find(ii => ii._id === id)
            if (obj) {
                obj.is_delete = 1
            }
        },
        recoverAdmin: (state, action: PayloadAction<string>) => {
            const id = action.payload
            const obj = state.lists.data.find(ii => ii._id === id)
            if (obj) {
                obj.is_delete = 0
            }
        },
    },
})

export const { receiveAdminList, receiveAdminItem, updateAdminItem, deleteAdmin, recoverAdmin } = slice.actions

export async function getAdminList(config: Record<string, any>) {
    const { code, data } = await api.get<ResDataLists<User[]>>('backend/admin/list', config)
    if (code === 200) {
        return receiveAdminList({ ...(data ?? {}), ...config })
    }

    return setMessage(errConfig)
}
export async function getAdminItem(config: Record<string, any>) {
    const { code, data } = await api.get<User>('backend/admin/item', config)
    if (code === 200) {
        return receiveAdminItem({ data, ...config })
    }

    return setMessage(errConfig)
}

export const adminState = (state: RootState) => state.backendAdmin

export default slice.reducer
