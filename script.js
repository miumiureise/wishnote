const STORAGE_KEY = "wish-ab-note-cards";

const sampleCards = [
  {
    id: crypto.randomUUID(),
    title: "CAになりたい",
    wishA: "CAになりたい",
    wishB: "外国人と結婚して外国で暮らしたい",
    whyA: "海外とつながる仕事なら、外国で暮らす未来に近づけると思った。",
    routeB: "国際交流イベントに行く。語学を学ぶ。海外移住者の体験談を読む。",
    smallStep: "今週、英会話アプリを10分だけ試す。",
    memo: "職業そのものより、海外で暮らす感覚に惹かれている。",
    status: "考え中"
  },
  {
    id: crypto.randomUUID(),
    title: "お金を稼ぎたい",
    wishA: "お金を稼ぎたい",
    wishB: "消耗せず、趣味と学びを中心に暮らしたい",
    whyA: "お金が増えれば、無理な働き方から離れられると思った。",
    routeB: "支出を見直す。小さな副収入を作る。休む予定を先に入れる。",
    smallStep: "今月の固定費を1つだけ確認する。",
    memo: "本当に欲しいのは大金そのものではなく、余白と安心かもしれない。",
    status: "実験中"
  },
  {
    id: crypto.randomUUID(),
    title: "執事が欲しい",
    wishA: "執事が欲しい",
    wishB: "実は忠誠深く諫めてくれる家老的存在が欲しい",
    whyA: "自分を支えてくれて、必要な時はきちんと止めてくれる存在がほしいと思った。",
    routeB: "信頼できる友人やメンターに相談する。自分用の判断ルールを書く。",
    smallStep: "迷った時に相談できる人を1人メモする。",
    memo: "甘やかしより、深く味方でいてくれる厳しさを求めている。",
    status: "考え中"
  }
];

let cards = loadCards();

const form = document.querySelector("#wish-form");
const cardIdInput = document.querySelector("#card-id");
const titleInput = document.querySelector("#title");
const wishAInput = document.querySelector("#wish-a");
const wishBInput = document.querySelector("#wish-b");
const whyAInput = document.querySelector("#why-a");
const routeBInput = document.querySelector("#route-b");
const smallStepInput = document.querySelector("#small-step");
const memoInput = document.querySelector("#memo");
const statusInput = document.querySelector("#status");
const saveButton = document.querySelector("#save-button");
const resetButton = document.querySelector("#reset-button");
const searchInput = document.querySelector("#search-input");
const statusFilter = document.querySelector("#status-filter");
const cardList = document.querySelector("#card-list");
const emptyMessage = document.querySelector("#empty-message");

renderCards();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const card = {
    id: cardIdInput.value || crypto.randomUUID(),
    title: titleInput.value.trim(),
    wishA: wishAInput.value.trim(),
    wishB: wishBInput.value.trim(),
    whyA: whyAInput.value.trim(),
    routeB: routeBInput.value.trim(),
    smallStep: smallStepInput.value.trim(),
    memo: memoInput.value.trim(),
    status: statusInput.value
  };

  if (cardIdInput.value) {
    cards = cards.map((currentCard) => currentCard.id === card.id ? card : currentCard);
  } else {
    cards.unshift(card);
  }

  saveCards();
  clearForm();
  renderCards();
});

resetButton.addEventListener("click", clearForm);
searchInput.addEventListener("input", renderCards);
statusFilter.addEventListener("change", renderCards);

function loadCards() {
  const savedText = localStorage.getItem(STORAGE_KEY);

  if (!savedText) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleCards));
    return sampleCards;
  }

  try {
    return JSON.parse(savedText);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleCards));
    return sampleCards;
  }
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function clearForm() {
  form.reset();
  cardIdInput.value = "";
  saveButton.textContent = "カードを保存";
}

function renderCards() {
  const keyword = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  const filteredCards = cards.filter((card) => {
    const matchesStatus = selectedStatus === "すべて" || card.status === selectedStatus;
    const searchText = Object.values(card).join(" ").toLowerCase();
    const matchesKeyword = searchText.includes(keyword);

    return matchesStatus && matchesKeyword;
  });

  cardList.innerHTML = "";
  emptyMessage.classList.toggle("show", filteredCards.length === 0);

  filteredCards.forEach((card) => {
    const article = document.createElement("article");
    article.className = "wish-card";

    article.innerHTML = `
      <div class="card-header">
        <h3>${escapeHTML(card.title)}</h3>
        <span class="status-badge ${getStatusClass(card.status)}">${escapeHTML(card.status)}</span>
      </div>

      <div class="card-grid">
        ${createField("表の願望A", card.wishA)}
        ${createField("本当に欲しい状態B", card.wishB)}
        ${createField("なぜAだと思ったか", card.whyA)}
        ${createField("Bを得る別ルート", card.routeB)}
        ${createField("今できる小さい一歩", card.smallStep)}
        ${createField("気づきメモ", card.memo)}
      </div>

      <div class="card-actions">
        <button class="card-button edit-button" type="button" data-id="${card.id}">編集</button>
        <button class="card-button delete-button" type="button" data-id="${card.id}">削除</button>
      </div>
    `;

    cardList.appendChild(article);
  });

  document.querySelectorAll(".edit-button").forEach((button) => {
    button.addEventListener("click", () => editCard(button.dataset.id));
  });

  document.querySelectorAll(".delete-button").forEach((button) => {
    button.addEventListener("click", () => deleteCard(button.dataset.id));
  });
}

function createField(name, text) {
  const displayText = text || "未入力";

  return `
    <div class="field">
      <p class="field-name">${escapeHTML(name)}</p>
      <p class="field-text">${escapeHTML(displayText)}</p>
    </div>
  `;
}

function editCard(id) {
  const card = cards.find((currentCard) => currentCard.id === id);

  if (!card) {
    return;
  }

  cardIdInput.value = card.id;
  titleInput.value = card.title;
  wishAInput.value = card.wishA;
  wishBInput.value = card.wishB;
  whyAInput.value = card.whyA;
  routeBInput.value = card.routeB;
  smallStepInput.value = card.smallStep;
  memoInput.value = card.memo;
  statusInput.value = card.status;
  saveButton.textContent = "編集を保存";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteCard(id) {
  const ok = confirm("このカードを削除しますか？");

  if (!ok) {
    return;
  }

  cards = cards.filter((card) => card.id !== id);
  saveCards();
  renderCards();
}

function getStatusClass(status) {
  const classMap = {
    "考え中": "status-thinking",
    "実験中": "status-trying",
    "叶った": "status-done",
    "手放した": "status-released"
  };

  return classMap[status] || "status-thinking";
}

function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
