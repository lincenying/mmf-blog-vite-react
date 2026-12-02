import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'
import NProgress from 'nprogress'
import qs from 'qs'
import { setMessage } from '@/utils'
import config from './config'

axios.interceptors.request.use(
    (requestConfig) => {
        NProgress.start()
        return requestConfig
    },
    error => Promise.reject(error),
)

axios.interceptors.response.use(
    response => response,
    (error) => {
        if (error?.response) {
            return error.response as AxiosResponse
        }
        return Promise.reject(error)
    },
)

function fallbackBody(message: string) {
    return {
        code: -1,
        message,
        data: null,
    }
}

function checkStatus(response?: AxiosResponse) {
    NProgress.done()
    if (!response) {
        return { data: fallbackBody('网络异常，请稍后重试') }
    }
    if (response.status === 200 || response.status === 304) {
        return response
    }
    const body = response.data
    if (body && typeof body === 'object' && 'code' in body) {
        return response
    }
    return {
        data: fallbackBody(response.statusText || '请求失败'),
    }
}

function checkCode(res: { data?: unknown }) {
    const body = res?.data
    if (!body || typeof body !== 'object' || !('code' in body)) {
        const message = '接口返回异常'
        setMessage(message)
        return fallbackBody(message)
    }
    const result = body as ResData<unknown>
    if (result.code === -500) {
        window.location.href = '/backend'
    }
    else if (result.code === -400) {
        window.location.href = '/'
    }
    else if (result.code !== 200) {
        setMessage(result.message || '请求失败')
    }
    return result
}

/**
 * 统一发起请求，并把网络异常转成可消费的业务响应
 * @param options axios 请求配置
 * @returns 统一响应体
 */
async function request<T>(options: AxiosRequestConfig): Promise<ResData<T>> {
    try {
        const response = await axios(options)
        return checkCode(checkStatus(response)) as ResData<T>
    }
    catch {
        NProgress.done()
        const message = '网络异常，请稍后重试'
        setMessage(message)
        return fallbackBody(message) as ResData<T>
    }
}

type API = () => ApiClientReturn

/**
 * axios Api 封装
 * @returns ApiClientReturn
 * @example
 * ```
 * get(url: '/api/url', params: {}, headers: {})
 * post(url: '/api/url', data: {}, headers: {})
 * file(url: '/api/url', data: {}, headers: {})
 * ```
 */
const _api: API = () => ({
    file(url, data) {
        return request({
            method: 'post',
            url,
            data,
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
    },
    post(url, data) {
        return request({
            method: 'post',
            url: config.api + url,
            data: qs.stringify(data),
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            },
        })
    },
    get(url, params) {
        return request({
            method: 'get',
            url: config.api + url,
            params,
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
    },
})

export default _api()
