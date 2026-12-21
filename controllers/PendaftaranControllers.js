const mongoose = require('mongoose');
const Pendaftaran = require('../models/PendaftaranModel');
const Pelatihan = require('../models/PelatihanModel');

function tanggalHariIni() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());

  const nilai = {};
  parts.forEach(part => {
    nilai[part.type] = part.value;
  });

  return `${nilai.year}-${nilai.month}-${nilai.day}`;
}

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

  const item = await Pelatihan.findById(pelatihanId);

  if (!item) {
    return res.status(404).json({
      message: 'Pelatihan tidak ditemukan.'
    });
  }

  const selesai = item.jadwal?.selesai;

  if (!selesai) {
    return res.status(400).json({
      message: 'Tanggal selesai pelatihan belum ditentukan.'
    });
  }

  if (selesai < tanggalHariIni()) {
    return res.status(410).json({
      message: 'Pendaftaran ditutup karena masa pelatihan sudah berakhir.'
    });
  }

  const pelatihan = await Pelatihan.findOneAndUpdate(
    { _id: pelatihanId, kuota: { $gt: 0 } },
    { $inc: { kuota: -1 } },
    { new: true }
  );

  if (!pelatihan) {
    return res.status(409).json({
      message: 'Kuota pelatihan sudah habis.'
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
