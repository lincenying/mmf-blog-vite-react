import React from 'react'
import { useLocation } from 'react-router'

import RouteSuspense from '@/components/route-suspense'
import Frontend from './frontend'

import 'uno.css'
import '../assets/scss/style.scss'
import '../assets/css/hljs/googlecode.css'
import 'nprogress/nprogress.css'

const Backend = lazy(() => import('./backend'))

function App() {
    const location = useLocation()
    if (location.pathname.includes('backend')) {
        return (
            <RouteSuspense>
                <Backend />
            </RouteSuspense>
        )
    }

    return <Frontend />
}
export default App
