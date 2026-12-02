interface PagePayload<T> {
    list?: T[]
    page?: number
}

/**
 * 合并分页列表。`page` 保存本次已请求的页码，加载更多时由调用方再加 1。
 * @param current 当前已展示的列表
 * @param payload 接口列表与请求页码
 * @returns 合并后的列表和当前页码
 */
export function mergePagedList<T>(current: T[], payload: PagePayload<T>) {
    const incoming = Array.isArray(payload.list) ? payload.list : []
    const page = Number(payload.page) || 1
    return {
        data: page === 1 ? incoming : current.concat(incoming),
        page,
    }
}
