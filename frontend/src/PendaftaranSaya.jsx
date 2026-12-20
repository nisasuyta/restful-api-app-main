import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import api from "./api";

function PendaftaranSaya() {
  const token = localStorage.getItem("token");
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    api.get("/Pendaftaran/saya")
      .then(response => setData(response.data))
      .catch(err => {
        setError(err.response?.data?.message || "Gagal memuat pendaftaran.");
      });
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  return (
    <main className="container">
      <h1>Pendaftaran Saya</h1>
      <p className="subtitle">Daftar program pelatihan yang sudah kamu ikuti.</p>

      {error && <p className="error">{error}</p>}

      {data.length === 0 && !error && (
        <p>Belum ada pelatihan yang kamu daftarkan.</p>
      )}

      <div className="grid">
        {data.map(item => (
          <article className="card" key={item._id}>
            <h2>{item.pelatihanId?.judul || "Pelatihan tidak tersedia"}</h2>
            <p>Kode: {item.pelatihanId?.kodePelatihan || "-"}</p>
            <p>Bidang: {item.pelatihanId?.bidang || "-"}</p>
            <p>
              Tanggal daftar:{" "}
              {new Date(item.tanggalDaftar).toLocaleDateString("id-ID")}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}

export default PendaftaranSaya;
