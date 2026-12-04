import React from 'react'
import { Route, Routes } from 'react-router'
import { CSSTransition, TransitionGroup } from 'react-transition-group'

import Authorized from '@/components/frontend-authorized'
import FrontendNavigation from '@/components/frontend-navigation'
import ReloadPrompt from '@/components/reload-prompt'
import RouteSuspense from '@/components/route-suspense'
import Sign from '@/components/sign'
import { syncFrontendSession } from '@/store/global/auth'
import Main from './frontend/topics'

const About = lazy(() => import('./frontend/about'))
const Article = lazy(() => import('./frontend/article'))
const NotFound = lazy(() => import('./frontend/404'))
const UserAccount = lazy(() => import('./frontend/user-account'))
const UserPassword = lazy(() => import('./frontend/user-password'))

function Frontend() {
    const location = useLocation()
    const dispatch = useDispatch()
    const nodeRef = React.useRef(null)

    useMount(() => {
        syncFrontendSession(dispatch)
    })

    return (
        <div className="frontend">
            <FrontendNavigation />
            <TransitionGroup appear className="main-wrap">
                <CSSTransition
                    nodeRef={nodeRef} classNames="slide-left" in={false} key={location.key}
                    timeout={{ appear: 300, enter: 300, exit: 300 }}
                >
                    <Routes>
                        <Route element={<Main />} path="/" />
                        <Route element={<Main />} path="/trending/:by" />
                        <Route element={<Main />} path="/category/:id" />
                        <Route element={<Main />} path="/search/:key" />
                        <Route element={<RouteSuspense><Article /></RouteSuspense>} path="/article/:id" />
                        <Route element={<RouteSuspense><About /></RouteSuspense>} path="/about" />
                        <Route element={<RouteSuspense><Authorized component={UserAccount} /></RouteSuspense>} path="/user/account" />
                        <Route element={<RouteSuspense><Authorized component={UserPassword} /></RouteSuspense>} path="/user/password" />
                        <Route element={<RouteSuspense><NotFound /></RouteSuspense>} path="*" />
                    </Routes>
                </CSSTransition>
            </TransitionGroup>
            <Sign />
            <ReloadPrompt />
        </div>
    )
}

export default Frontend
