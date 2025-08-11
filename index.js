import { fetchComments, postComment } from './api.js'
import { renderComments } from './modules/render.js'
import { addCommentHandler } from './modules/handlers.js'

let state = { comments: [] }

const listLoader = document.getElementById('list-loader')
const addLoader = document.getElementById('add-loader')
const formEl = document.querySelector('.add-form')

// Загрузка списка
async function loadComments({ silent = false } = {}) {
    if (!silent) listLoader.hidden = false

    try {
        state.comments = await fetchComments()
        renderComments(state.comments, rerender)
    } catch (e) {
        if (e.code === 'server') {
            alert('Сервер сломался, попробуй позже')
        } else if (e.code === 'offline') {
            alert('Кажется, у вас сломался интернет, попробуйте позже')
        } else {
            alert(e.message || 'Не удалось загрузить комментарии')
        }
    } finally {
        if (!silent) listLoader.hidden = true
    }
}

// Добавление комментария
async function handleAddComment(name, text) {
    // скрываем форму на время запроса (DOM остаётся, значения не трогаем)
    formEl.hidden = true
    addLoader.hidden = false

    try {
        // для проверки 500-х можно временно поставить forceError: true
        await postComment({ name, text /*, forceError: true */ })
        // тихая перезагрузка без лоадера списка
        await loadComments({ silent: true })
        // очищаем поля только при успехе (чтоб не терять данные на ошибке)
        const nameInput = document.querySelector('.add-form-name')
        const textInput = document.querySelector('.add-form-text')
        nameInput.value = ''
        textInput.value = ''
    } catch (e) {
        if (e.code === 'validation') {
            alert('Имя и комментарий должны быть не короче 3 символов')
        } else if (e.code === 'server') {
            alert('Сервер сломался, попробуй позже')
        } else if (e.code === 'offline') {
            alert('Кажется, у вас сломался интернет, попробуйте позже')
        } else {
            alert(e.message || 'Не удалось отправить комментарий')
        }
        // значения в форме не очищаем — пользователь поправит и повторит
    } finally {
        addLoader.hidden = true
        formEl.hidden = false
    }
}

// Ререндер (для локальных лайков)
function rerender() {
    renderComments(state.comments, rerender)
}

// Инициализация
loadComments() // покажет «Загружаем комментарии…»
addCommentHandler(handleAddComment)
