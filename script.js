// 部品取得
const tabStatus = document.getElementById('tab-status'), tabChat = document.getElementById('tab-chat');
const statusContent = document.getElementById('status-mode-content'), chatContent = document.getElementById('chat-mode-content');
const nameSelect = document.getElementById('nameSelect'), commentInput = document.getElementById('commentInput');
const homeBtn = document.getElementById('homeBtn'), awayBtn = document.getElementById('awayBtn'), displayArea = document.getElementById('displayArea');
const imageInput = document.getElementById('imageInput'), photoBtn = document.getElementById('photoBtn'), imagePreview = document.getElementById('imagePreview'), previewImg = document.getElementById('previewImg');
const chatInput = document.getElementById('chatInput'), sendChatBtn = document.getElementById('sendChatBtn'), chatBox = document.getElementById('chatBox');

let selectedImageData = null;

// 初期化
window.onload = () => { loadStatus(); loadChat(); };

// タブ切り替え
tabStatus.onclick = () => { statusContent.style.display='block'; chatContent.style.display='none'; tabStatus.classList.add('active'); tabChat.classList.remove('active'); };
tabChat.onclick = () => { statusContent.style.display='none'; chatContent.style.display='block'; tabChat.classList.add('active'); tabStatus.classList.remove('active'); chatBox.scrollTop = chatBox.scrollHeight; };

// 写真選択
photoBtn.onclick = () => imageInput.click();
imageInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => { selectedImageData = ev.target.result; previewImg.src = selectedImageData; imagePreview.style.display = 'block'; };
        reader.readAsDataURL(file);
    }
};

// ステータス更新
homeBtn.onclick = () => updateStatus("🏠 在宅", "#1877f2", "online");
awayBtn.onclick = () => updateStatus("🚲 外出中", "#f57c00", "away");

function updateStatus(statusText, color, className) {
    const name = nameSelect.value, comment = commentInput.value || "（なし）";
    const time = new Date().toLocaleString(), id = Date.now();
    const post = { id, name, statusText, color, comment, time, className, image: selectedImageData };
    applyStatusUI(post);
    saveStatusData(post);
    commentInput.value = ""; selectedImageData = null; imagePreview.style.display = 'none';
}

function applyStatusUI(post) {
    const userEl = document.getElementById(`status-${post.name}`);
    if (userEl) { userEl.classList.remove('online', 'away'); userEl.classList.add(post.className); }
    const empty = document.querySelector('.empty-msg'); if (empty) empty.remove();
    const card = document.createElement('div'); card.className = 'status-card'; card.id = `card-${post.id}`;
    card.innerHTML = `
        <div class="card-header">
            <div style="display:flex; align-items:center; gap:10px;">
                <div class="user-icon"><i class="fas fa-user"></i></div>
                <div><div class="name">${post.name}</div><div class="time">${post.time}</div></div>
            </div>
            <i class="fas fa-trash-alt delete-btn" onclick="deletePost(${post.id})"></i>
        </div>
        <div class="status-text" style="color:${post.color}">${post.statusText}</div>
        <div>${post.comment}</div>
        ${post.image ? `<img src="${post.image}" class="posted-image">` : ""}
    `;
    displayArea.prepend(card);
}

function saveStatusData(post) {
    let posts = JSON.parse(localStorage.getItem('f_posts') || '[]'); posts.unshift(post);
    localStorage.setItem('f_posts', JSON.stringify(posts.slice(0, 10)));
    let lamps = JSON.parse(localStorage.getItem('f_lamps') || '{}'); lamps[post.name] = post.className;
    localStorage.setItem('f_lamps', JSON.stringify(lamps));
}

function loadStatus() {
    let posts = JSON.parse(localStorage.getItem('f_posts') || '[]'); posts.reverse().forEach(p => applyStatusUI(p));
    let lamps = JSON.parse(localStorage.getItem('f_lamps') || '{}');
    for (let n in lamps) { const el = document.getElementById(`status-${n}`); if (el) el.classList.add(lamps[n]); }
}

function deletePost(id) {
    if (confirm("削除しますか？")) { document.getElementById(`card-${id}`).remove(); let posts = JSON.parse(localStorage.getItem('f_posts') || '[]'); localStorage.setItem('f_posts', JSON.stringify(posts.filter(p => p.id !== id))); }
}

// チャット
sendChatBtn.onclick = sendChat;
chatInput.onkeypress = (e) => { if (e.key === 'Enter') sendChat(); };
function sendChat() {
    const text = chatInput.value, name = nameSelect.value; if (!text) return;
    const time = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    const chat = { name, text, time }; applyChatUI(chat); saveChatData(chat); chatInput.value = "";
}
function applyChatUI(c) {
    const d = document.createElement('div'); d.className = `message ${c.name === "姉" ? 'my-msg' : 'other-msg'}`;
    d.innerHTML = `<div style="font-size:10px; opacity:0.7;">${c.name} ${c.time}</div>${c.text}`;
    chatBox.appendChild(d); chatBox.scrollTop = chatBox.scrollHeight;
}
function saveChatData(c) {
    let cs = JSON.parse(localStorage.getItem('f_chats') || '[]'); cs.push(c);
    localStorage.setItem('f_chats', JSON.stringify(cs.slice(-30)));
}
function loadChat() { let cs = JSON.parse(localStorage.getItem('f_chats') || '[]'); cs.forEach(c => applyChatUI(c)); }