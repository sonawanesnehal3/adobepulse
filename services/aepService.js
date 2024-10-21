const axios = require('axios');

const IMS_QUERY_PARAMS = {
    client_id: process.env.IMS_CLIENT_ID,
    client_secret: process.env.IMS_CLIENT_SECRET,
    grant_type: "client_credentials",
    scope: "openid,AdobeID,read_organizations,additional_info.projectedProductContext,session"
};
const IMS_URL = "https://ims-na1.adobelogin.com/ims/token/v3";
const EXPIRES_IN = 85680;

let QUERY_PARAMS_EMAIL = "?schema.name=_xdm.context.profile&entityIdNS=email&entityId=";
let QUERY_PARAMS_ECID = "?schema.name=_xdm.context.profile&entityIdNS=ECID&entityId=";
let QUERY_PARAMS_EVENTS = "?schema.name=_xdm.context.experienceevent&relatedSchema.name=_xdm.context.profile&limit=20&fields=endUserIDs,web,channel&orderby=-timestamp&relatedEntityId=";
const AEP_URL = "https://platform.adobe.io/data/core/ups/access/entities";
const SANDBOX = "xlg-prod";

const FILTERED_OUT_PRODUCTS = ["TEAM", "EDU", "CCSN", "STOCK"];

const aepService = {
    EXPIRY_TIME: 0,
    BEARER_TOKEN: "",

    async getBearerToken() {
        const currentTime = Math.floor(Date.now() / 1000); // current time in seconds
        if (currentTime >= this.EXPIRY_TIME) {
            try {
                console.debug('Fetching new bearer token ...');
                const response = await axios.post(IMS_URL, null, { params: IMS_QUERY_PARAMS });
                this.EXPIRY_TIME = currentTime + EXPIRES_IN;
                this.BEARER_TOKEN = `Bearer ${response.data.access_token}`;
            } catch (error) {
                console.error('Error fetching bearer token:', error);
            }
        }
        //return BEARER_TOKEN;
    },

    async getAepUserDataByEmail(email) {
        try {
            await this.getBearerToken();
            let headers = {
                Authorization: this.BEARER_TOKEN,
                'x-api-key': process.env.IMS_CLIENT_ID,
                'x-gw-ims-org-id': process.env.IMS_ORG_ID,
                'x-sandbox-name': SANDBOX
            };
            let aep_url = AEP_URL + QUERY_PARAMS_EMAIL + encodeURIComponent(email);

            const response = await axios.get(aep_url, { headers });
            if (response.status !== 200) {
                console.error('Error in get AEP data by email: ', response.status);
                return 500;
            }

            let data = response.data[Object.keys(response.data)[0]];
            let entityId = data.entityId;
            let guids = data.entity._adobe_corpnew.memberAccountGUID;

            let appUsageKey = Object.keys(guids).find(key => guids[key].appUsage);
            let appUsage = appUsageKey ? Object.keys(guids[appUsageKey].appUsage) : [];

            let modelsAndScoresKey = Object.keys(guids).find(key => guids[key].modelsAndScores);
            let skuProducts = [];
            if (modelsAndScoresKey) {
                let skuActions = guids[modelsAndScoresKey].modelsAndScores.SKU_Rank_V4.actions;
                skuProducts = skuActions
                                .sort((a, b) => a.rank - b.rank)
                                .map(p => p.action)
                                .filter(p => !FILTERED_OUT_PRODUCTS.includes(p));
            }
            return {skuProducts, appUsage};

        } catch(error) {
            console.error('Error in getAepUserDataByEmail: ', error);
            return 500;
        }
    },

    async getAepUserEventsByECID(ECID) {
        try {
            await this.getBearerToken();
            let headers = {
                Authorization: this.BEARER_TOKEN,
                'x-api-key': process.env.IMS_CLIENT_ID,
                'x-gw-ims-org-id': process.env.IMS_ORG_ID,
                'x-sandbox-name': SANDBOX
            };
            let ecid_url = AEP_URL + QUERY_PARAMS_ECID + encodeURIComponent(ECID);

            const response = await axios.get(ecid_url, { headers });
            if (response.status !== 200) {
                console.error('Error in get AEP data by ECID: ', response.status);
                return 500;
            }

            let data = response.data[Object.keys(response.data)[0]];
            let entityId = data.entityId;

            let events_url = AEP_URL + QUERY_PARAMS_EVENTS + encodeURIComponent(entityId);
            const res = await axios.get(events_url, { headers });
            if (res.status !== 200) {
                console.error('Error in get AEP events: ', response.status);
                return 500;
            }
            let events = res.data.children;
            return events;

        } catch (error) {
            console.error('Error in getAepUserEventsByECID: ', error);
            return 500;
        }
    },
};

module.exports = aepService;