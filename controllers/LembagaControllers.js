const Lembaga = require('../models/LembagaModel');
const Pelatihan = require('../models/PelatihanModel');

exports.create = async (req, res) => {
  try {
    const lembaga = await Lembaga.create({
      kode: req.body.kode,
      nama: req.body.nama
    });

    res.status(201).json({
      message: 'Lembaga berhasil ditambahkan.',
      data: lembaga
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  const data = await Lembaga.find().sort({ nama: 1 });
  res.json(data);
};

exports.update = async (req, res) => {
  try {
    const data = await Lembaga.findByIdAndUpdate(
      req.params.id,
      { kode: req.body.kode, nama: req.body.nama },
      { new: true, runValidators: true }
    );

    if (!data) {
      return res.status(404).json({ message: 'Lembaga tidak ditemukan.' });
    }

    res.json({ message: 'Lembaga berhasil diperbarui.', data });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  const digunakan = await Pelatihan.exists({
    lembagaId: req.params.id
  });

  if (digunakan) {
    return res.status(409).json({
      message: 'Lembaga tidak dapat dihapus karena masih digunakan oleh pelatihan.'
    });
  }

  const data = await Lembaga.findByIdAndDelete(req.params.id);

  if (!data) {
    return res.status(404).json({ message: 'Lembaga tidak ditemukan.' });
  }

  res.status(204).send();
};
