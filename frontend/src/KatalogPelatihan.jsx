import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api, { getPelatihan } from "./api";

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

function KatalogPelatihan() {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  async function loadData() {
    try {
      const hasil = await getPelatihan();
      setData(hasil);
    } catch {
      setError("Gagal mengambil data pelatihan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function daftar(item) {
    if (!token) {
      navigate("/login");
      return;
    }

    if (item.kuota <= 0) {
      setError("Maaf, kuota pelatihan sudah habis.");
      return;
    }

    if (sudahKedaluwarsa(item)) {
      setError("Masa pendaftaran pelatihan sudah berakhir.");
      return;
    }

    if (!window.confirm(`Daftar pelatihan ${item.judul}?`)) return;

    setMessage("");
    setError("");

    try {
      const response = await api.post("/Pendaftaran", {
        pelatihanId: item._id
      });

      setMessage(response.data.message);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Pendaftaran gagal."
      );
    }
  }

  const pelatihanAktif = data.filter(
    item => !sudahKedaluwarsa(item)
  );

  return (
    <main className="container">
      <h1>Program Pelatihan Kerja</h1>
      <p className="subtitle">
        Pilih program pelatihan yang ingin kamu ikuti.
      </p>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Memuat pelatihan...</p>}

      {!loading && pelatihanAktif.length === 0 && (
        <p>Belum ada pelatihan yang tersedia saat ini.</p>
      )}

      <div className="grid">
        {pelatihanAktif.map(item => (
          <article className="card" key={item._id}>
            <span className="tag">{item.bidang}</span>
            <h2>{item.judul}</h2>

            <p>Kode: {item.kodePelatihan}</p>
            <div className="status-row">
              <span>Status Pelatihan</span>
              <span className={`status-badge ${
                statusPelatihan(item) === "Akan Datang"
                  ? "status-upcoming"
                  : "status-running"
              }`}>
                {statusPelatihan(item)}
              </span>
            </div>

            <p>
              <strong>Tanggal Mulai:</strong>{" "}
              {tanggalIndonesia(item.jadwal?.mulai)}
            </p>

            <p>
              <strong>Tanggal Selesai:</strong>{" "}
              {tanggalIndonesia(item.jadwal?.selesai)}
            </p>

            <p>Kuota tersedia: {item.kuota} peserta</p>

            <button
              className="button"
              disabled={item.kuota <= 0}
              onClick={() => daftar(item)}
            >
              {!token
                ? "Login untuk Mendaftar"
                : item.kuota <= 0
                  ? "Kuota Habis"
                  : "Daftar Pelatihan"}
            </button>
          </article>
        ))}
      </div>

      {token && (
        <button
          className="button"
          onClick={() => navigate("/pendaftaran-saya")}
        >
          Lihat Pendaftaran Saya
        </button>
      )}
    </main>
  );
}

export default KatalogPelatihan;
