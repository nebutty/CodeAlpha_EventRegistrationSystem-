const express = require('express');
const router = express.Router();
const { registerForEvent, getUserRegistrations, cancelRegistration } = require('../controllers/registrationController');
const { authRequired } = require('../middleware/auth');

router.post('/', authRequired, registerForEvent);
router.get('/me', authRequired, getUserRegistrations); 

router.get('/user/:userId', authRequired, getUserRegistrations);
router.delete('/:id', authRequired, cancelRegistration);

module.exports = router;