const express = require('express')
const router = express.Router();
const { listEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { authRequired, requireRole } = require('../middleware/auth');


router.get('/',listEvents)
router.get('/:id',getEvent)


router.post('/', authRequired, requireRole('organizer'), createEvent);
router.put('/:id', authRequired, requireRole('organizer'), updateEvent);
router.delete('/:id', authRequired, requireRole('organizer'), deleteEvent);

module.exports = router;