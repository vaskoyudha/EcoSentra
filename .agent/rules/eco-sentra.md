---
trigger: always_on
---

RULES / CONSTRAINTS:
1) Fokus pada MVP yang runnable. Jangan membuat fitur besar yang tidak diminta.
2) Semua data & analitik harus bisa berjalan dengan mock/seed data (tanpa dependensi layanan eksternal).
3) Jangan hardcode secret. Semua API key lewat environment variable.
4) Hindari klaim “real-time” jika hanya mock. Pakai istilah “near-real-time” atau “batch update” untuk MVP.
5) Privasi: laporan warga tidak boleh menampilkan data personal sensitif (nama lengkap, nomor telp) sebagai default.
6) Moderasi: laporan warga harus masuk status “pending” sebelum tampil publik.
7) Explainability: setiap rekomendasi AI harus menyertakan alasan singkat + sumber indikator (mis. tren PM2.5 naik).
8) Gunakan bahasa UI Indonesia (default), tapi struktur kode tetap English.
9) Buat komponen UI konsisten, minimalis, dan mudah dinavigasi.
10) Setiap keputusan arsitektur harus ditulis singkat di README (kenapa memilih stack itu).
11) Jangan menghapus fitur wajib. Jika ada keterbatasan, buat fallback.
12) Output akhir harus menyertakan: PRD, diagram arsitektur teks, schema DB, daftar endpoint, dan langkah run.
