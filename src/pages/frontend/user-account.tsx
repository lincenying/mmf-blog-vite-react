import type { User } from '@/types'

import React from 'react'
import api from '@/api'
import AInput from '@/components/a-input'

import Account from '@/components/aside-account'
import { globalState, setCookies } from '@/store/global'
import { isEmail } from '@/utils'

export default function UserAccount() {
    const dispatch = useDispatch()
    const global = useSelector(globalState)

    const [state, setState] = useSetState({
        username: '',
        email: '',
    })

    const getUser = async () => {
        const { code, data } = await api.get<User>('frontend/user/account')
        if (code === 200) {
            setState({
                username: data.username,
                email: data.email,
            })
        }
    }

    useMount(async () => {
        await getUser()
    })

    const handleModify = useLockFn(async () => {
        if (!state.email) {
            return setMessage('请填写邮箱地址!')
        }

        else if (!isEmail(state.email)) {
            return setMessage('邮箱格式错误!')
        }

        const { code, message } = await api.post('frontend/user/account', {
            ...state,
            id: global.cookies.userid,
        })

        if (code === 200) {
            setMessage({ type: 'success', content: message })
            dispatch(setCookies({
                ...global.cookies,
                useremail: state.email,
            }))
        }
    })

    return (
        <div className="main wrap">
            <div className="main-left">
                <div className="home-feeds cards-wrap">
                    <div className="settings-main card">
                        <div className="settings-main-content">
                            <AInput title="昵称">
                                <input
                                    className="base-input" name="username" placeholder="昵称" readOnly
                                    type="text" value={state.username}
                                />
                                <span className="input-info error">请输入昵称</span>
                            </AInput>
                            <AInput title="邮箱">
                                <input
                                    className="base-input"
                                    name="email"
                                    onChange={e => setState({ email: e.target.value })}
                                    placeholder="邮箱"
                                    type="text"
                                    value={state.email}
                                />
                                <span className="input-info error">请输入邮箱</span>
                            </AInput>
                        </div>
                        <div className="settings-footer">
                            <a className="btn btn-yellow" href={undefined} onClick={handleModify}>保存设置</a>
                        </div>
                    </div>
                </div>
            </div>
            <div className="main-right">
                <Account />
            </div>
        </div>
    )
}
