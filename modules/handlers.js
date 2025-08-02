import { comments } from "./comments-data.js";
import { sanitize } from "./sanitize.js";
import { renderComments } from "./render.js";

export function setLikeHandler(commentEl, comment) {
  const likeButton = commentEl.querySelector(".like-button");
  likeButton.addEventListener("click", (e) => {
    e.stopPropagation();
    comment.isLiked = !comment.isLiked;
    comment.likes += comment.isLiked ? 1 : -1;
    renderComments();
  });
}

export function setReplyHandler(commentEl, comment) {
  commentEl.addEventListener("click", () => {
    const nameInput = document.querySelector(".add-form-name");
    const textInput = document.querySelector(".add-form-text");
    textInput.value = `> ${comment.name}: ${comment.text}\n`;
    nameInput.focus();
  });
}

export function addCommentHandler() {
  const nameInput = document.querySelector(".add-form-name");
  const textInput = document.querySelector(".add-form-text");
  const addButton = document.querySelector(".add-form-button");

  addButton.addEventListener("click", () => {
    const name = nameInput.value.trim();
    const text = textInput.value.trim();

    if (name === "" || text === "") {
      alert("Пожалуйста, заполните оба поля!");
      return;
    }

    const now = new Date();
    const formattedDate = `${now.getDate().toString().padStart(2, "0")}.${(
      now.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}.${now.getFullYear().toString().slice(-2)} ${now
      .getHours()
      .toString()
      .padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;

    comments.push({
      name: sanitize(name),
      date: formattedDate,
      text: sanitize(text),
      likes: 0,
      isLiked: false,
    });

    nameInput.value = "";
    textInput.value = "";

    renderComments();
  });
}
