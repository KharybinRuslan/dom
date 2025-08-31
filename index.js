import { fetchComments, postComment } from './api.js'
import { renderComments } from './modules/render.js'
import { addCommentHandler, renderAuthLink } from './modules/handlers.js'
import { renderLoginPage } from './modules/login.js'

let state = {
    comments: [],
    user: null,
    isLoggedIn: false,
}

let listLoader = document.getElementById('list-loader')
let addLoader = document.getElementById('add-loader')
let formEl = document.querySelector('.add-form')
let logoutButton = document.querySelector('.logout-button')

// Инициализация приложения
function init() {
    // Проверяем, есть ли сохраненный пользователь
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
        try {
            state.user = JSON.parse(savedUser)
            state.isLoggedIn = true
            renderCommentsPage()
        } catch {
            localStorage.removeItem('user')
            renderCommentsPage()
        }
    } else {
        renderCommentsPage()
    }
}

// Рендер страницы комментариев
function renderCommentsPage() {
    const container = document.querySelector('.container')

    // Восстанавливаем HTML структуру
    container.innerHTML = `
        <!-- Заголовок с информацией о пользователе -->
        <div class="header" ${state.isLoggedIn ? '' : 'hidden'}>
            <div class="user-info">
                <span class="user-name">${state.user?.name || ''}</span>
                <button class="logout-button">Выйти</button>
            </div>
        </div>

        <!-- Лоадер списка: показываем только при первом открытии -->
        <div id="list-loader" class="status" hidden>Загружаем комментарии…</div>

        <!-- Список комментариев -->
        <ul class="comments" aria-live="polite" aria-busy="false"></ul>

        <!-- Сообщение вместо формы во время отправки -->
        <div id="add-loader" class="status" hidden>Комментарий добавляется…</div>

        <!-- Форма добавления комментария -->
        <form class="add-form" novalidate>
            <input
                type="text"
                class="add-form-name"
                placeholder="Введите ваше имя"
                aria-label="Ваше имя"
                required
                minlength="3"
                value="${state.user?.name || ''}"
                ${state.isLoggedIn ? 'readonly' : ''}
            />
            <textarea
                class="add-form-text"
                placeholder="Введите ваш комментарий"
                rows="4"
                aria-label="Текст комментария"
                required
                minlength="3"
            ></textarea>
            <div class="add-form-row">
                <button class="add-form-button" type="submit" ${state.isLoggedIn ? '' : 'disabled'}>
                    Написать
                </button>
            </div>
        </form>
    `

    // Обновляем ссылки на элементы
    const newListLoader = document.getElementById('list-loader')
    const newAddLoader = document.getElementById('add-loader')
    const newFormEl = document.querySelector('.add-form')
    const newLogoutButton = document.querySelector('.logout-button')

    // Переназначаем глобальные переменные на новые элементы
    listLoader = newListLoader
    addLoader = newAddLoader
    formEl = newFormEl
    logoutButton = newLogoutButton

    // Настраиваем обработчики
    if (state.isLoggedIn) {
        addCommentHandler(handleAddComment)
        logoutButton.addEventListener('click', handleLogout)
    } else {
        // Для неавторизованных пользователей блокируем отправку формы
        const form = document.querySelector('.add-form')
        form.addEventListener('submit', (e) => {
            e.preventDefault()
            alert('Для добавления комментария необходимо авторизоваться')
        })

        renderAuthLink(() => {
            renderLoginPage(handleLoginSuccess)
        })
    }

    // Загружаем комментарии
    loadComments()
}

// Обработчик успешной авторизации
function handleLoginSuccess(user) {
    state.user = user
    state.isLoggedIn = true
    renderCommentsPage()
}

// Обработчик выхода
function handleLogout() {
    state.user = null
    state.isLoggedIn = false
    localStorage.removeItem('user')
    renderCommentsPage()
}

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
        await postComment({
            text,
            token: state.user.token,
            forceError: false,
        })
        // тихая перезагрузка без лоадера списка
        await loadComments({ silent: true })
        // очищаем поля только при успехе (чтоб не терять данные на ошибке)
        const textInput = document.querySelector('.add-form-text')
        textInput.value = ''
        // Очищаем поле имени только если оно не readonly (для неавторизованных пользователей)
        const nameInput = document.querySelector('.add-form-name')
        if (!nameInput.readOnly) {
            nameInput.value = ''
        }
    } catch (e) {
        if (e.code === 'validation') {
            alert('Комментарий должен быть не короче 3 символов')
        } else if (e.code === 'unauthorized') {
            alert('Необходима авторизация')
            handleLogout()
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
init()
