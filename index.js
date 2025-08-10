import { fetchComments, postComment } from './api.js'
import { renderComments } from './modules/render.js'
import { addCommentHandler } from './modules/handlers.js'

let state = { comments: [] }

// Загружаем и рендерим список
async function loadComments() {
    try {
        state.comments = await fetchComments()
        renderComments(state.comments, rerender)
    } catch (e) {
        alert(e.message || 'Не удалось загрузить комментарии')
    }
}

// Отправка нового комментария
async function handleAddComment(name, text) {
    try {
        await postComment({ name, text /*, forceError: true */ })
        await loadComments()
    } catch (e) {
        alert(e.message || 'Не удалось отправить комментарий')
    }
}

// Вызываем повторный рендер (например, после локального лайка)
function rerender() {
    renderComments(state.comments, rerender)
}

// Инициализация
loadComments()
addCommentHandler(handleAddComment)
