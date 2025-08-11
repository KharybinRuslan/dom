import { fetchComments, postComment } from './api.js'
import { renderComments } from './modules/render.js'
import { addCommentHandler } from './modules/handlers.js'

let state = { comments: [] }
const listLoader = document.getElementById('list-loader')
const addLoader = document.getElementById('add-loader')
const formEl = document.querySelector('.add-form')

// Загружаем и рендерим список
async function loadComments({ silent = false } = {}) {
    if (!silent) listLoader.hidden = false
    try {
        state.comments = await fetchComments()
        renderComments(state.comments, rerender)
    } catch (e) {
        alert(e.message || 'Не удалось загрузить комментарии')
    } finally {
        if (!silent) listLoader.hidden = true
    }
}

// Отправка нового комментария
async function handleAddComment(name, text) {
    // Сценарий №2: скрываем форму, показываем надпись
    formEl.hidden = true
    addLoader.hidden = false

    try {
        await postComment({ name, text /*, forceError: true */ })
        // Перезагружаем список "тихо", без лоадера списка (требование)
        await loadComments({ silent: true })
    } catch (e) {
        alert(e.message || 'Не удалось отправить комментарий')
    } finally {
        addLoader.hidden = true
        formEl.hidden = false
    }
}

// Вызываем повторный рендер (например, после локального лайка)
function rerender() {
    renderComments(state.comments, rerender)
}

// Инициализация
loadComments() // покажет «Загружаем комментарии…»
addCommentHandler(handleAddComment)
