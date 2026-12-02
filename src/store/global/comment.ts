import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '..'

import type { Comment, CommentStore } from '@/types'
import { createSlice } from '@reduxjs/toolkit'
import api from '@/api'
import { errConfig, setMessage } from '.'
import { mergePagedList } from '../paged-list'

const initialState: CommentStore = {
    lists: {
        data: [],
        hasNext: 0,
        page: 1,
        pathname: '',
    },
}

export const slice = createSlice({
    name: 'comment',
    initialState,
    reducers: {
        receiveCommentList: (state, action: PayloadAction<{ list?: Comment[], pathname?: string, hasNext?: number | boolean, hasPrev?: number | boolean, page?: number }>) => {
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
        insertCommentItem: (state, action: PayloadAction<Comment>) => {
            const data = [action.payload].concat(state.lists.data)
            state.lists.data = data
        },
        deleteComment: (state, action: PayloadAction<string>) => {
            const obj = state.lists.data.find(ii => ii._id === action.payload)
            if (obj) {
                obj.is_delete = 1
            }
        },
        recoverComment: (state, action: PayloadAction<string>) => {
            const obj = state.lists.data.find(ii => ii._id === action.payload)
            if (obj) {
                obj.is_delete = 0
            }
        },
    },
})

export const { receiveCommentList, insertCommentItem, deleteComment, recoverComment } = slice.actions

export async function getCommentList(config: Record<string, any>) {
    const { code, data } = await api.get<ResDataLists<Comment>>('frontend/comment/list', config)
    if (code === 200) {
        return receiveCommentList({ ...(data ?? {}), ...config })
    }

    return setMessage(errConfig)
}

export const commentState = (state: RootState) => state.comment.lists

export default slice.reducer
