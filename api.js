/* eslint-disable no-empty */
export const personalKey = 'Kharybin Ruslan'

const BASE_URL = `https://wedev-api.sky.pro/api/v1/${encodeURIComponent(
    personalKey,
)}/comments`

export async function fetchComments() {
    const res = await fetch(BASE_URL, { method: 'GET' })
    if (!res.ok) throw new Error(`Ошибка загрузки: ${res.status}`)
    const data = await res.json()
    return data.comments || []
}

export async function postComment({ name, text, forceError = false }) {
    const payload = {
        name: String(name || '').trim(),
        text: String(text || '').trim(),
        forceError,
    }

    let attempt = 0
    const maxAttempts = 3

    while (attempt < maxAttempts) {
        const res = await fetch(BASE_URL, {
            method: 'POST',
            body: JSON.stringify(payload), // чистый JSON без headers
        })

        if (res.status === 201) return { result: 'ok' }

        if (res.status === 400) {
            // ошибки валидации
            let msg = 'Имя и текст должны быть не короче 3 символов'
            try {
                const data = await res.json()
                if (data?.error) msg = data.error
            } catch {}
            throw new Error(msg)
        }

        if (res.status >= 500) {
            attempt++
            if (attempt >= maxAttempts) {
                throw new Error('Сервер временно недоступен. Попробуйте позже.')
            }
            await new Promise((r) => setTimeout(r, 400 * attempt)) // простой backoff
            continue
        }

        throw new Error(`Ошибка сохранения: ${res.status}`)
    }
}
