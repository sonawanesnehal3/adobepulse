const axios = require('axios');
const {load} = require("cheerio");

const COMMUNITY_URL = "https://community.adobe.com/plugins/custom/adobe/adobe/community-page-data-fetch?tabID=featured&count=0&page=1&sort=sort-0&filter=filter-0&lang=en&boardId=";

const COMMUNITY_BOARDS = {
    PHOTOSHOP: "ct-photoshop",
    ACROBAT: "ct-acrobat",
    INDESIGN: "ct-indesign",
    ILLUTRATOR: "ct-illustrator",
    PREMIERE_PRO: "ct-premiere-pro",
    AFTER_EFFECTS: "ct-after-effects",
    EXPRESS: "ct-adobe-express",
    LIGHTROOM: "ct-lightroom",
    FRESCO: "ct-Fresco",
    ACROBAT_MOBILE: "ct-acrobat-reader-mobile",
    SUBSTANCE_3D: "ct-adobe-substance-3d-viewer-beta"
};

const communityService = {
    async getCommunityData(product) {
        try {
            const response = await axios.get(COMMUNITY_URL + COMMUNITY_BOARDS[product]);
            if (response.status !== 200) {
                console.error('Error fetching community data:', response.status);
                return 500;
            }
    
            let html = response.data;
            const $ = load(html);
            let commPosts = [];
            $('.preview-card__translate-container.featured-card').each(function() {
                commPosts.push({
                    title: $(this).find('.lia-component-kudos-widget-button-version-3').attr('data-subject'),
                    description: $(this).find('.spectrum-Body3.preview-card__body.preview-card__serif-font-family').html(),
                    link: "https://community.adobe.com" + $(this).find('.unread').attr("href"),
                });
            });
            return commPosts;
    
        } catch (error) {
            console.error('Error fetching community data:', error);
            return [];
        }
    }
};

module.exports = communityService;