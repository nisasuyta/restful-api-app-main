import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import api, { getPelatihan, getLembaga } from "./api";

const formAwal = {
  kodePelatihan: "",
  judul: "",
  kuota: "",
  bidang: "",
  jadwal: { mulai: "", selesai: "" },
  lembagaId: ""
};

function Dashboard() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [data, setData] = useState([]);
  const [lembaga, setLembaga] = useState([]);
  const [form, setForm] = useState(formAwal);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [hasil, daftarLembaga] = await Promise.all([
        getPelatihan(),
        getLembaga()
      ]);

      setData(hasil);
      setLembaga(daftarLembaga);

      setForm(prev => ({
        ...prev,
        lembagaId: prev.lembagaId || daftarLembaga[0]?._id || ""
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Gagal mengambil data.");
    }
  }

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  function handleChange(e) {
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

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.lembagaId) {
      setError("Pilih lembaga terlebih dahulu.");
      return;
    }

    try {
      const payload = {
        ...form,
        kuota: Number(form.kuota)
      };

      if (editId) {
        await api.put(`/Pelatihan/${editId}`, payload);
        setMessage("Data pelatihan berhasil diperbarui.");
      } else {
        await api.post("/Pelatihan", payload);
        setMessage("Data pelatihan berhasil ditambahkan.");
      }

      setForm({
        ...formAwal,
        lembagaId: lembaga[0]?._id || ""
      });
      setEditId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan data.");
    }
  }

  function mulaiEdit(item) {
    const idLembaga =
      typeof item.lembagaId === "object"
        ? item.lembagaId?._id
        : item.lembagaId;

    setForm({
      kodePelatihan: item.kodePelatihan || "",
      judul: item.judul || "",
      kuota: item.kuota || "",
      bidang: item.bidang || "",
      jadwal: {
        mulai: item.jadwal?.mulai || "",
        selesai: item.jadwal?.selesai || ""
      },
      lembagaId: idLembaga || ""
    });

    setEditId(item._id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function hapusData(id) {
    if (!window.confirm("Yakin ingin menghapus data ini?")) return;

    try {
      await api.delete(`/Pelatihan/${id}`);
      setMessage("Data berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus data.");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <main className="container">
      <h1>Dashboard Pengelolaan Pelatihan</h1>
      <p className="subtitle">
        Selamat datang, {user?.nama || "Pengguna"}!
        {" "}Role: {user?.role || "user"}
      </p>

      <button className="button" onClick={logout}>Logout</button>

      <h2>{editId ? "Edit Pelatihan" : "Tambah Pelatihan"}</h2>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>Kode Pelatihan</label>
        <input name="kodePelatihan" value={form.kodePelatihan}
          onChange={handleChange} required />

        <label>Judul Pelatihan</label>
        <input name="judul" value={form.judul}
          onChange={handleChange} required />

        <label>Kuota</label>
        <input type="number" min="1" name="kuota"
          value={form.kuota} onChange={handleChange} required />

        <label>Bidang</label>
        <input name="bidang" value={form.bidang}
          onChange={handleChange} required />

        <label>Tanggal Mulai</label>
        <input type="date" name="mulai"
          value={form.jadwal.mulai} onChange={handleChange} />

        <label>Tanggal Selesai</label>
        <input type="date" name="selesai"
          value={form.jadwal.selesai} onChange={handleChange} />

        <label>Lembaga</label>
        <select name="lembagaId" value={form.lembagaId}
          onChange={handleChange} required>
          <option value="">Pilih Lembaga</option>
          {lembaga.map(item => (
            <option key={item._id} value={item._id}>
              {item.nama}
            </option>
          ))}
        </select>

        <button className="button" type="submit">
          {editId ? "Simpan Perubahan" : "Tambah Data"}
        </button>

        {editId && (
          <button type="button" onClick={() => {
            setForm(formAwal);
            setEditId(null);
          }}>
            Batal Edit
          </button>
        )}
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h2>Daftar Data Pelatihan</h2>

      <div className="grid">
        {data.map(item => (
          <article className="card" key={item._id}>
            <span className="tag">{item.bidang}</span>
            <h2>{item.judul}</h2>
            <p>Kode: {item.kodePelatihan}</p>
            <p>Kuota: {item.kuota} peserta</p>
            <p>Lembaga: {item.lembagaId?.nama || "-"}</p>

            <button className="button" onClick={() => mulaiEdit(item)}>
              Edit
            </button>

            {user?.role === "admin" && (
              <button onClick={() => hapusData(item._id)}>
                Hapus
              </button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}

export default Dashboard;
