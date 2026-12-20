const mongoose = require('mongoose');

const PendaftaranSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pelatihanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pelatihan',
    required: true
  },
  tanggalDaftar: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

PendaftaranSchema.index(
  { userId: 1, pelatihanId: 1 },
  { unique: true }
);

module.exports = mongoose.model('Pendaftaran', PendaftaranSchema);
