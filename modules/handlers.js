export function addCommentHandler(onSubmit) {
    const form = document.querySelector('.add-form')
    const nameInput = document.querySelector('.add-form-name')
    const textInput = document.querySelector('.add-form-text')
    const button = document.querySelector('.add-form-button')

    form.addEventListener('submit', async (e) => {
        e.preventDefault()

        const name = nameInput.value.trim()
        const text = textInput.value.trim()

        if (name.length < 3 || text.length < 3) {
            alert('Имя и текст должны быть не короче 3 символов')
            return
        }

        // На случай двойных кликов до скрытия формы (доп. защита)
        button.disabled = true

        try {
            await onSubmit(name, text) // UI-лоадер и скрытие формы делает index.js
            textInput.value = ''
            if (!nameInput.readOnly) {
                nameInput.value = ''
            }
        } finally {
            button.disabled = false
        }
    })
}

// Функция для отображения ссылки на авторизацию
export function renderAuthLink(onAuthClick) {
    const container = document.querySelector('.container')

    // Проверяем, есть ли уже ссылка на авторизацию
    let authLink = document.querySelector('.auth-link')

    if (!authLink) {
        authLink = document.createElement('div')
        authLink.className = 'auth-link'
        container.appendChild(authLink)
    }

    authLink.innerHTML = `
        <p class="auth-message">
            Чтобы добавить комментарий, 
            <a href="#" class="auth-link-text">авторизуйтесь</a>
        </p>
    `

    const linkElement = authLink.querySelector('.auth-link-text')
    linkElement.addEventListener('click', (e) => {
        e.preventDefault()
        onAuthClick()
    })
}

// Функция для скрытия ссылки на авторизацию
export function hideAuthLink() {
    const authLink = document.querySelector('.auth-link')
    if (authLink) {
        authLink.remove()
    }
}
