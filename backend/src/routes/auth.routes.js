const router = require('express').Router();
const c = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const v = require('../validators/auth.validator');

router.post('/register', v.registerRules, validate, c.register);
router.post('/login', v.loginRules, validate, c.login);
router.get('/me', protect, c.getMe);
router.put('/profile', protect, v.profileRules, validate, c.updateProfile);
router.put('/change-password', protect, v.changePasswordRules, validate, c.changePassword);

module.exports = router;
