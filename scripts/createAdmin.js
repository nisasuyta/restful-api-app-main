require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/UserModel');

async function main() {
  await mongoose.connect(process.env.DB_URI);

  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

  await User.findOneAndUpdate(
    { email },
    {
      $set: {
        nama: 'Administrator',
        email,
        password,
        role: 'admin'
      },
      $setOnInsert: {
        alamat: { jalan: '-', kota: 'Palembang' }
      }
    },
    { upsert: true, new: true, runValidators: true }
  );

  console.log('Akun admin berhasil dibuat.');
  console.log('Email:', email);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Gagal:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
