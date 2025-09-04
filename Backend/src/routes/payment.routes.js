const express = require('express');
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middlewares/auth.middleware');


const router = express.Router();

/* POST /api/payments/create/productId */
router.post('/create/:productId', authMiddleware.authUser,paymentController.createPayment)

/* POST /api/payments/verify */
router.post('/verify', authMiddleware.authUser,paymentController.verifyPayment)
module.exports = router;