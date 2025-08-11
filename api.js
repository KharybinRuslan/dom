/* eslint-disable no-empty */
/* eslint-disable no-unused-vars */
export const personalKey = 'Kharybin_Ruslan'

const BASE_URL = `https://wedev-api.sky.pro/api/v1/${encodeURIComponent(
    personalKey,
)}/comments`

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
    const res = await safeFetch(BASE_URL, { method: 'GET' })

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

// ВАЖНО: НЕ ставим Content-Type (это API его не принимает)
export async function postComment({ name, text, forceError = false }) {
    const payload = {
        name: String(name || '').trim(),
        text: String(text || '').trim(),
        forceError, // для проверки 500-ок
    }

    const res = await safeFetch(BASE_URL, {
        method: 'POST',
        body: JSON.stringify(payload),
    })

    if (res.status === 201) return { result: 'ok' }

    if (res.status === 400) {
        // 400 — короткое имя/текст
        const err = new Error(
            'Имя и комментарий должны быть не короче 3 символов',
        )
        err.code = 'validation'
        // попытка вытащить текст бэка (не обяз.)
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

    const err = new Error(`Ошибка сохранения: ${res.status}`)
    throw err
}
