import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '..'

import type { Article, ArticleStoreList } from '@/types'
import { createSlice } from '@reduxjs/toolkit'
import api from '@/api'
import { errConfig, setMessage } from '../global'
import { mergePagedList } from '../paged-list'

const initialState: { lists: ArticleStoreList } = {
    lists: {
        data: [],
        hasNext: 0,
        page: 1,
        pathname: '',
    },
}

export const slice = createSlice({
    name: 'topics',
    initialState,
    reducers: {
        receiveTopics: (state, action: PayloadAction<{ list?: Article[], hasNext?: number | boolean, page?: number, pathname?: string }>) => {
            const { list, hasNext, page, pathname } = action.payload
            const merged = mergePagedList(state.lists.data, { list, page })
            state.lists = {
                data: merged.data,
                hasNext: hasNext ? 1 : 0,
                page: merged.page,
                pathname: pathname || '',
            }
        },
        increaseTopicsCommentCount: (state, action: PayloadAction<string>) => {
            const obj = state.lists.data.find(item => item._id === action.payload)
            if (obj) {
                obj.comment_count += 1
            }
        },
        updateTopicsLikeState: (state, action: PayloadAction<string>) => {
            const obj = state.lists.data.find(item => item._id === action.payload)
            if (obj) {
                obj.like = obj.like_status ? obj.like - 1 : obj.like + 1
                obj.like_status = !obj.like_status
            }
        },
    },
})

export const { receiveTopics, increaseTopicsCommentCount, updateTopicsLikeState } = slice.actions

export async function getTopics(config: Record<string, any>) {
    const { code, data } = await api.get<ResDataLists<Article[]>>('frontend/article/list', config)
    if (code === 200) {
        return receiveTopics({ ...(data ?? {}), ...config })
    }

    return setMessage(errConfig)
}

export const topicsState = (state: RootState) => state.topics.lists

export default slice.reducer
