
const SUPABASE_URL = "https://wkugeitwvsqsaapxmtkw.supabase.co";
const SUPABASE_KEY = "sb_publishable_A1jWdP-U1n2nkeApxymjwg_-uDa4jSa";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");
  const button = document.getElementById("loginButton");

  button.disabled = true;
  button.textContent = "Memeriksa akun...";
  message.textContent = "";

  try {
    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    await tampilkanDashboard(data.user);

  } catch (error) {
    message.textContent = error.message;
    message.style.color = "#c0392b";
    button.disabled = false;
    button.textContent = "Masuk ke Aplikasi";
  }
});

async function tampilkanDashboard(user) {
  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    alert(
      "Gagal membaca profil: " +
      (error?.message || "Profil kosong")
    );

    await supabaseClient.auth.signOut();
    location.reload();
    return;
  }

  if (profile.role !== "super_admin") {
    alert("Akun ini tidak memiliki akses Super Admin.");

    await supabaseClient.auth.signOut();
    location.reload();
    return;
  }

  const nama = profile.full_name || "Super Admin";

  const style = document.createElement("style");

  style.textContent = `
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #f2f6fc;
      color: #18365c;
    }

    .app {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 250px;
      flex-shrink: 0;
      background: #123c70;
      color: white;
      padding: 25px 18px;
    }

    .main {
      flex: 1;
      min-width: 0;
      padding: 28px;
    }

    .brand {
      font-size: 25px;
      font-weight: bold;
    }

    .brand-sub {
      color: #c5d9f2;
      font-size: 11px;
      margin-top: 7px;
    }

    .topbar,
    .stat-card,
    .content-card {
      background: white;
      border-radius: 16px;
      padding: 22px;
      box-shadow: 0 5px 22px #18365c12;
      border: 1px solid #e6edf6;
    }

    .topbar {
      margin-bottom: 25px;
    }

    .topbar h2 {
      color: #17477f;
      margin-top: 0;
    }
    
    
    .nav-item {
      display: block;
      width: 100%;
      padding: 13px;
      margin: 8px 0;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: white;
      text-align: left;
      font-size: 14px;
    }

    .nav-item.active,
    .nav-item:hover {
      background: #28558a;
    }

    .logout {
      width: 100%;
      padding: 13px;
      margin-top: 25px;
      border: none;
      border-radius: 10px;
      background: #e8eef7;
      color: #17477f;
      font-weight: bold;
    }

    .mobile-menu {
      display: none;
    }

    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 22px;
    }

    .stat-card p {
      color: #71839b;
      font-size: 14px;
      margin: 0 0 12px;
    }

    .stat-card h2 {
      color: #17477f;
      font-size: 25px;
      margin: 0 0 10px;
    }

    .stat-card span {
      color: #8494a9;
      font-size: 12px;
    }

    .content-card h3 {
      color: #17477f;
      margin-top: 0;
    }

    @media (max-width: 700px) {
      .app {
        display: block;
      }

      .sidebar {
        width: 100%;
      }

      .main {
        padding: 15px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .topbar {
        padding: 18px;
      }

      .stat-card {
        padding: 18px;
      }
    }

  `;

  document.head.appendChild(style);

  document.body.innerHTML = `
    <div class="app">

      <aside class="sidebar" id="sidebar">
        <div class="brand">✦ PAJADA</div>

        <div class="brand-sub">
          SALDO SANTRI PAJADA
        </div>

        <p>MENU UTAMA</p>

        <button class="nav-item active" data-page="dashboard">
          ◈ Dashboard
        </button>

        <button class="nav-item" data-page="santri">
          ♙ Data Santri
        </button>

        <button class="nav-item" data-page="pemasukan">
          ↑ Pemasukan
        </button>

        <button class="nav-item" data-page="pengeluaran">
          ↓ Pengeluaran
        </button>

        <button class="nav-item" data-page="transaksi">
          ▤ Riwayat Transaksi
        </button>

        <button class="nav-item" data-page="laporan">
          ▥ Laporan
        </button>

        <button class="nav-item" data-page="zakat">
          ✧ Zakat
        </button>

        <button id="logoutButton" class="logout">
          Keluar Aplikasi
        </button>
      </aside>

      <main class="main">

        <button class="mobile-menu" id="mobileMenu">
          ☰ Menu
        </button>

        <header class="topbar">
          <h2>Dashboard Utama</h2>
          <p id="welcomeName">Selamat Datang, ${nama}</p>
          <p id="profileName">${user.email}</p>
        </header>

        <section class="stats-grid">

          <div class="stat-card">
            <p>Total Saldo Santri</p>
            <h2 id="totalSaldo">Rp 0</h2>
            <span>Akumulasi saldo seluruh santri</span>
          </div>

          <div class="stat-card">
            <p>Total Pemasukan</p>
            <h2 id="totalPemasukan">Rp 0</h2>
            <span>Seluruh dana masuk</span>
          </div>

          <div class="stat-card">
            <p>Total Pengeluaran</p>
            <h2 id="totalPengeluaran">Rp 0</h2>
            <span>Seluruh dana keluar</span>
          </div>

          <div class="stat-card">
            <p>Jumlah Santri</p>
            <h2 id="jumlahSantri">0</h2>
            <span>Santri terdaftar</span>
          </div>

        </section>

        <section class="content-card">
          <h3>Aktivitas Terbaru</h3>
          <div id="aktivitasTerbaru">
            Belum ada aktivitas.
          </div>
        </section>

      </main>
    </div>
  `;
  
  const logoutButton = document.getElementById("logoutButton");

  logoutButton.addEventListener("click", async function() {
    const yakin = confirm("Apakah kamu yakin ingin keluar?");

    if (!yakin) return;

    await supabaseClient.auth.signOut();
    location.reload();
  });

  const navButtons = document.querySelectorAll(".nav-item");

  navButtons.forEach(function(button) {
    button.addEventListener("click", function() {
      navButtons.forEach(function(item) {
        item.classList.remove("active");
      });

      button.classList.add("active");

      const halaman = button.dataset.page;

      const judul = {
        dashboard: "Dashboard Utama",
        santri: "Data Santri",
        pemasukan: "Pemasukan",
        pengeluaran: "Pengeluaran",
        transaksi: "Riwayat Transaksi",
        laporan: "Laporan",
        zakat: "Zakat"
      };

      document.querySelector(".topbar h2").textContent =
        judul[halaman] || "Dashboard Utama";
    });
  });

}
