const API = "http://localhost:5500";

/* REGISTER */
function register() {
    fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            username: document.getElementById("username").value,
            password: document.getElementById("password").value,
            passkey: document.getElementById("passkey").value
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        window.location.href = "login.html";
    });
}

/* LOGIN */
function login() {
    fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            username: document.getElementById("loginUsername").value,
            password: document.getElementById("loginPassword").value
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.userId) {
            localStorage.setItem("userId", data.userId);
            localStorage.setItem("username", data.name);
            window.location.href = "dashboard.html";
        } else {
            alert(data.message);
        }
    });
}

/* SEND MONEY */
function sendMoney() {
    fetch(`${API}/send-money`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            senderId: localStorage.getItem("userId"),
            receiverId: document.getElementById("receiverId").value,
            amount: document.getElementById("amount").value,
            passkey: document.getElementById("transactionPasskey").value
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("sendResult").innerText = data.message;
    });
}

/* ADD MONEY */
function addMoney() {
    let amount = prompt("Enter amount to add:");
    fetch(`${API}/add-money`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: localStorage.getItem("userId"),
            amount: amount
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("resultBox").innerText = data.message;
    });
}

/* CHECK BALANCE */
function checkBalance() {
    let passkey = prompt("Enter passkey:");

    fetch(`${API}/check-balance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId: localStorage.getItem("userId"),
            passkey: passkey
        })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("resultBox").innerText =
            "Your Balance: ₹ " + data.balance;
    });
}

/* HISTORY */
function loadHistory() {
    fetch(`${API}/history/${localStorage.getItem("userId")}`)
        .then(res => res.json())
        .then(data => {
            let output = "";
            data.forEach(t => {
                output += `Sent: ${t.sender_id} → Received: ${t.receiver_id} | ₹${t.amount}<br>`;
            });
            document.getElementById("historyBox").innerHTML = output;
        });
}

/* NAVIGATION */
function goToSendMoney() {
    window.location.href = "sendmoney.html";
}

function goToHistory() {
    window.location.href = "history.html";
}

function goDashboard() {
    window.location.href = "dashboard.html";
}

function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}