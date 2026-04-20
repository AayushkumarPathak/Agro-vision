import express from 'express';
const router = express.Router();
import * as apiController from '../controllers/apiController.js';
import jwtVerifyMiddleware from '../middleware/jwtMiddleware.js';
import cachingMiddleware from '../middleware/cachingMiddleware.js';

// Auth routes (public - no JWT required)
router.post('/auth/register', apiController.register);
router.post('/auth/login', apiController.login);
router.post('/auth/verify', apiController.verifyToken);

// Protected routes (JWT required)
router.post('/recommend', jwtVerifyMiddleware, cachingMiddleware, apiController.recommendCrop);
router.post('/disease-detect', jwtVerifyMiddleware, apiController.detectDisease);
router.get('/history', jwtVerifyMiddleware, apiController.getHistory);
router.post('/chatbot/ask-text', jwtVerifyMiddleware, apiController.askChatbot);
router.get('/health', jwtVerifyMiddleware, apiController.healthCheck);

export default router;


