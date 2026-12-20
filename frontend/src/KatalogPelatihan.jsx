import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api, { getPelatihan } from "./api";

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

  return (
    <main className="container">
      <h1>Program Pelatihan Kerja</h1>
      <p className="subtitle">
        Pilih program pelatihan yang ingin kamu ikuti.
      </p>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Memuat pelatihan...</p>}

      <div className="grid">
        {data.map(item => (
          <article className="card" key={item._id}>
            <span className="tag">{item.bidang}</span>
            <h2>{item.judul}</h2>
            <p>Kode: {item.kodePelatihan}</p>
            <p>Kuota tersedia: {item.kuota} peserta</p>

            <button
              className="button"
              disabled={item.kuota <= 0}
              onClick={() => daftar(item)}
            >
              {!token ? "Login untuk Mendaftar" : "Daftar Pelatihan"}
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
