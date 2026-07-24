const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/refresh', authCtrl.refresh);
router.post('/logout', protect, authCtrl.logout);
router.get('/me', protect, authCtrl.getMe);
router.patch('/me', protect, authCtrl.updateMe);
router.patch('/change-password', protect, authCtrl.changePassword);

module.exports = router;
