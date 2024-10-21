const express = require('express');
const { Post } = require('../models/Post');
const postController = require('../controllers/postController');
const communityService = require('../services/communityService');

const router = express.Router();

// Create a new post
router.post('/', async (req, res) => {
    try {
        const { title, caption, media, mediaType, commentCount, likes, score } = req.body;

        // Create the post with the new structure
        const post = await Post.create({
            title,
            caption,
            media,
            mediaType,
            commentCount: commentCount || 0, // Default to 0 if not provided
            timestamp: new Date(), // Set current timestamp
            likes: likes || 0, // Default to 0 if not provided
            score: score || 0, // Default to 0 if not provided
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get all posts
router.get('/', async (req, res) => {
    try {
        const posts = await Post.findAll();
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/sync-posts', postController.syncPosts); // Ensure this route matches your API structure

router.get('/community', async (req, res) => {
    try {
        const posts = await communityService.getCommunityData(req.query.product);
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
