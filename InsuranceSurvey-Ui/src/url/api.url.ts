const LOCAL_HOST =
  typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : 'localhost';
const PAGE_PROTOCOL =
  typeof window !== 'undefined' && window.location.protocol === 'https:'
    ? 'https:'
    : 'http:';

const IS_PRODUCTION_DOMAIN =
  LOCAL_HOST.includes('motosurvey.in') || LOCAL_HOST.includes('surveymaster.in');

const PROD_ORIGIN = `${PAGE_PROTOCOL}//${LOCAL_HOST}`;
const LOCAL_ORIGIN = `http://${LOCAL_HOST}`;

export const API_URL = IS_PRODUCTION_DOMAIN
  ? {
      // motosurvey.in / surveymaster.in production
      linkUrl: PROD_ORIGIN,
      reactLinkUrl: PROD_ORIGIN,
      api: `${PROD_ORIGIN}:4001`,
      dmsApi: `${PROD_ORIGIN}:4001`,
      apiFileSystem: `${PROD_ORIGIN}:4001`,
      aiApi: `${PROD_ORIGIN}:8001`,
    }
  : {
      // localhost / LAN development
      linkUrl: `${LOCAL_ORIGIN}:4200`,
      reactLinkUrl: `${LOCAL_ORIGIN}:3000`,
      api: `${LOCAL_ORIGIN}:4001`,
      dmsApi: `${LOCAL_ORIGIN}:4001`,
      apiFileSystem: `${LOCAL_ORIGIN}:4001`,
      aiApi: 'http://localhost:5173',
    };
