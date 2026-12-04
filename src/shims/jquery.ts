const jquery = window.jQuery

if (!jquery) {
    throw new Error('页面未加载 jQuery')
}

export default jquery
