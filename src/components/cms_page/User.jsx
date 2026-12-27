
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../User.css";
import NavbarCms from "./NavbarCms";

function User({ user }) {
  const navigate = useNavigate();

  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const admin = user || {
    name: "Admin CeritaKata",
    email: "admin@ceritakata.com",
    role: "Administrator",
    joinedAt: "13 Desember 2026",
    lastLogin: "Hari ini",
    status: "Active",
  };

  const handleLogout = async () => {
    try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/signout", {
        method: "POST",
        credentials: "include",
        });

        if (!response.ok) {
        throw new Error("Gagal logout. Silakan coba lagi.");
        }

        setShowConfirm(false);

        // Kembali ke halaman login admin
        navigate("/admin/login", { replace: true });

    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
    };

  return (
    <div className="wrap">
        <NavbarCms></NavbarCms>
        <div className="profile-page">
        <div className="profile-header">
            <h1>My Profile</h1>
            <p>Kelola informasi akun administrator kamu.</p>
        </div>

        <div className="profile-layout">
            <section className="profile-card">
            <div className="profile-cover"></div>

            <div className="profile-avatar">
                {admin.avatar ? (
                <img src={admin.avatar} alt="Admin" />
                ) : (
                <span>{admin.name.charAt(0).toUpperCase()}</span>
                )}
            </div>

            <h2>{admin.name}</h2>
            <p className="profile-role">{admin.role}</p>

            <span className="profile-status">
                <span className="status-dot"></span>
                {admin.status}
            </span>

            <div className="profile-divider"></div>

            <div className="profile-detail">
                <span>Email</span>
                <strong>{admin.email}</strong>
            </div>

            <div className="profile-detail">
                <span>Role</span>
                <strong>{admin.role}</strong>
            </div>

            <div className="profile-detail">
                <span>Bergabung sejak</span>
                <strong>{admin.joinedAt}</strong>
            </div>

            <div className="profile-detail">
                <span>Login terakhir</span>
                <strong>{admin.lastLogin}</strong>
            </div>
            </section>

            <div className="profile-content">
            <section className="info-card">
                <div className="section-heading">
                <div>
                    <h3>Account Information</h3>
                    <p>Informasi akun administrator CeritaKata.</p>
                </div>
                <span className="info-icon">👤</span>
                </div>

                <div className="info-grid">
                <div className="info-item">
                    <span>Full Name</span>
                    <strong>{admin.name}</strong>
                </div>

                <div className="info-item">
                    <span>Email Address</span>
                    <strong>{admin.email}</strong>
                </div>

                <div className="info-item">
                    <span>Account Role</span>
                    <strong>{admin.role}</strong>
                </div>

                <div className="info-item">
                    <span>Account Status</span>
                    <strong className="active-text">
                    {admin.status}
                    </strong>
                </div>
                </div>
            </section>

            <section className="info-card">
                <div className="section-heading">
                <div>
                    <h3>Account Activity</h3>
                    <p>Ringkasan aktivitas akun kamu.</p>
                </div>
                <span className="info-icon">📊</span>
                </div>

                <div className="activity-item">
                <span className="activity-symbol">🕒</span>
                <div>
                    <strong>Last Login</strong>
                    <p>{admin.lastLogin}</p>
                </div>
                </div>

                <div className="activity-item">
                <span className="activity-symbol">📅</span>
                <div>
                    <strong>Member Since</strong>
                    <p>{admin.joinedAt}</p>
                </div>
                </div>
            </section>

            <section className="logout-card">
                <div>
                <h3>Logout Account</h3>
                <p>Keluar dari akun administrator CeritaKata.</p>
                </div>

                <button
                className="logout-button"
                onClick={() => setShowConfirm(true)}
                disabled={loading}
                >
                ↪ Logout
                </button>
            </section>
            </div>
        </div>

        {showConfirm && (
            <div className="confirm-overlay">
            <div className="confirm-dialog">
                <div className="confirm-icon">👋</div>

                <h3>Logout dari akun?</h3>
                <p>
                Apakah kamu yakin ingin keluar dari akun
                administrator CeritaKata?
                </p>

                {error && (
                <p className="logout-error">{error}</p>
                )}

                <div className="confirm-actions">
                <button
                    className="cancel-button"
                    onClick={() => {
                    setShowConfirm(false);
                    setError("");
                    }}
                    disabled={loading}
                >
                    Batal
                </button>

                <button
                    className="confirm-logout-button"
                    onClick={handleLogout}
                    disabled={loading}
                >
                    {loading ? "Logging out..." : "Ya, Logout"}
                </button>
                </div>
            </div>
            </div>
        )}
        </div>
    </div>
  );
}

export default User;
