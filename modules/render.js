import { sanitize } from './sanitize.js'

// Имитация запроса API
function delay(interval = 300) {
    return new Promise((resolve) => {
        setTimeout(resolve, interval)
    })
}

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
          <button class="like-button ${comment.isLiked ? '-active-like' : ''} ${comment.isLikeLoading ? '-loading-like' : ''}"></button>
        </div>
      </div>
    `

        const likeBtn = li.querySelector('.like-button')

        likeBtn.addEventListener('click', (e) => {
            e.stopPropagation()

            // Если уже идет "загрузка" — ничего не делаем
            if (comment.isLikeLoading) return

            comment.isLikeLoading = true
            rerender()

            delay(2000).then(() => {
                comment.likes = comment.isLiked
                    ? comment.likes - 1
                    : comment.likes + 1
                comment.isLiked = !comment.isLiked
                comment.isLikeLoading = false
                rerender()
            })
        })

        // Ответ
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
