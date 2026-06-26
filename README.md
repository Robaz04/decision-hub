# Nama Anggota :
### Robby Azwan Saputra (140810230008)
### Nikita PUtri Prabowo (140810230010)


# DecisionHub – Multi-Attribute Decision Making (MADM) System

Aplikasi ini dikembangkan sebagai proyek mini untuk mata kuliah **Decision Support System (DSS)** Universitas Padjadjaran.  
DecisionHub memungkinkan pengguna melakukan perhitungan dan analisis menggunakan berbagai metode pengambilan keputusan multi-kriteria secara interaktif.

## Cara Menjalankan Aplikasi

1. Pastikan seluruh file aplikasi berada dalam **satu folder bernama `Mini Project`**.
2. Klik dua kali file `index.html`.
3. Browser (Chrome, Edge, atau Firefox) akan terbuka secara otomatis dan menampilkan **halaman utama DecisionHub**.
4. Klik menu **“Tentang Kami”** untuk memahami fungsi aplikasi.
5. Klik pada **“Metode SPK”** di navbar (atau scroll ke bagian paling bawah) untuk membaca penjelasan singkat setiap metode.
6. Setelah memahami, klik menu **“Hitung”** di navbar atau tombol **“Hitung”** di halaman utama untuk memulai perhitungan.
7. Akan keluar 4 metode yang dapat dipilih, user memilih metode sesuai yang dibutuhkan.

---

## Metode yang Tersedia

Aplikasi ini menyediakan 4 metode **MADM (Multi-Attribute Decision Making):**

| Metode | Deskripsi |
|---------|------------|
| **SAW (Simple Additive Weighting)** | Menggunakan penjumlahan terbobot untuk menentukan alternatif terbaik. |
| **WP (Weighted Product)** | Menggunakan perkalian antar kriteria berbobot. |
| **TOPSIS (Technique for Order Preference by Similarity to Ideal Solution)** | Memilih alternatif yang paling dekat dengan solusi ideal positif dan paling jauh dari negatif. |
| **AHP (Analytic Hierarchy Process)** | Menentukan bobot prioritas kriteria melalui perbandingan berpasangan. |

---

## Panduan Perhitungan Tiap Metode

### 1. SAW (Simple Additive Weighting)

**Langkah-langkah:**
1. Klik metode **SAW**.  
2. Masukkan:
   - Jumlah kriteria dan alternatif  
   - Nama kriteria, nama alternatif  
   - Bobot tiap kriteria  
   - Jenis kriteria (Benefit atau Cost)  
   - Nilai alternatif untuk setiap kriteria  
3. Klik **“Hitung”**.  
4. Hasil akan menampilkan:
   - Tabel normalisasi  
   - Perhitungan skor
   - Hasil ranking (nilai tertinggi = alternatif terbaik)

---

### 2. WP (Weighted Product)

**Langkah-langkah:**
1. Klik metode **WP**.  
2. Masukkan:
   - Jumlah kriteria dan alternatif  
   - Nama kriteria, nama alternatif  
   - Tingkat Preferensi atau Bobot langsung tiap kriteria
   - Jenis kriteria (Benefit atau Cost)  
   - Nilai alternatif untuk setiap kriteria  
3. Klik **“Hitung”**.  
4. Hasil akan menampilkan:
   - Bobot ternormalisasi  
   - Perhitungan vektor S  
   - Ranking akhir (nilai tertinggi = pilihan terbaik)

---

### 3. AHP (Analytic Hierarchy Process)

**Langkah-langkah:**
1. Klik metode **AHP**.  
2. Masukkan:
   - Jumlah kriteria dan alternatif  
   - Nama kriteria dan nama alternatif  
   - Nilai perbandingan berpasangan antar kriteria  
3. Aplikasi akan menampilkan:
   - Matriks perbandingan berpasangan  
   - Matriks ternormalisasi  
   - Bobot prioritas kriteria  
   - Uji konsistensi  
   - Ranking kriteria  
4. Lanjutkan dengan mengisi **perbandingan antar alternatif untuk setiap kriteria**.  
5. Hasil akhir menampilkan **peringkat alternatif berdasarkan bobot gabungan.**

---

### 4. TOPSIS

**Langkah-langkah:**
1. Klik metode **TOPSIS**.  
2. Masukkan:
   - Jumlah kriteria dan alternatif  
   - Nama kriteria, nama alternatif  
   - Bobot tiap kriteria dan jenis (Benefit/Cost)  
   - Nilai alternatif terhadap kriteria  
3. Klik **“Hitung”**.  
4. Hasil akan menampilkan:
   - Matriks normalisasi  
   - Matriks ternormalisasi & terbobot  
   - Solusi ideal positif dan negatif  
   - Jarak solusi ideal ke nilai preferensi  
   - Ranking akhir (nilai tertinggi = pilihan terbaik)

---

## Teknologi yang Digunakan

- **HTML5**, **CSS3**, **JavaScript** (Frontend)
- Desain **Card Interaktif** untuk tiap metode
- Visualisasi tabel hasil perhitungan

---

## Lisensi

Proyek ini dibuat untuk keperluan akademik mata kuliah **Decision Support System (DSS)** dan tidak untuk tujuan komersial.

---

## Catatan

- Jalankan `index.html` langsung melalui browser.  
- Tidak memerlukan koneksi internet atau server lokal.  
- Pastikan semua file pendukung (CSS/JS) berada dalam folder yang sama.
