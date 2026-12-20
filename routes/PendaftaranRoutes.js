const express = require('express');
const router = express.Router();

const Controller = require('../controllers/PendaftaranControllers');
const verifyToken = require('../middlewares/verifyToken');

router.post('/', verifyToken, Controller.daftar);
router.get('/saya', verifyToken, Controller.getSaya);

module.exports = router;
