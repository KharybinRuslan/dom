import { sanitize } from './sanitize.js'

/**
 * Рендерит список комментариев (данные приходят с API)
 * @param {Array} comments - [{ id, date, likes, isLiked, text, author:{name} }]
 * @param {Function} rerender - функция, которую вызываем после локальных изменений
 */
export function renderComments(comments, rerender) {
    const commentsList = document.querySelector('.comments')
    commentsList.innerHTML = ''

    comments.forEach((comment) => {
        const li = document.createElement('li')
        li.classList.add('comment')

        const name = comment.author?.name || 'Аноним'
        const date = formatDate(comment.date)
        const text = comment.text || ''
        const likes = Number(comment.likes || 0)

        li.innerHTML = `
      <div class="comment-header">
        <div>${sanitize(name)}</div>
        <div>${date}</div>
      </div>
      <div class="comment-body">
        <div class="comment-text">${sanitize(text)}</div>
      </div>
      <div class="comment-footer">
        <div class="likes">
          <span class="likes-counter">${likes}</span>
          <button class="like-button ${comment.isLiked ? '-active-like' : ''}"></button>
        </div>
      </div>
    `

        // Лайк — локально (сервер лайки не хранит)
        li.querySelector('.like-button').addEventListener('click', (e) => {
            e.stopPropagation()
            comment.isLiked = !comment.isLiked
            comment.likes =
                Number(comment.likes || 0) + (comment.isLiked ? 1 : -1)
            rerender()
        })

        // Ответ — вставляем цитату в textarea
        li.addEventListener('click', () => {
            const textInput = document.querySelector('.add-form-text')
            textInput.value = `> ${name}\n${text}\n\n`
            textInput.focus()
        })

        commentsList.appendChild(li)
    })
}

function formatDate(iso) {
    if (!iso) return ''
    const d = new Date(iso)
    const pad = (n) => String(n).padStart(2, '0')
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
