const db = require("../config/db");
const Favorite = require("../models/favorite");

class FavoriteRepository {
    async findByUserId(userId) {
        return new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM Favorites WHERE userId = ? ORDER BY position ASC, createdAt ASC`,
                [userId],
                (err, rows) => {
                    if (err) return reject(err);
                    resolve((rows || []).map((row) => new Favorite(row)));
                }
            );
        });
    }

    async add(userId, { videoId, title, thumbnailUrl }, position) {
        const createdAt = new Date().toISOString();
        const pos = position ?? 0;
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT INTO Favorites (userId, videoId, title, thumbnailUrl, position, createdAt) VALUES (?, ?, ?, ?, ?, ?)`,
                [userId, videoId, title, thumbnailUrl || null, pos, createdAt],
                function (err) {
                    if (err) return reject(err);
                    resolve(
                        new Favorite({
                            id: this.lastID,
                            userId,
                            videoId,
                            title,
                            thumbnailUrl: thumbnailUrl || null,
                            position: pos,
                            createdAt,
                        })
                    );
                }
            );
        });
    }

    async delete(id, userId) {
        return new Promise((resolve, reject) => {
            db.run(`DELETE FROM Favorites WHERE id = ? AND userId = ?`, [id, userId], function (err) {
                if (err) return reject(err);
                resolve({ changes: this.changes });
            });
        });
    }

    async updateOrder(userId, orderedIds) {
        const promises = orderedIds.map((id, index) => {
            return new Promise((resolve, reject) => {
                db.run(`UPDATE Favorites SET position = ? WHERE id = ? AND userId = ?`, [index, id, userId], (err) => {
                    if (err) return reject(err);
                    resolve();
                });
            });
        });
        return Promise.all(promises);
    }
}

module.exports = new FavoriteRepository();
