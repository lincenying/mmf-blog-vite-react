import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'

interface Props {
    children?: ReactNode
}

export default function ScrollToTop(props: Props) {
    const { pathname } = useLocation()
    const isFirst = useRef(true)

    useEffect(() => {
        if (isFirst.current) {
            isFirst.current = false
            return
        }
        window.scrollTo(0, 0)
    }, [pathname])

    return props.children
}
