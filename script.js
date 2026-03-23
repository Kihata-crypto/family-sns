// --- 1. Firebaseの設定（あなたの情報に更新済み） ---
const firebaseConfig = {
  apiKey: "AIzaSyCY3vLIYZImvs2lhl6aX-mNFnqPTuyuzAU",
  authDomain: "family-board-f35d5.firebaseapp.com",
  databaseURL: "https://family-board-f35d5-default-rtdb.firebaseio.com",
  projectId: "family-board-f35d5",
  storageBucket: "family-board-f35d5.firebasestorage.app",
  messagingSenderId: "599233967657",
  appId: "1:599233967657:web:33e708c9f6a7ba5fa74e38",
  measurementId: "G-CZGB9HZ37X"
};

// 初期化（重複エラー防止）
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const database = firebase.database();

// --- 2. 部品取得 ---
const tabStatus = document.getElementById('tab-status'), tabChat = document.getElementById('tab-chat');
const statusContent = document.getElementById('status-mode-content'), chatContent = document.getElementById('chat-mode-content');
const nameSelect = document.getElementById('nameSelect'), commentInput = document.getElementById('commentInput');
const homeBtn = document.getElementById('homeBtn'), awayBtn = document.getElementById('awayBtn'), displayArea = document.getElementById('displayArea');
const imageInput = document.getElementById('imageInput'), photoBtn = document.getElementById('photoBtn'), imagePreview = document.getElementById('imagePreview'), previewImg = document.getElementById('previewImg');
const chatInput = document.getElementById('chatInput'), sendChatBtn = document.getElementById('sendChatBtn'), chatBox = document.getElementById('chatBox');

let selectedImageData = null;

// --- 3. タブ切り替え ---
tabStatus.onclick = () => { statusContent.style.display='block'; chatContent.style.display='none'; tabStatus.classList.add('active'); tabChat.classList.remove('active'); };
tabChat.onclick = () => { statusContent.style.display='none'; chatContent.style.display='block'; tabChat.classList.add('active'); tabStatus.classList.remove('active'); chatBox.scrollTop = chatBox.scrollHeight; };

// --- 4. 写真選択 ---
photoBtn.onclick = () => imageInput.click();
imageInput.onchange = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => { selectedImageData = ev.target.result; previewImg.src = selectedImageData; imagePreview.style.display = 'block'; };
        reader.readAsDataURL(file);
    }
};

// --- 5. ステータス更新（Firebaseへ送信） ---
homeBtn.onclick = () => updateStatus("🏠 在宅", "#1877f2", "online");
awayBtn.onclick = () => updateStatus("🚲 外出中", "#f57c00", "away");

function updateStatus(statusText, color, className) {
    const name = nameSelect.value, comment = commentInput.value || "（なし）";
    const time = new Date().toLocaleString(), id = Date.now();
    const post = { id, name, statusText, color, comment, time, className, image: selectedImageData };
    
    // Firebaseに書き込み
    database.ref('posts/' + id).set(post);
    database.ref('lamps/' + name).set(className);

    commentInput.value = ""; selectedImageData = null; imagePreview.style.display = 'none';
}

// 削除機能
window.deletePost = (id) => {
    if (confirm("この投稿を削除しますか？")) {
        database.ref('posts/' + id).remove();
    }
};

// --- 6. リアルタイム受信監視 ---

// 投稿が届いたとき
database.ref('posts').on('child_added', (snapshot) => {
    const post = snapshot.val();
    const card = document.createElement('div');
    card.className = 'status-card';
    card.id = `card-${post.id}`;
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
});

// 投稿が消されたとき
database.ref('posts').on('child_removed', (snapshot) => {
    const el = document.getElementById(`card-${snapshot.key}`);
    if (el) el.remove();
});

// ランプが変わったとき
database.ref('lamps').on('value', (snapshot) => {
    const lamps = snapshot.val();
    for (let n in lamps) {
        const el = document.getElementById(`status-${n}`);
        if (el) { el.classList.remove('online', 'away'); el.classList.add(lamps[n]); }
    }
});

// --- 7. チャット機能 ---
sendChatBtn.onclick = sendChat;
chatInput.onkeypress = (e) => { if (e.key === 'Enter') sendChat(); };

function sendChat() {
    const text = chatInput.value, name = nameSelect.value;
    if (!text) return;
    const time = new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    database.ref('chats').push({ name, text, time });
    chatInput.value = "";
}

database.ref('chats').limitToLast(50).on('child_added', (snapshot) => {
    const c = snapshot.val();
    const d = document.createElement('div');
    // 名前が「姉」なら自分の吹き出しとして表示
    d.className = `message ${c.name === "姉" ? 'my-msg' : 'other-msg'}`;
    d.innerHTML = `<div style="font-size:10px; opacity:0.7;">${c.name} ${c.time}</div>${c.text}`;
    chatBox.appendChild(d);
    chatBox.scrollTop = chatBox.scrollHeight;
});