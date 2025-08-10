// Навешивает обработчик на форму (submit)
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

        button.disabled = true
        button.textContent = 'Отправка...'

        try {
            await onSubmit(name, text) // отправляем через API
            nameInput.value = ''
            textInput.value = ''
        } catch (err) {
            alert(err?.message || 'Не удалось отправить комментарий')
        } finally {
            button.disabled = false
            button.textContent = 'Написать'
        }
    })
}
