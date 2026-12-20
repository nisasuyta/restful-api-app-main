const User = require('../models/UserModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

function buatToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
}

exports.register = async (req, res) => {
  const { nama, email, password, alamat } = req.body;

  if (!nama || !email || !password) {
    return res.status(400).json({
      message: 'Nama, email, dan password wajib diisi.'
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Email tidak valid.' });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'Password minimal 8 karakter.'
    });
  }

  const emailNormal = email.toLowerCase().trim();
  const existing = await User.findOne({ email: emailNormal });

  if (existing) {
    return res.status(409).json({ message: 'Email sudah terdaftar.' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    nama,
    email: emailNormal,
    password: hashedPassword,
    alamat: alamat || {},
    role: 'user'
  });

  res.status(201).json({
    message: 'Registrasi berhasil.',
    token: buatToken(user),
    user: {
      id: user._id,
      nama: user.nama,
      email: user.email,
      role: user.role
    }
  });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'Email dan password wajib diisi.'
    });
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim()
  }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      message: 'Email atau password salah.'
    });
  }

  res.json({
    message: 'Login berhasil.',
    token: buatToken(user),
    user: {
      id: user._id,
      nama: user.nama,
      email: user.email,
      role: user.role
    }
  });
};
