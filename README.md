# ⚡ TokoCepat - Solusi E-Commerce Cepat & Modern
## ✨ Keunggulan & Fitur Utama

### 🛡️ Keamanan Akses & Autentikasi
Kami memastikan setiap pengguna dapat masuk ke dalam sistem dengan aman melalui antarmuka yang memukau:
*   **Desain Login & Daftar yang Elegan:** Mengusung tampilan *split-screen* yang bersih. Terdapat animasi tombol "*loading*" yang memberikan umpan balik langsung saat sistem memverifikasi data Anda.
    
    <div align="center">
      <img src="public/image/login.png" alt="Tampilan Halaman Login" width="45%" />
      <img src="public/image/registrasi.png" alt="Tampilan Halaman Registrasi" width="45%" />
    </div>

*   **Pendaftaran Profil Mudah & Fleksibel:** Pengguna baru dapat mengisi data diri dengan cepat (nama, email, alamat detail) dan dapat menambahkan foto profil (avatar) jika diinginkan.
*   **Pemilihan Hak Akses (Role):** Anda bisa mendaftar sebagai **User (Pelanggan)** untuk mulai berbelanja, atau sebagai **Admin** jika Anda memiliki izin untuk mengelola toko.
*   **Sistem Sesi Terenkripsi:** Proses login di- *handle* sepenuhnya menggunakan protokol enkripsi standar untuk menjaga kerahasiaan identitas Anda (Powered by Next-Auth).

### ⚙️ Panel Kendali Admin (Dashboard)
*   **Statistik Interaktif:** Pantau ketersediaan barang dan nilai stok keseluruhan lewat sajian grafik dinamis berbasis **Recharts**.
*   **Manajemen Produk Menyeluruh:** Admin memiliki kendali penuh (Tambah, Baca, Ubah, Hapus) untuk mengatur inventaris, mengatur harga, serta mengunggah foto katalog. Tampilan tabel terintegrasi dengan *modal* (*pop-up*) untuk proses *input* dan *edit* yang mulus tanpa perlu pindah halaman.
    
    <div align="center">
      <img src="public/image/crud.png" alt="Tampilan Tabel Manajemen Produk" width="45%" />
    </div>
*   **Notifikasi Stok Habis:** Sistem pintar yang akan memberi tahu Admin jika ada produk yang stoknya mulai menipis (< 10 barang).
*   **Kalkulasi Aset Real-Time:** Menghitung total nilai finansial dari seluruh barang yang ada di gudang secara instan.

### 🛍️ Pengalaman Belanja Pelanggan
*   **Eksplorasi Katalog Dinamis:** Tampilan produk berbasis kartu (*card*) yang modern, dipadukan dengan fitur pencarian kilat untuk menemukan barang incaran.
*   **Keranjang Belanja Pintar:** Pilihan barang di keranjang tidak akan hilang dan Anda bisa mencentang barang spesifik mana saja yang ingin di-*checkout* lebih dulu.
*   **Sistem Invoice Otomatis:** Setiap transaksi yang berhasil akan langsung menghasilkan bukti bayar/faktur dengan kalkulasi harga riwayat yang akurat.
*   **Rekam Jejak Transaksi:** Tersedia riwayat pembelian lengkap bagi pengguna untuk memantau pengeluaran sebelumnya.

### 🏗️ Arsitektur & Performa
*   **Pembagian Akses Ketat (RBAC):** Rute halaman diproteksi. Admin tidak bisa masuk ke area pembeli, dan pembeli tidak bisa masuk ke panel admin.
*   **Perlindungan API via Proxy:** Endpoint asli dari backend/database disembunyikan menggunakan *API Routes* Next.js, menghindarkan aplikasi dari kebocoran data dan masalah CORS.
*   **Kode Bersih & Modular:** Disusun dengan pemisahan komponen yang terstruktur (`components`, `context`, `lib`) untuk memudahkan pemeliharaan di masa depan.

---

## 🛠️ Tech Stack yang Digunakan

| Komponen | Teknologi Terpilih | Deskripsi |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15 (App Router)** | Rendering super cepat dengan Server-Side & Static Generation. |
| **UI Library** | **React 19** | Standar baru komponen UI yang lebih reaktif. |
| **Styling** | **Tailwind CSS 4.0** | Desain yang langsung responsif tanpa membuang waktu menulis CSS manual. |
| **Keamanan** | **Next-Auth.js** | Manajemen sesi (*cookies* & JWT) yang sangat aman. |
| **Visualisasi** | **Recharts** | Grafik performa toko di panel admin. |
| **Ikon** | **Lucide React** | Koleksi ikon minimalis namun elegan. |
| **State** | **Context API** | Manajemen keranjang belanja yang ringan tanpa library pihak ketiga. |

---

