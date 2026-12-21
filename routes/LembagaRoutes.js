const express = require('express');
const router = express.Router();

const controller = require('../controllers/LembagaControllers');
const verifyToken = require('../middlewares/verifyToken');
const cekRole = require('../middlewares/cekRole');

router.get('/', controller.getAll);
router.post('/', verifyToken, controller.create);
router.put('/:id', verifyToken, controller.update);
router.delete('/:id', verifyToken, cekRole('admin'), controller.remove);

module.exports = router;
