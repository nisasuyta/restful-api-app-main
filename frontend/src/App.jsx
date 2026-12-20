import PendaftaranSaya from "./PendaftaranSaya";
import KatalogPelatihan from "./KatalogPelatihan";
import Register from "./Register";
import Dashboard from "./Dashboard";
import Login from "./Login";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router";
import { getPelatihan } from "./api";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="brand">PelatihanKerja</Link>
      <div className="nav-links">
        <Link to="/pelatihan">Pelatihan</Link>
        <Link to="/pendaftaran">Buat Akun</Link>
        <Link to="/form-data">Tambah Data</Link>
        <Link to="/pendaftaran-saya">Pendaftaran Saya</Link>
        <Link to="/login">Login</Link>
      </div>
      <span className="nim">NPM: 2428240150</span>
    </nav>
  );
}

function Beranda() {
  return (
    <main className="container">
      <section className="hero">
        <p className="eyebrow">SISTEM INFORMASI PELATIHAN KERJA</p>
        <h1>Selamat Datang!</h1>
        <p>Temukan program pelatihan untuk mengembangkan keterampilanmu.</p>
        <Link to="/pelatihan" className="button">Lihat Pelatihan</Link>
      </section>
    </main>
  );
}

function HalamanPelatihan() {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getPelatihan()
      .then(setData)
      .catch(() => setError("Gagal memuat data."));
  }, []);

  return (
    <main className="container">
      <h1>Daftar Pelatihan Kerja</h1>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {data.map((item) => (
          <article className="card" key={item._id}>
            <span className="tag">{item.bidang}</span>
            <h2>{item.judul}</h2>
            <p>Kode: {item.kodePelatihan}</p>
            <p>Kuota: {item.kuota} peserta</p>
          </article>
        ))}
      </div>
    </main>
  );
}

function FormPendaftaran() {
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    alamat: { jalan: "", kota: "" }
  });
  const [error, setError] = useState({});
  const [message, setMessage] = useState("");

  function ubah(e) {
    const { name, value } = e.target;

    if (name === "jalan" || name === "kota") {
      setForm(prev => ({
        ...prev,
        alamat: { ...prev.alamat, [name]: value }
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  }

  function submit(e) {
    e.preventDefault();
    const err = {};

    if (!form.nama.trim()) err.nama = "Nama wajib diisi";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      err.email = "Email tidak valid";
    if (form.password.length < 8)
      err.password = "Password minimal 8 karakter";
    if (!form.alamat.jalan.trim()) err.jalan = "Alamat wajib diisi";
    if (!form.alamat.kota.trim()) err.kota = "Kota wajib diisi";

    setError(err);
    setMessage(
      Object.keys(err).length === 0
        ? "Validasi pendaftaran berhasil!"
        : ""
    );
  }

  return (
    <main className="container narrow">
      <h1>Form Pendaftaran</h1>
      <p className="subtitle">Lengkapi data pendaftaran berikut.</p>
      <form className="form-card" onSubmit={submit}>
        <label>Nama Lengkap</label>
        <input name="nama" value={form.nama} onChange={ubah} />
        {error.nama && <small>{error.nama}</small>}

        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={ubah} />
        {error.email && <small>{error.email}</small>}

        <label>Password</label>
        <input type="password" name="password" value={form.password} onChange={ubah} />
        {error.password && <small>{error.password}</small>}

        <label>Alamat Jalan</label>
        <input name="jalan" value={form.alamat.jalan} onChange={ubah} />
        {error.jalan && <small>{error.jalan}</small>}

        <label>Kota</label>
        <input name="kota" value={form.alamat.kota} onChange={ubah} />
        {error.kota && <small>{error.kota}</small>}

        <button className="button" type="submit">Daftar</button>
        {message && <p className="success">{message}</p>}
      </form>
    </main>
  );
}

function FormDataPelatihan() {
  const [form, setForm] = useState({
    kodePelatihan: "",
    judul: "",
    kuota: "",
    bidang: "",
    jadwal: { mulai: "", selesai: "" }
  });
  const [error, setError] = useState({});
  const [message, setMessage] = useState("");

  function ubah(e) {
    const { name, value } = e.target;

    if (name === "mulai" || name === "selesai") {
      setForm(prev => ({
        ...prev,
        jadwal: { ...prev.jadwal, [name]: value }
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  }

  function submit(e) {
    e.preventDefault();
    const err = {};

    if (!form.kodePelatihan.trim()) err.kodePelatihan = "Kode wajib diisi";
    if (!form.judul.trim()) err.judul = "Judul wajib diisi";
    if (!form.kuota || Number(form.kuota) < 1) err.kuota = "Kuota minimal 1";
    if (!form.bidang.trim()) err.bidang = "Bidang wajib diisi";
    if (!form.jadwal.mulai) err.mulai = "Tanggal mulai wajib diisi";
    if (!form.jadwal.selesai) err.selesai = "Tanggal selesai wajib diisi";
    if (form.jadwal.mulai && form.jadwal.selesai &&
        form.jadwal.selesai < form.jadwal.mulai) {
      err.selesai = "Tanggal selesai harus setelah tanggal mulai";
    }

    setError(err);
    setMessage(
      Object.keys(err).length === 0
        ? "Validasi data pelatihan berhasil!"
        : ""
    );
  }

  return (
    <main className="container narrow">
      <h1>Form Data Pelatihan</h1>
      <p className="subtitle">Masukkan informasi pelatihan.</p>
      <form className="form-card" onSubmit={submit}>
        <label>Kode Pelatihan</label>
        <input name="kodePelatihan" value={form.kodePelatihan} onChange={ubah} />
        {error.kodePelatihan && <small>{error.kodePelatihan}</small>}

        <label>Judul Pelatihan</label>
        <input name="judul" value={form.judul} onChange={ubah} />
        {error.judul && <small>{error.judul}</small>}

        <label>Kuota Peserta</label>
        <input type="number" min="1" name="kuota" value={form.kuota} onChange={ubah} />
        {error.kuota && <small>{error.kuota}</small>}

        <label>Bidang Pelatihan</label>
        <input name="bidang" value={form.bidang} onChange={ubah} />
        {error.bidang && <small>{error.bidang}</small>}

        <label>Tanggal Mulai</label>
        <input type="date" name="mulai" value={form.jadwal.mulai} onChange={ubah} />
        {error.mulai && <small>{error.mulai}</small>}

        <label>Tanggal Selesai</label>
        <input type="date" name="selesai" value={form.jadwal.selesai} onChange={ubah} />
        {error.selesai && <small>{error.selesai}</small>}

        <button className="button" type="submit">Validasi Data</button>
        {message && <p className="success">{message}</p>}
      </form>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Beranda />} />
        <Route path="/pelatihan" element={<KatalogPelatihan />} />
        <Route path="/pendaftaran" element={<Register />} />
        <Route path="/form-data" element={<FormDataPelatihan />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<main className="container"><h1>Halaman tidak ditemukan</h1><Link to="/">Kembali</Link></main>} />
      <Route path="/pendaftaran-saya" element={<PendaftaranSaya />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
