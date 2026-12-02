import React from 'react'

import ls from 'store2'

import Category from '@/components/aside-category'
import Other from '@/components/aside-other'
import Trending from '@/components/aside-trending'
import TopicsItem from '@/components/topics-item'
import TopicsItemNone from '@/components/topics-item-none'

import { getTopics, receiveTopics, topicsState } from '@/store/frontend/topics'
import { getTrending, trendingState } from '@/store/frontend/trending'
import { categoryState, getCategoryList } from '@/store/global/category'

export default function Topics() {
    const location = useLocation()
    const { id, key, by } = useParams()
    const pathname = location.pathname

    const topics = useSelector(topicsState)
    const category = useSelector(categoryState)
    const trending = useSelector(trendingState)
    const dispatch = useDispatch()

    const firstPathname = useRef(pathname)
    const [state, setState] = useSetState({
        scrollTop: 0,
        loading: false,
        failed: false,
    })

    const handlefetchPosts = async (page = 1) => {
        const action = await getTopics({ id, key, by, pathname, page })
        dispatch(action)
        if (page === 1 && action.type !== receiveTopics.type) {
            setState({ failed: true })
        }
    }

    const handleLoadMore = async () => {
        if (state.loading) {
            return
        }
        const { page } = topics
        setState({ loading: true })
        await handlefetchPosts(page + 1)
        setState({ loading: false })
    }

    const scroll = useScroll(document)

    useDebounceEffect(
        () => {
            ls.set(pathname, scroll?.top)
        },
        [scroll],
        {
            wait: 200,
        },
    )

    useMount(async () => {
        const pathname = firstPathname.current

        if (topics.pathname !== firstPathname.current) {
            handlefetchPosts()
        }
        if (category.lists.length === 0) {
            dispatch(await getCategoryList())
        }
        if (trending.data.length === 0) {
            dispatch(await getTrending())
        }

        if (topics.pathname !== '') {
            const scrollTop = ls.get(pathname)
            if (scrollTop !== null) {
                ls.remove(pathname)
                window.scrollTo(0, scrollTop)
            }
        }
    })

    useUpdateEffect(() => {
        if (topics.pathname !== location.pathname) {
            setState({ failed: false })
            handlefetchPosts()
        }
    }, [location.pathname])

    let html
    if (!topics.pathname && state.failed) {
        html = (
            <div className="home-feeds cards-wrap">
                <TopicsItemNone>文章加载失败, 请稍后重试</TopicsItemNone>
            </div>
        )
    }
    else if (!topics.pathname) {
        html = (
            <div className="home-feeds cards-wrap">
                <TopicsItemNone>加载中, 请稍等...</TopicsItemNone>
            </div>
        )
    }
    else if (topics.data.length > 0) {
        const lists = topics.data.map(item => <TopicsItem key={item._id} payload={item} />)

        const hasNext = topics.hasNext ? (
            <a className={`load-more ${state.loading ? 'loading' : ''}`} href={undefined} onClick={handleLoadMore}>
                {state.loading ? '加载中' : '加载'}
                <i className="icon icon-circle-loading" />
            </a>
        ) : null

        html = (
            <div className="home-feeds cards-wrap">
                {lists}
                <div className="load-more-wrap">{hasNext}</div>
            </div>
        )
    }
    else {
        html = (
            <div className="home-feeds cards-wrap">
                <TopicsItemNone>当前分类还没有文章...</TopicsItemNone>
            </div>
        )
    }
    return (
        <div className="main wrap">
            <div className="main-left">{html}</div>
            <div className="main-right">
                <Category payload={category.lists} />
                <Trending payload={trending.data} />
                <Other />
            </div>
        </div>
    )
}
