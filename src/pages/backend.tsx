import React from 'react'
import { Route, Routes } from 'react-router'

import Authorized from '@/components/backend-authorized'
import BackendMenu from '@/components/backend-menu'
import FrontendNavigation from '@/components/frontend-navigation'
import ReloadPrompt from '@/components/reload-prompt'
import RouteSuspense from '@/components/route-suspense'

const AdminList = lazy(() => import('./backend/admin-list'))
const AdminModify = lazy(() => import('./backend/admin-modify'))
const ArticleInsert = lazy(() => import('./backend/article-insert'))
const ArticleList = lazy(() => import('./backend/article-list'))
const ArticleModify = lazy(() => import('./backend/article-modify'))
const CategoryInsert = lazy(() => import('./backend/category-insert'))
const CategoryList = lazy(() => import('./backend/category-list'))
const CategoryModify = lazy(() => import('./backend/category-modify'))
const Comment = lazy(() => import('./backend/comment'))
const Login = lazy(() => import('./backend/login'))
const UserList = lazy(() => import('./backend/user-list'))
const UserModify = lazy(() => import('./backend/user-modify'))

function Backend() {
    const location = useLocation()
    return (
        <div className="backend">
            <FrontendNavigation />
            <div className="main wrap">
                <div className="main-left">
                    <div className="home-feeds cards-wrap">
                        <Routes key={location.pathname}>
                            <Route element={<RouteSuspense><Login /></RouteSuspense>} path="/backend" />
                            <Route element={<RouteSuspense><Authorized component={AdminList} /></RouteSuspense>} path="/backend/admin/list" />
                            <Route element={<RouteSuspense><Authorized component={AdminModify} /></RouteSuspense>} path="/backend/admin/modify/:id" />
                            <Route element={<RouteSuspense><Authorized component={ArticleList} /></RouteSuspense>} path="/backend/article/list" />
                            <Route element={<RouteSuspense><Authorized component={ArticleInsert} /></RouteSuspense>} path="/backend/article/insert" />
                            <Route element={<RouteSuspense><Authorized component={ArticleModify} /></RouteSuspense>} path="/backend/article/modify/:id" />
                            <Route element={<RouteSuspense><Authorized component={Comment} /></RouteSuspense>} path="/backend/article/comment/:id" />
                            <Route element={<RouteSuspense><Authorized component={CategoryList} /></RouteSuspense>} path="/backend/category/list" />
                            <Route element={<RouteSuspense><Authorized component={CategoryInsert} /></RouteSuspense>} path="/backend/category/insert" />
                            <Route element={<RouteSuspense><Authorized component={CategoryModify} /></RouteSuspense>} path="/backend/category/modify/:id" />
                            <Route element={<RouteSuspense><Authorized component={UserList} /></RouteSuspense>} path="/backend/user/list" />
                            <Route element={<RouteSuspense><Authorized component={UserModify} /></RouteSuspense>} path="/backend/user/modify/:id" />
                        </Routes>
                    </div>
                </div>
                <BackendMenu />
            </div>
            <ReloadPrompt />
        </div>
    )
}

export default Backend
