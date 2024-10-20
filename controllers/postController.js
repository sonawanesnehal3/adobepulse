// controllers/postController.js
const axios = require('axios');
const { Post } = require('../models/Post');

const syncPosts = async (req, res) => {
    try {
        console.log('MEDIA URL:')
        console.log(`https://graph.facebook.com/v21.0/${process.env.INSTA_BUSINESS_ID}/media`);
        // Fetch posts from Instagram
        const response = await axios.get(`https://graph.facebook.com/v21.0/${process.env.INSTA_BUSINESS_ID}/media`, {
            params: {
                fields: 'caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count',
                access_token: process.env.ACCESS_TOKEN,
            },
        });

        const posts = response.data.data;

        // Log all posts before saving
        console.log('Posts fetched from Instagram:', posts);

        for (const post of posts) {
            // Log the individual post
            console.log('Post to be stored:', post);

            // Check if fields exceed length limits
            if (post.caption && post.caption.length > 255) {
                console.error('Caption too long:', post.caption);
                continue; // Skip this post or handle it accordingly
            }

            // Save to DB
            await Post.create({
                mediaType: post.media_type,
                caption: post.caption || '',
                media: post.media_url,
                commentCount: post.comments_count || 0,
                timestamp: post.timestamp,
                likes: post.like_count || 0,
            });
        }

        res.status(200).json({ message: 'Posts synced successfully' });
    } catch (error) {
        console.error('Error syncing posts:', error);
        res.status(500).json({ error: 'Error syncing posts' });
    }
};

// Export the controller
module.exports = {
    syncPosts,
};
