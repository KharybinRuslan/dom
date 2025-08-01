import { comments } from "./comments-data.js";
import { sanitize } from "./sanitize.js";
import { setLikeHandler, setReplyHandler } from "./handlers.js";

export function renderComments() {
  const commentsList = document.querySelector(".comments");
  commentsList.innerHTML = "";

  comments.forEach((comment) => {
    const commentEl = document.createElement("li");
    commentEl.classList.add("comment");

    commentEl.innerHTML = `
      <div class="comment-header">
        <div>${sanitize(comment.name)}</div>
        <div>${comment.date}</div>
      </div>
      <div class="comment-body">
        <div class="comment-text">${sanitize(comment.text)}</div>
      </div>
      <div class="comment-footer">
        <div class="likes">
          <span class="likes-counter">${comment.likes}</span>
          <button class="like-button ${comment.isLiked ? "-active-like" : ""}"></button>
        </div>
      </div>
    `;

    setLikeHandler(commentEl, comment);
    setReplyHandler(commentEl, comment);

    commentsList.appendChild(commentEl);
  });
}
