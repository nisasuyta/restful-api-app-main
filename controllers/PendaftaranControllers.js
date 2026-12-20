const mongoose = require('mongoose');
const Pendaftaran = require('../models/PendaftaranModel');
const Pelatihan = require('../models/PelatihanModel');

exports.daftar = async (req, res) => {
  const { pelatihanId } = req.body;

  if (!mongoose.Types.ObjectId.isValid(pelatihanId)) {
    return res.status(400).json({
      message: 'ID pelatihan tidak valid.'
    });
  }

  const sudahDaftar = await Pendaftaran.findOne({
    userId: req.user.id,
    pelatihanId
  });

  if (sudahDaftar) {
    return res.status(409).json({
      message: 'Kamu sudah terdaftar pada pelatihan ini.'
    });
  }

  const pelatihan = await Pelatihan.findOneAndUpdate(
    { _id: pelatihanId, kuota: { $gt: 0 } },
    { $inc: { kuota: -1 } },
    { new: true }
  );

  if (!pelatihan) {
    const ada = await Pelatihan.exists({ _id: pelatihanId });

    return res.status(ada ? 400 : 404).json({
      message: ada ? 'Kuota pelatihan sudah habis.' : 'Pelatihan tidak ditemukan.'
    });
  }

  try {
    const data = await Pendaftaran.create({
      userId: req.user.id,
      pelatihanId
    });

    res.status(201).json({
      message: 'Pendaftaran pelatihan berhasil!',
      data
    });
  } catch (error) {
    await Pelatihan.updateOne(
      { _id: pelatihanId },
      { $inc: { kuota: 1 } }
    );

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Kamu sudah terdaftar pada pelatihan ini.'
      });
    }

    throw error;
  }
};

exports.getSaya = async (req, res) => {
  const data = await Pendaftaran.find({
    userId: req.user.id
  })
    .populate('pelatihanId', 'kodePelatihan judul bidang kuota jadwal')
    .sort({ createdAt: -1 });

  res.json(data);
};
