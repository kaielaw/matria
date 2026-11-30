# matria — matrix algorithm

**Teknologi:** HTML · CSS · JavaScript (Vanilla)

---

## Deskripsi Program

Aplikasi ini merupakan kalkulator matriks yang dibangun menggunakan HTML, CSS, dan JavaScript murni tanpa framework maupun library matematika eksternal. Seluruh logika komputasi ditulis dari nol, mulai dari operasi baris elementer hingga algoritma eliminasi Gauss-Jordan, sehingga mencerminkan pemahaman konseptual yang sesungguhnya.

Aplikasi dapat dijalankan langsung di browser tanpa instalasi apapun, cukup dengan membuka file `index.html`.

---

## Fitur & Konsep Aljabar Linier yang Diterapkan

### 1. Perhitungan Determinan

Program menghitung nilai determinan matriks menggunakan metode eliminasi Gauss (reduksi ke bentuk eselon baris). Setiap operasi baris elementer yang dilakukan, seperti pertukaran baris, penskalaan, dan eliminasi, ditampilkan langkah demi langkah beserta efeknya terhadap nilai determinan.

**Konsep yang digunakan:** Operasi Baris Elementer (OBE), matriks segitiga atas, sifat-sifat determinan.

### 2. Invers Matriks

Program menghitung invers matriks menggunakan metode OBE pada matriks yang diperluas (augmented matrix) [A | I]. Proses transformasi dari [A | I] menjadi [I | A⁻¹] ditampilkan selangkah demi selangkah, sehingga pengguna dapat melihat secara langsung bagaimana setiap OBE mengubah kedua sisi matriks secara bersamaan.

**Konsep yang digunakan:** Invers matriks, OBE, matriks augmented, identitas matriks.

### 3. Sistem Persamaan Linier (SPL)

Program menyelesaikan sistem persamaan linier Ax = b menggunakan metode Eliminasi Gauss-Jordan. Matriks augmented [A | b] direduksi hingga mencapai bentuk eselon baris tereduksi (RREF), dengan setiap langkah OBE ditampilkan secara eksplisit. Program juga mendeteksi apakah sistem memiliki solusi unik, tak hingga solusi, atau tidak memiliki solusi.

**Konsep yang digunakan:** Sistem persamaan linier, matriks augmented, eliminasi Gauss-Jordan, RREF, konsistensi sistem.

---

## Arsitektur Program

```
project/
├── index.html   → struktur antarmuka pengguna
├── style.css    → tampilan dan tata letak
└── matrix.js    → seluruh logika komputasi matriks
```

Semua algoritma aljabar linier diimplementasikan di dalam `matrix.js`, mencakup:

- **Fungsi OBE:** pertukaran baris, perkalian baris dengan skalar, penjumlahan baris
- **Algoritma eliminasi Gauss dan Gauss-Jordan**
- **Pencatatan setiap langkah** untuk ditampilkan ke pengguna

---

## Implementasi Teknis

### Aritmetika Eksak dengan BigInt

Untuk menghindari kesalahan pembulatan floating-point yang umum terjadi pada perhitungan matriks, program menggunakan kelas `Fraction` berbasis `BigInt` bawaan JavaScript. Seluruh operasi (penjumlahan, pengurangan, perkalian, pembagian) dilakukan secara eksak dalam bentuk pecahan, sehingga hasil yang ditampilkan selalu tepat.

### Notasi OBE

Setiap langkah eliminasi ditampilkan menggunakan notasi operasi baris standar:

| Jenis OBE | Notasi |
|-----------|--------|
| Pertukaran baris | Rᵢ ↔ Rⱼ |
| Perkalian baris dengan skalar | (k)Rᵢ → Rᵢ |
| Penjumlahan baris | (k)Rⱼ + Rᵢ → Rᵢ |

### Input

Aplikasi hanya menerima **bilangan bulat** sebagai elemen matriks (contoh: `2`, `-5`, `0`). Hal ini dilakukan agar hasil setiap langkah OBE tetap dapat ditampilkan secara eksak tanpa pembulatan.

---

## Cara Menjalankan

1. Unduh atau clone repositori ini
2. Buka file `index.html` di browser
3. Pilih operasi (Determinan, Invers, atau SPL) dari sidebar
4. Masukkan ukuran matriks dan elemen-elemennya
5. Tekan **Calculate** untuk melihat hasil dan langkah-langkah penyelesaian

Tidak diperlukan koneksi internet, server, maupun instalasi apapun.

---

## Repositori

[github.com/kaielaw/KalkulatorMatriks](https://github.com/kaielaw/KalkulatorMatriks)