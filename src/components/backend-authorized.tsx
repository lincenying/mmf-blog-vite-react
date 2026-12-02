import React from 'react'
import { Navigate } from 'react-router'

import { globalState } from '@/store/global'
import { syncBackendSession } from '@/store/global/auth'

interface Props {
    readonly component: React.ComponentType<any>
    readonly location?: string
}

function BackendAuthorized(props: Props) {
    const { component: Component, ...rest } = props
    const global = useSelector(globalState)
    const dispatch = useDispatch()
    const [pending, setPending] = useState(!global.cookies.b_user)

    useMount(async () => {
        if (global.cookies.b_user) {
            return
        }
        await syncBackendSession(dispatch)
        setPending(false)
    })

    if (global.cookies.b_user) {
        return <Component {...rest} />
    }
    if (pending) {
        return (
            <div className="settings-main card">
                <div className="settings-main-content">加载中, 请稍等...</div>
            </div>
        )
    }
    return <Navigate replace state={{ from: rest.location }} to={{ pathname: '/backend' }} />
}
export default BackendAuthorized
