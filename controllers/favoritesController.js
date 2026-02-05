const axios = require("axios");
const favoriteRepository = require("../repositories/favoriteRepository");

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

async function searchYouTube(q) {
    const key = process.env.YOUTUBE_API_KEY;
    if (!key) {
        throw new Error("YOUTUBE_API_KEY not configured");
    }
    const referer = process.env.YOUTUBE_API_REFERER || "http://localhost:3000/";
    try {
        const { data } = await axios.get(`${YOUTUBE_API_BASE}/search`, {
            params: {
                part: "snippet",
                type: "video",
                q: q || "",
                key,
                maxResults: 12,
            },
            headers: {
                Referer: referer,
            },
        });
        return (data.items || []).map((item) => ({
            videoId: item.id.videoId,
            title: item.snippet.title,
            thumbnailUrl: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
        }));
    } catch (err) {
        const msg = err.response?.data?.error?.message || err.message;
        const code = err.response?.data?.error?.code || err.response?.status;
        throw new Error(`YouTube API ${code}: ${msg}`);
    }
}

class FavoritesController {
    showPage(req, res) {
        res.render("favorites", { user: req.session.user });
    }

    async list(req, res) {
        try {
            const userId = req.session.user.id;
            const list = await favoriteRepository.findByUserId(userId);
            res.json(list);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    async search(req, res) {
        try {
            const q = req.query.q || "";
            const items = await searchYouTube(q);
            res.json(items);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    async add(req, res) {
        try {
            const userId = req.session.user.id;
            const { videoId, title, thumbnailUrl } = req.body;
            if (!videoId || !title) {
                return res.status(400).json({ error: "videoId and title required" });
            }
            const fav = await favoriteRepository.add(userId, { videoId, title, thumbnailUrl });
            res.status(201).json(fav);
        } catch (err) {
            if (err.message && err.message.includes("UNIQUE")) {
                return res.status(409).json({ error: "Already in favorites" });
            }
            res.status(500).json({ error: err.message });
        }
    }

    async remove(req, res) {
        try {
            const userId = req.session.user.id;
            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                return res.status(400).json({ error: "Invalid id" });
            }
            await favoriteRepository.delete(id, userId);
            res.status(204).send();
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    async updateOrder(req, res) {
        try {
            const userId = req.session.user.id;
            const { orderedIds } = req.body;
            if (!Array.isArray(orderedIds)) {
                return res.status(400).json({ error: "orderedIds array required" });
            }
            await favoriteRepository.updateOrder(userId, orderedIds);
            res.status(204).send();
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
}

module.exports = new FavoritesController();
