const express = require('express');
const router = express.Router();

const PelatihanController = require('../controllers/PelatihanControllers');
const verifyToken = require('../middlewares/verifyToken');
const cekRole = require('../middlewares/cekRole');

router.get('/', PelatihanController.getAll);
router.get('/next-code', verifyToken, PelatihanController.getNextCode);
router.get('/:id', PelatihanController.getById);

router.post('/', verifyToken, PelatihanController.create);
router.put('/:id', verifyToken, PelatihanController.update);
router.delete('/:id', verifyToken, cekRole('admin'), PelatihanController.remove);

module.exports = router;
