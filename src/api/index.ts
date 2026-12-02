import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'
import NProgress from 'nprogress'
import qs from 'qs'
import { setMessage } from '@/utils'
import { loadAuthSession, saveAuthSession } from '@/utils/session'
import config from './config'

declare module 'axios' {
    interface AxiosRequestConfig {
        /** 为 true 时不弹错误、不因登录失效跳转，用于启动时确认 HttpOnly 会话 */
        quiet?: boolean
    }
}

axios.defaults.withCredentials = true

axios.interceptors.request.use(
    (requestConfig) => {
        if (!requestConfig.quiet) {
            NProgress.start()
        }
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
    if (!response?.config?.quiet) {
        NProgress.done()
    }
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

function checkCode(res: { data?: unknown }, quiet = false) {
    const body = res?.data
    if (!body || typeof body !== 'object' || !('code' in body)) {
        const message = '接口返回异常'
        if (!quiet) {
            setMessage(message)
        }
        return fallbackBody(message)
    }
    const result = body as ResData<unknown>
    if (quiet) {
        return result
    }
    if (result.code === -500) {
        saveAuthSession(loadAuthSession(), { b_user: '' })
        window.location.href = '/backend'
    }
    else if (result.code === -400) {
        saveAuthSession(loadAuthSession(), { user: '', userid: '', username: '', useremail: '' })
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
        return checkCode(checkStatus(response), options.quiet) as ResData<T>
    }
    catch {
        if (!options.quiet) {
            NProgress.done()
            setMessage('网络异常，请稍后重试')
        }
        return fallbackBody('网络异常，请稍后重试') as ResData<T>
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
    file(url, data, quiet = false) {
        return request({
            method: 'post',
            url,
            data,
            quiet,
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
    },
    post(url, data, quiet = false) {
        return request({
            method: 'post',
            url: config.api + url,
            data: qs.stringify(data),
            quiet,
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            },
        })
    },
    get(url, params, quiet = false) {
        return request({
            method: 'get',
            url: config.api + url,
            params,
            quiet,
            timeout: config.timeout,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
    },
})

export default _api()
