/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
export const personalKey = 'Kharybin_Ruslan'

const BASE_URL = `https://wedev-api.sky.pro/api/v2/${encodeURIComponent(
    personalKey,
)}`
const USER_API_URL = 'https://wedev-api.sky.pro/api/user'

// Унифицированный fetch с распознаванием оффлайна
async function safeFetch(input, init) {
    try {
        return await fetch(input, init)
    } catch (e) {
        // NetworkError / offline
        const err = new Error('offline')
        err.code = 'offline'
        throw err
    }
}

export async function fetchComments() {
    const res = await safeFetch(`${BASE_URL}/comments`, { method: 'GET' })

    if (res.status >= 500) {
        const err = new Error('server')
        err.code = 'server'
        throw err
    }

    if (!res.ok) {
        throw new Error(`Ошибка загрузки: ${res.status}`)
    }

    const data = await res.json()
    return data.comments || []
}

// Авторизация пользователя
export async function loginUser({ login, password }) {
    const payload = {
        login: String(login || '').trim(),
        password: String(password || '').trim(),
    }

    const res = await safeFetch(`${USER_API_URL}/login`, {
        method: 'POST',
        body: JSON.stringify(payload),
    })

    if (res.status === 201) {
        const data = await res.json()
        return data.user
    }

    if (res.status === 400) {
        const err = new Error('Неверный логин или пароль')
        err.code = 'auth'
        try {
            const data = await res.json()
            if (data?.error) err.message = data.error
        } catch {}
        throw err
    }

    if (res.status >= 500) {
        const err = new Error('server')
        err.code = 'server'
        throw err
    }

    const err = new Error(`Ошибка авторизации: ${res.status}`)
    throw err
}

// Регистрация пользователя
export async function registerUser({ login, name, password }) {
    const payload = {
        login: String(login || '').trim(),
        name: String(name || '').trim(),
        password: String(password || '').trim(),
    }

    const res = await safeFetch(USER_API_URL, {
        method: 'POST',
        body: JSON.stringify(payload),
    })

    if (res.status === 201) {
        const data = await res.json()
        return data.user
    }

    if (res.status === 400) {
        const err = new Error('Пользователь с таким логином уже существует')
        err.code = 'registration'
        try {
            const data = await res.json()
            if (data?.error) err.message = data.error
        } catch {}
        throw err
    }

    if (res.status >= 500) {
        const err = new Error('server')
        err.code = 'server'
        throw err
    }

    const err = new Error(`Ошибка регистрации: ${res.status}`)
    throw err
}

// Добавление комментария (требует авторизации)
export async function postComment({ text, token, forceError = false }) {
    const payload = {
        text: String(text || '').trim(),
        forceError, // для проверки 500-ок
    }

    const headers = {}

    if (token) {
        headers['Authorization'] = `Bearer ${token}`
    }

    const res = await safeFetch(`${BASE_URL}/comments`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
    })

    if (res.status === 201) return { result: 'ok' }

    if (res.status === 400) {
        // 400 — короткий текст
        const err = new Error('Комментарий должен быть не короче 3 символов')
        err.code = 'validation'
        // попытка вытащить текст бэка (не обяз.)
        try {
            const data = await res.json()
            if (data?.error) err.message = data.error
        } catch {}
        throw err
    }

    if (res.status === 401) {
        const err = new Error('Необходима авторизация')
        err.code = 'unauthorized'
        throw err
    }

    if (res.status >= 500) {
        const err = new Error('server')
        err.code = 'server'
        throw err
    }

    const err = new Error(`Ошибка сохранения: ${res.status}`)
    throw err
}
