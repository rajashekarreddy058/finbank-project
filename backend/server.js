const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, '../frontend')));

/* ================= DATABASE CONNECTION ================= */

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Rajureddy@2810",
    database: "finbank"
});

db.connect((err) => {
    if (err) {
        console.log("❌ Database connection failed:", err);
    } else {
        console.log("✅ Connected to FINBANK database");
    }
});

/* ================= REGISTER ================= */

app.post("/register", async (req, res) => {
    const { name, username, password, passkey } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const hashedPasskey = await bcrypt.hash(passkey, 10);

        const sql = "INSERT INTO users (name, username, password, passkey) VALUES (?, ?, ?, ?)";

        db.query(sql, [name, username, hashedPassword, hashedPasskey], (err) => {
            if (err) {
                return res.status(400).json({ message: "User already exists" });
            }
            res.json({ message: "Registration successful" });
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* ================= LOGIN ================= */

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    db.query("SELECT * FROM users WHERE username = ?", [username], async (err, result) => {

        if (err) return res.status(500).json({ message: "Server error" });

        if (result.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = result[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(400).json({ message: "Invalid password" });
        }

        res.json({
            message: "Login successful",
            userId: user.id,
            name: user.name
        });
    });
});

/* ================= SEND MONEY ================= */

app.post("/send-money", async (req, res) => {
    const { senderId, receiverId, amount, passkey } = req.body;

    db.query("SELECT * FROM users WHERE id = ?", [senderId], async (err, result) => {

        if (err || result.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = result[0];

        const validPasskey = await bcrypt.compare(passkey, user.passkey);

        if (!validPasskey) {
            return res.status(400).json({ message: "Wrong Passkey" });
        }

        if (user.balance < amount) {
            return res.status(400).json({ message: "Insufficient Balance" });
        }

        db.beginTransaction(err => {

            if (err) return res.status(500).json({ message: "Transaction error" });

            db.query("UPDATE users SET balance = balance - ? WHERE id = ?", [amount, senderId]);
            db.query("UPDATE users SET balance = balance + ? WHERE id = ?", [amount, receiverId]);
            db.query("INSERT INTO transactions (sender_id, receiver_id, amount) VALUES (?, ?, ?)",
                [senderId, receiverId, amount]);

            db.commit(err => {
                if (err) {
                    db.rollback();
                    return res.status(500).json({ message: "Transaction Failed" });
                }
                res.json({ message: "Money Sent Successfully" });
            });
        });
    });
});

/* ================= ADD MONEY ================= */

app.post("/add-money", (req, res) => {
    const { userId, amount } = req.body;

    db.query("UPDATE users SET balance = balance + ? WHERE id = ?", [amount, userId], (err) => {
        if (err) return res.status(500).json({ message: "Error adding money" });

        res.json({ message: "Money Added Successfully" });
    });
});

/* ================= CHECK BALANCE ================= */

app.post("/check-balance", async (req, res) => {
    const { userId, passkey } = req.body;

    db.query("SELECT * FROM users WHERE id = ?", [userId], async (err, result) => {

        if (result.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = result[0];
        const validPasskey = await bcrypt.compare(passkey, user.passkey);

        if (!validPasskey) {
            return res.status(400).json({ message: "Wrong Passkey" });
        }

        res.json({ balance: user.balance });
    });
});

/* ================= HISTORY ================= */

app.get("/history/:id", (req, res) => {

    const userId = req.params.id;

    db.query(
        "SELECT * FROM transactions WHERE sender_id = ? OR receiver_id = ?",
        [userId, userId],
        (err, result) => {
            if (err) return res.status(500).json({ message: "Error fetching history" });
            res.json(result);
        }
    );
});

/* ================= START SERVER ================= */

app.listen(5500, () => {
    console.log("🚀 FINBANK Server running on port 5500");
});