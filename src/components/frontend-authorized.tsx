import React from 'react'
import { Navigate } from 'react-router'
import { globalState } from '@/store/global'
import { syncFrontendSession } from '@/store/global/auth'

interface Props {
    readonly component: React.ComponentType<any>
    readonly location?: string
}

function FrontendAuthorized(props: Props) {
    const { component: Component, ...rest } = props
    const global = useSelector(globalState)
    const dispatch = useDispatch()
    const [pending, setPending] = useState(!global.cookies.user)

    useMount(async () => {
        if (global.cookies.user) {
            return
        }
        await syncFrontendSession(dispatch)
        setPending(false)
    })

    if (global.cookies.user) {
        return <Component {...rest} />
    }
    if (pending) {
        return (
            <div className="main wrap">
                <div className="main-left">
                    <div className="card card-answer">
                        <div className="answer-content">加载中, 请稍等...</div>
                    </div>
                </div>
            </div>
        )
    }
    return <Navigate replace state={{ from: rest.location }} to={{ pathname: '/' }} />
}
export default FrontendAuthorized
