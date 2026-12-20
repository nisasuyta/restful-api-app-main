import { useState } from "react";
import { useNavigate, Link } from "react-router";
import api from "./api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login gagal. Periksa koneksi server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container narrow">
      <h1>Login Pengguna</h1>
      <p className="subtitle">
        Masuk untuk mengakses pengelolaan data pelatihan.
      </p>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {error && <p className="error">{error}</p>}

        <button className="button" type="submit" disabled={loading}>
          {loading ? "Memproses..." : "Login"}
        </button>

        <p>Belum punya akun? <Link to="/pendaftaran">Daftar di sini</Link></p>
      </form>
    </main>
  );
}

export default Login;
