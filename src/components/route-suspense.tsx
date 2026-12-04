import type { ReactNode } from 'react'
import React from 'react'

export interface IRouteSuspenseProps {
    readonly children: ReactNode
}

const routeFallback = (
    <div className="main wrap">
        <div className="main-left">
            <div className="card card-answer">
                <div className="answer-content">加载中, 请稍等...</div>
            </div>
        </div>
    </div>
)

/**
 * 包住懒加载路由，chunk 返回前显示占位。
 */
function RouteSuspense(props: IRouteSuspenseProps) {
    const { children } = props

    return (
        <Suspense fallback={routeFallback}>
            {children}
        </Suspense>
    )
}

export default RouteSuspense
