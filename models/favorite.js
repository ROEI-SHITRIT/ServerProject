class Favorite {
    constructor({ id, userId, videoId, title, thumbnailUrl, position, createdAt }) {
        this.id = id;
        this.userId = userId;
        this.videoId = videoId;
        this.title = title;
        this.thumbnailUrl = thumbnailUrl || null;
        this.position = position ?? 0;
        this.createdAt = createdAt;
    }
}

module.exports = Favorite;
