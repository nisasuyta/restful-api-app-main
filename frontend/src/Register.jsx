import { useState } from "react";
import { Link } from "react-router";
import api from "./api";

function Register() {
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    alamat: {
      jalan: "",
      kota: ""
    }
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(e) {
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

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await api.post("/auth/register", form);

      setMessage(response.data.message + " Silakan login.");
      setForm({
        nama: "",
        email: "",
        password: "",
        alamat: { jalan: "", kota: "" }
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registrasi gagal. Coba lagi."
      );
    }
  }

  return (
    <main className="container narrow">
      <h1>Daftar Akun</h1>
      <p className="subtitle">Buat akun untuk mengikuti pelatihan kerja.</p>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>Nama Lengkap</label>
        <input name="nama" value={form.nama} onChange={handleChange} required />

        <label>Email</label>
        <input type="email" name="email" value={form.email}
          onChange={handleChange} required />

        <label>Password</label>
        <input type="password" name="password" value={form.password}
          onChange={handleChange} minLength="8" required />

        <label>Alamat Jalan</label>
        <input name="jalan" value={form.alamat.jalan}
          onChange={handleChange} required />

        <label>Kota</label>
        <input name="kota" value={form.alamat.kota}
          onChange={handleChange} required />

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <button type="submit" className="button">Daftar Sekarang</button>

        <p>Sudah punya akun? <Link to="/login">Login di sini</Link></p>
      </form>
    </main>
  );
}

export default Register;
