import type { Comment } from '@/types'

import React, { useState } from 'react'
import api from '@/api'
import Avatar from '@/components/avatar'

import { increaseArticleCommentCount } from '@/store/frontend/article'
import { increaseTopicsCommentCount } from '@/store/frontend/topics'
import { increaseTrendingCommentCount } from '@/store/frontend/trending'
import { globalState, showLoginModal } from '@/store/global'

import { commentState, getCommentList, insertCommentItem, receiveCommentList } from '@/store/global/comment'

export default function FrontendComment() {
    const location = useLocation()
    const params = useParams()
    const { id } = params

    const pathname = location.pathname

    const global = useSelector(globalState)
    const comment = useSelector(commentState)
    const dispatch = useDispatch()

    const [loading, setLoading] = useState(false)
    const [failed, setFailed] = useState(false)
    const [content, setContent] = useState('')

    const handleGetComment = async (page: number) => {
        if (loading) {
            return
        }
        setLoading(true)
        page = page || comment.page
        const action = await getCommentList({ id, pathname, limit: 10, page })
        dispatch(action)
        if (page === 1 && action.type !== receiveCommentList.type) {
            setFailed(true)
        }
        setLoading(false)
    }

    useMount(() => {
        if (comment.pathname !== pathname) {
            handleGetComment(1)
        }
    })

    const handleLoadMore = async () => {
        const { page } = comment
        await handleGetComment(page + 1)
    }

    const handlePostComment = useLockFn(async () => {
        const username = global.cookies.user
        if (!username) {
            setMessage('请先登录!')
            dispatch(showLoginModal(true))
        }
        else if (content.trim() === '') {
            setMessage('请输入评论内容!')
        }
        else {
            const { code, data } = await api.post<Comment>('frontend/comment/insert', {
                content: content.trim(),
                id,
            })
            if (code === 200) {
                setContent('')
                setMessage({
                    content: '评论发布成功!',
                    type: 'success',
                })
                dispatch(insertCommentItem(data))
                dispatch(increaseArticleCommentCount())
                if (id) {
                    dispatch(increaseTopicsCommentCount(id))
                    dispatch(increaseTrendingCommentCount(id))
                }
            }
        }
    })

    const handleReply = (item: Comment) => {
        setContent(`回复 @${item.username}: `)
        const content: HTMLTextAreaElement = document.querySelector('#content')!
        content.focus()
    }

    const matched = comment.pathname === pathname
    const html = (matched ? comment.data : []).filter(item => item.is_delete !== 1).map((item) => {
        return (
            <div className="comment-item" key={item._id}>
                <a className="comment-author-avatar-link" href={undefined}>
                    <Avatar email={item.userid.email} />
                </a>
                <div className="comment-content-wrap">
                    <span className="comment-author-wrap">
                        <a className="comment-author" href={undefined}>
                            {item.username}
                        </a>
                    </span>
                    <div className="comment-content">{item.content}</div>
                    <div className="comment-footer">
                        <span className="comment-time">{item.creat_date}</span>
                        <a className="comment-action-item comment-reply" href={undefined} onClick={handleReply.bind(null, item)}>
                            回复
                        </a>
                    </div>
                </div>
            </div>
        )
    })
    const hasNext = matched && comment.hasNext ? (
        <div className="load-more-wrap">
            {' '}
            <a className="comments-load-more" href={undefined} onClick={handleLoadMore}>
                {loading ? '加载中...' : '加载更多'}
            </a>
            {' '}
        </div>
    ) : null

    return (
        <div className="card">
            <div className="comments">
                <div className="comment-post-wrap">
                    {' '}
                    <Avatar email={global.cookies.useremail} />
                    <div className="comment-post-input-wrap base-textarea-wrap">
                        <textarea
                            className="textarea-input base-input"
                            cols={30}
                            id="content"
                            onChange={e => setContent(e.target.value)}
                            rows={4}
                            value={content}
                        />
                    </div>
                    <div className="comment-post-actions">
                        <a className="btn btn-blue" href={undefined} onClick={handlePostComment}>
                            发表评论
                        </a>
                    </div>
                </div>
                <div className="comment-items-wrap">{matched ? html : (failed ? '评论加载失败, 请稍后重试' : '加载中...')}</div>
                {hasNext}
            </div>
        </div>
    )
}
