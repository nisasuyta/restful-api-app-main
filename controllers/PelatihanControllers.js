const Pelatihan = require('../models/PelatihanModel');
const Lembaga = require('../models/LembagaModel');
const { errorHttp } = require('../middlewares/errorHandler');

const LIMIT_DEFAULT = 10;
const LIMIT_MAKS = 50;

const FIELD_SORT = [
  'kodePelatihan',
  'judul',
  'kuota',
  'bidang',
  'createdAt'
];

const FIELD_BOLEH_DIPILIH = [
  'kodePelatihan',
  'judul',
  'kuota',
  'bidang',
  'jadwal',
  'lembagaId',
  'createdAt'
];

function angkaAman(nilai, bawaan, min, maks) {
  const n = parseInt(nilai, 10);
  if (Number.isNaN(n)) return bawaan;
  return Math.min(Math.max(n, min), maks);
}

function tanggalValid(tanggal) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal || '')) return false;

  const date = new Date(`${tanggal}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === tanggal;
}

function validasiJadwal(jadwal) {
  if (!jadwal?.mulai || !jadwal?.selesai) {
    return 'Tanggal mulai dan selesai wajib diisi.';
  }

  if (!tanggalValid(jadwal.mulai) || !tanggalValid(jadwal.selesai)) {
    return 'Format tanggal harus benar.';
  }

  if (jadwal.selesai < jadwal.mulai) {
    return 'Tanggal selesai tidak boleh sebelum tanggal mulai.';
  }

  return null;
}



async function kodePelatihanBerikutnya() {
  const daftarKode = await Pelatihan.find()
    .select('kodePelatihan')
    .lean();

  const nomorTerbesar = daftarKode.reduce((terbesar, item) => {
    const cocok = String(item.kodePelatihan || '').match(/^PLT-?(\d+)$/i);
    return cocok ? Math.max(terbesar, Number(cocok[1])) : terbesar;
  }, 0);

  return `PLT${String(nomorTerbesar + 1).padStart(3, '0')}`;
}

exports.getNextCode = async (req, res) => {
  const nextCode = await kodePelatihanBerikutnya();
  res.json({ nextCode });
};

exports.create = async (req, res) => {
  try {
    const kesalahan = validasiJadwal(req.body.jadwal);

    if (kesalahan) {
      return res.status(400).json({ message: kesalahan });
    }

    const kodePelatihan = await kodePelatihanBerikutnya();

    const pelatihan = await Pelatihan.create({
      ...req.body,
      kodePelatihan
    });

    res.status(201).json({
      message: 'Pelatihan berhasil ditambahkan.',
      data: pelatihan
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  const filter = {};

  if (req.query.bidang) {
    filter.bidang = String(req.query.bidang).trim();
  }

  if (req.query.selesai) {
    filter['jadwal.selesai'] = String(req.query.selesai);
  }

  if (req.query.lembaga) {
    const lembaga = await Lembaga.findOne({
      kode: String(req.query.lembaga).toUpperCase()
    });

    filter.lembagaId = lembaga
      ? lembaga._id
      : { $in: [] };
  }

  const page = angkaAman(req.query.page, 1, 1, Number.MAX_SAFE_INTEGER);
  const limit = angkaAman(req.query.limit, LIMIT_DEFAULT, 1, LIMIT_MAKS);

  const sortParam = String(req.query.sort || '-createdAt');
  const arah = sortParam.startsWith('-') ? -1 : 1;
  const sortField = sortParam.replace(/^-/, '');

  if (!FIELD_SORT.includes(sortField)) {
    throw errorHttp(400, `Sort hanya boleh: ${FIELD_SORT.join(', ')}`);
  }

  let select = '';

  if (req.query.fields) {
    const fields = String(req.query.fields)
      .split(',')
      .map((f) => f.trim());

    if (!fields.every((f) => FIELD_BOLEH_DIPILIH.includes(f))) {
      throw errorHttp(400, 'Field yang diminta tidak diizinkan.');
    }

    select = fields.join(' ');
  }

  const query = Pelatihan.find(filter)
    .select(select)
    .sort({ [sortField]: arah, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  if (!select || select.split(' ').includes('lembagaId')) {
    query.populate('lembagaId', 'kode nama');
  }

  const [data, total] = await Promise.all([
    query,
    Pelatihan.countDocuments(filter)
  ]);

  res.json({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  });
};

exports.getById = async (req, res) => {
  const data = await Pelatihan.findById(req.params.id)
    .populate('lembagaId');

  if (!data) throw errorHttp(404, 'Data tidak ditemukan');

  res.json(data);
};

exports.update = async (req, res) => {
  const lama = await Pelatihan.findById(req.params.id);

  if (!lama) {
    throw errorHttp(404, 'Data tidak ditemukan');
  }

  const jadwalBaru = req.body.jadwal
    ? { ...lama.jadwal.toObject(), ...req.body.jadwal }
    : lama.jadwal.toObject();

  const kesalahan = validasiJadwal(jadwalBaru);

  if (kesalahan) {
    return res.status(400).json({ message: kesalahan });
  }

  const data = await Pelatihan.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.json(data);
};

exports.remove = async (req, res) => {
  const data = await Pelatihan.findByIdAndDelete(req.params.id);

  if (!data) throw errorHttp(404, 'Data tidak ditemukan');

  res.status(204).send();
};
