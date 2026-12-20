require('dotenv').config();
const mongoose = require('mongoose');
const Lembaga = require('./models/LembagaModel');
const Pelatihan = require('./models/PelatihanModel');

async function main() {
  await mongoose.connect(process.env.DB_URI);

  let lembaga = await Lembaga.findOne({ kode: 'LPK01' });

  if (!lembaga) {
    lembaga = await Lembaga.create({
      kode: 'LPK01',
      nama: 'LPK Sriwijaya'
    });
  }

  const daftarPelatihan = [
    {
      kodePelatihan: 'PLT001',
      judul: 'Pelatihan Digital Marketing',
      kuota: 25,
      bidang: 'Pemasaran Digital',
      jadwal: {
        mulai: '2027-01-10',
        selesai: '2027-01-14'
      }
    },
    {
      kodePelatihan: 'PLT002',
      judul: 'Pelatihan Desain Grafis',
      kuota: 20,
      bidang: 'Desain Kreatif',
      jadwal: {
        mulai: '2027-01-17',
        selesai: '2027-01-21'
      }
    },
    {
      kodePelatihan: 'PLT003',
      judul: 'Pelatihan Microsoft Excel',
      kuota: 30,
      bidang: 'Administrasi Perkantoran',
      jadwal: {
        mulai: '2027-01-24',
        selesai: '2027-01-28'
      }
    }
  ];

  for (const item of daftarPelatihan) {
    const sudahAda = await Pelatihan.findOne({
      kodePelatihan: item.kodePelatihan
    });

    if (!sudahAda) {
      await Pelatihan.create({
        ...item,
        lembagaId: lembaga._id
      });
    }
  }

  console.log('Data berhasil disiapkan!');
  console.log('Total Lembaga:', await Lembaga.countDocuments());
  console.log('Total Pelatihan:', await Pelatihan.countDocuments());

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error('Gagal:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
