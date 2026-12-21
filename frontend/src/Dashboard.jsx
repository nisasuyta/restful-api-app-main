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

const lembagaAwal = {
  kode: "",
  nama: ""
};

function tanggalIndonesia(tanggal) {
  if (!tanggal) return "-";
  return new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function sudahKedaluwarsa(item) {
  if (!item.jadwal?.selesai) return false;

  const sekarang = new Date();
  sekarang.setHours(0, 0, 0, 0);

  const akhir = new Date(`${item.jadwal.selesai}T00:00:00`);
  return !Number.isNaN(akhir.getTime()) && akhir < sekarang;
}




function statusPelatihan(item) {
  if (!item.jadwal?.mulai || !item.jadwal?.selesai) {
    return "Tanggal belum lengkap";
  }

  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);

  const mulai = new Date(`${item.jadwal.mulai}T00:00:00`);
  const selesai = new Date(`${item.jadwal.selesai}T00:00:00`);

  if (selesai < hariIni) return "Kedaluwarsa";
  if (mulai > hariIni) return "Akan Datang";
  return "Sedang Berlangsung";
}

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
  const [nextCode, setNextCode] = useState('Memuat...');

  const [form, setForm] = useState(formAwal);
  const [formLembaga, setFormLembaga] = useState(lembagaAwal);

  const [editId, setEditId] = useState(null);
  const [editLembagaId, setEditLembagaId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [hasil, daftarLembaga, kodeBerikutnya] = await Promise.all([
        getPelatihan(),
        getLembaga(),
        api.get('/Pelatihan/next-code')
      ]);

      setData(hasil);
      setLembaga(daftarLembaga);
      setNextCode(kodeBerikutnya.data.nextCode);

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

  if (!token) return <Navigate to="/login" replace />;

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

  async function simpanPelatihan(e) {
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
        kodePelatihan: editId ? form.kodePelatihan : nextCode,
        kuota: Number(form.kuota)
      };

      if (editId) {
        await api.put(`/Pelatihan/${editId}`, payload);
        setMessage("Pelatihan berhasil diperbarui.");
      } else {
        await api.post("/Pelatihan", payload);
        setMessage("Pelatihan berhasil ditambahkan.");
      }

      setForm({
        ...formAwal,
        lembagaId: lembaga[0]?._id || ""
      });
      setEditId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan pelatihan.");
    }
  }

  function mulaiEditPelatihan(item) {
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function hapusPelatihan(id) {
    if (!window.confirm("Yakin ingin menghapus pelatihan ini?")) return;

    try {
      await api.delete(`/Pelatihan/${id}`);
      setMessage("Pelatihan berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus pelatihan.");
    }
  }

  async function simpanLembaga(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      if (editLembagaId) {
        await api.put(`/Lembaga/${editLembagaId}`, formLembaga);
        setMessage("Lembaga berhasil diperbarui.");
      } else {
        await api.post("/Lembaga", formLembaga);
        setMessage("Lembaga berhasil ditambahkan.");
      }

      setFormLembaga(lembagaAwal);
      setEditLembagaId(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menyimpan lembaga.");
    }
  }

  async function hapusLembaga(id) {
    if (!window.confirm("Yakin ingin menghapus lembaga ini?")) return;

    try {
      await api.delete(`/Lembaga/${id}`);
      setMessage("Lembaga berhasil dihapus.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Gagal menghapus lembaga.");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <main className="container">
      <h1>Dashboard Pengelolaan</h1>
      <p className="subtitle">
        Selamat datang, {user?.nama || "Pengguna"}!
        {" "}Role: {user?.role || "user"}
      </p>

      <button className="button" onClick={logout}>Logout</button>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <hr />

      <h2>{editLembagaId ? "Edit Lembaga" : "Tambah Lembaga"}</h2>

      <form className="form-card" onSubmit={simpanLembaga}>
        <label>Kode Lembaga</label>
        <input
          value={formLembaga.kode}
          onChange={e => setFormLembaga({
            ...formLembaga,
            kode: e.target.value
          })}
          placeholder="Contoh: BLK01"
          required
        />

        <label>Nama Lembaga</label>
        <input
          value={formLembaga.nama}
          onChange={e => setFormLembaga({
            ...formLembaga,
            nama: e.target.value
          })}
          placeholder="Contoh: Balai Latihan Kerja"
          required
        />

        <button className="button" type="submit">
          {editLembagaId ? "Simpan Perubahan Lembaga" : "Tambah Lembaga"}
        </button>

        {editLembagaId && (
          <button type="button" onClick={() => {
            setFormLembaga(lembagaAwal);
            setEditLembagaId(null);
          }}>
            Batal Edit
          </button>
        )}
      </form>

      <h2>Daftar Lembaga</h2>

      <div className="grid">
        {lembaga.map(item => (
          <article className={`card ${statusPelatihan(item) === "Kedaluwarsa" ? "card-expired" : ""}`} key={item._id}>
            <h3>{item.nama}</h3>
            <p>Kode: {item.kode}</p>

            <button
              className="button"
              onClick={() => {
                setFormLembaga({ kode: item.kode, nama: item.nama });
                setEditLembagaId(item._id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Edit Lembaga
            </button>

            {user?.role === "admin" && (
              <button onClick={() => hapusLembaga(item._id)}>
                Hapus Lembaga
              </button>
            )}
          </article>
        ))}
      </div>

      <hr />

      <h2>{editId ? "Edit Pelatihan" : "Tambah Pelatihan"}</h2>

      <form className="form-card" onSubmit={simpanPelatihan}>
        <label>Kode Pelatihan</label>
        <input
          name="kodePelatihan"
          value={editId ? form.kodePelatihan : nextCode}
          readOnly
          required
        />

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
          value={form.jadwal.mulai} onChange={handleChange} required />

        <label>Tanggal Selesai</label>
        <input type="date" name="selesai"
          value={form.jadwal.selesai} onChange={handleChange} required />

        <label>Lembaga</label>
        <select name="lembagaId" value={form.lembagaId}
          onChange={handleChange} required>
          <option value="">Pilih Lembaga</option>
          {lembaga.map(item => (
            <option key={item._id} value={item._id}>
              {item.kode} — {item.nama}
            </option>
          ))}
        </select>

        <button className="button" type="submit">
          {editId ? "Simpan Perubahan" : "Tambah Pelatihan"}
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

      <h2>Daftar Pelatihan</h2>

      <div className="grid">
        {data.map(item => (
          <article className={`card ${statusPelatihan(item) === "Kedaluwarsa" ? "card-expired" : ""}`} key={item._id}>
            <span className="tag">{item.bidang}</span>
            <h2>{item.judul}</h2>
            <p>Kode: {item.kodePelatihan}</p>
            <p>Kuota: {item.kuota} peserta</p>
            <p>Lembaga: {item.lembagaId?.nama || "-"}</p>
            <p>Mulai: {tanggalIndonesia(item.jadwal?.mulai)}</p>
            <p>Selesai: {tanggalIndonesia(item.jadwal?.selesai)}</p>

            {sudahKedaluwarsa(item) && (
              <p className="error">Masa pelatihan sudah berakhir.</p>
            )}

            <button className="button" onClick={() => mulaiEditPelatihan(item)}>
              Edit Pelatihan
            </button>

            {user?.role === "admin" && (
              <button onClick={() => hapusPelatihan(item._id)}>
                Hapus Pelatihan
              </button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}

export default Dashboard;
