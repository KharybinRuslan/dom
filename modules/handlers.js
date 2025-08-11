// Навешивает обработчик на форму (submit) и отдает управление наверх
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
            nameInput.value = ''
            textInput.value = ''
        } finally {
            button.disabled = false
        }
    })
}
