const axios = require('axios');

const metaGraphService = {
    async fetchPosts(instaBusinessId, accessToken) {
        try {
            const response = await axios.get(`https://graph.facebook.com/v21.0/${instaBusinessId}/media`, {
                params: {
                    fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
                    access_token: accessToken,
                },
            });
            return response.data.data; // Assuming data is in the `data` field
        } catch (error) {
            console.error('Error fetching posts from Meta Graph API:', error);
            throw error;
        }
    },
};

module.exports = metaGraphService;
