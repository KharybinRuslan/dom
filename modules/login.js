import { loginUser } from '../api.js'

export function renderLoginPage(onLoginSuccess) {
    const container = document.querySelector('.container')

    container.innerHTML = `
        <div class="login-page">
            <h1 class="login-title">Вход в систему</h1>
            <form class="login-form" novalidate>
                <div class="login-form-group">
                    <label for="login-input" class="login-label">Логин:</label>
                    <input
                        type="text"
                        id="login-input"
                        class="login-input"
                        placeholder="Введите логин"
                        required
                        minlength="3"
                    />
                </div>
                <div class="login-form-group">
                    <label for="password-input" class="login-label">Пароль:</label>
                    <input
                        type="password"
                        id="password-input"
                        class="login-input"
                        placeholder="Введите пароль"
                        required
                        minlength="3"
                    />
                </div>
                <div class="login-form-row">
                    <button class="login-button" type="submit">Войти</button>
                </div>
            </form>
            <div id="login-loader" class="status" hidden>Выполняется вход...</div>
        </div>
    `

    const form = document.querySelector('.login-form')
    const loginInput = document.getElementById('login-input')
    const passwordInput = document.getElementById('password-input')
    const loginLoader = document.getElementById('login-loader')
    const button = document.querySelector('.login-button')

    form.addEventListener('submit', async (e) => {
        e.preventDefault()

        const login = loginInput.value.trim()
        const password = passwordInput.value.trim()

        if (login.length < 3 || password.length < 3) {
            alert('Логин и пароль должны быть не короче 3 символов')
            return
        }

        // На случай двойных кликов
        button.disabled = true
        form.hidden = true
        loginLoader.hidden = false

        try {
            const user = await loginUser({ login, password })
            // Сохраняем данные пользователя в localStorage
            localStorage.setItem('user', JSON.stringify(user))
            onLoginSuccess(user)
        } catch (e) {
            if (e.code === 'auth') {
                alert(e.message)
            } else if (e.code === 'server') {
                alert('Сервер сломался, попробуй позже')
            } else if (e.code === 'offline') {
                alert('Кажется, у вас сломался интернет, попробуйте позже')
            } else {
                alert(e.message || 'Не удалось войти в систему')
            }
            // Показываем форму обратно при ошибке
            form.hidden = false
            loginLoader.hidden = true
        } finally {
            button.disabled = false
        }
    })
}
