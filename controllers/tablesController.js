const db = require("../config/db");

function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) return reject(err);
            resolve(rows || []);
        });
    });
}

async function showPage(req, res) {
    try {
        const users = await all("SELECT id, email, fullName, createdAt FROM Users ORDER BY id");
        const favorites = await all(
            "SELECT f.id, f.userId, f.videoId, f.title, f.thumbnailUrl, f.position, f.createdAt, u.email as userEmail, u.fullName as userFullName FROM Favorites f LEFT JOIN Users u ON f.userId = u.id ORDER BY f.userId, f.position, f.createdAt"
        );
        res.render("tables", { users, favorites });
    } catch (err) {
        res.status(500).send(err.message);
    }
}

module.exports = { showPage };
