# Warung Project

Proyek demo untuk mata kuliah **Virtualisasi & Keamanan Jaringan**.
Terdiri dari 2 aplikasi web sederhana (Node.js + Express + EJS) yang dijalankan
dengan Docker Compose di Ubuntu Server (segmen DMZ), terhubung ke satu
database MySQL yang berjalan di server terpisah (LAN), dan diakses dari luar
melalui Nginx Reverse Proxy yang diinstall langsung di host.

## Struktur Project

```
Warung-project/
├── app1/                     # Warung Admin - kelola menu (port 3001)
│   ├── config/db.js
│   ├── models/menuModel.js
│   ├── routes/menuRoutes.js
│   ├── views/index.ejs
│   ├── views/edit.ejs
│   ├── public/css/style.css
│   ├── server.js
│   ├── package.json
│   ├── .env.example          # Contoh env khusus App1
│   └── Dockerfile
│
├── app2/                     # Warung Order - pemesanan (port 3002)
│   ├── config/db.js
│   ├── models/orderModel.js
│   ├── routes/orderRoutes.js
│   ├── views/index.ejs
│   ├── views/orders.ejs
│   ├── public/css/style.css
│   ├── server.js
│   ├── package.json
│   ├── .env.example          # Contoh env khusus App2
│   └── Dockerfile
│
├── database/
│   └── init.sql              # Skema tabel menus & orders + data contoh
│
├── docker-compose.yml
└── README.md
```

## Arsitektur

```
[ Internet / Client ]
        │
        ▼
[ Nginx Reverse Proxy ]  <-- diinstall langsung di Ubuntu Server (DMZ)
   /admin  → localhost:3001 (app1)
   /order  → localhost:3002 (app2)
        │
        ▼
[ Docker Host - DMZ ]
   ├─ container app1 (Warung Admin)   :3001
   └─ container app2 (Warung Order)   :3002
        │
        ▼  (koneksi TCP 3306 lintas segmen)
[ MySQL Server terpisah - LAN ]
   database: warung_db
   tabel: menus, orders
```

MySQL **tidak** dijalankan sebagai container. Ia berjalan di server lain
pada segmen LAN, dan kedua aplikasi terhubung ke sana melalui environment
variable (`DB_HOST`, `DB_PORT`, dst).

## 1. Menyiapkan Database (di server MySQL - LAN)

1. Login ke MySQL server:
   ```bash
   mysql -u root -p
   ```
2. Jalankan skrip `database/init.sql` (bisa juga lewat file):
   ```bash
   mysql -u root -p < database/init.sql
   ```
3. Buat user khusus untuk aplikasi dan izinkan akses dari Docker host (DMZ).
   Ganti `IP_DOCKER_HOST` dengan IP server DMZ tempat container berjalan:
   ```sql
   CREATE USER 'warung_user'@'IP_DOCKER_HOST' IDENTIFIED BY 'password_anda';
   GRANT ALL PRIVILEGES ON warung_db.* TO 'warung_user'@'IP_DOCKER_HOST';
   FLUSH PRIVILEGES;
   ```
4. Pastikan `bind-address` di `mysqld.cnf` mengizinkan koneksi non-localhost
   (misalnya `bind-address = 0.0.0.0`) dan port 3306 dibuka di firewall
   hanya untuk IP Docker host tersebut (prinsip least privilege, sesuai
   tema keamanan jaringan).

## 2. Menjalankan Aplikasi (di Ubuntu Server - DMZ)

1. Copy project ke server, lalu masuk ke folder:
   ```bash
   cd Warung-project
   ```
2. File `app1/.env` dan `app2/.env` sudah disediakan (isinya masih contoh),
   tinggal sesuaikan dengan MySQL server Anda:
   ```bash
   nano app1/.env
   nano app2/.env
   ```
   Isi `DB_HOST` dengan IP MySQL server, dan kredensial yang sudah dibuat.
   Kedua file bisa berisi nilai yang sama (satu database yang sama),
   tapi dipisah per app agar lebih mudah dikelola/di-secure secara individual.

3. Build dan jalankan container:
   ```bash
   docker compose up -d --build
   ```
4. Cek status container:
   ```bash
   docker compose ps
   ```
5. Aplikasi akan berjalan di:
   - App1 (Warung Admin): `http://localhost:3001`
   - App2 (Warung Order): `http://localhost:3002`

## 3. Konfigurasi Nginx Reverse Proxy (di Ubuntu Server - DMZ)

Install Nginx langsung di host (bukan di container):

```bash
sudo apt update
sudo apt install nginx -y
```

Contoh konfigurasi `/etc/nginx/sites-available/warung`:

```nginx
server {
    listen 80;
    server_name warung.local;

    # Warung Admin
    location /admin/ {
        proxy_pass http://127.0.0.1:3001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Warung Order
    location /order/ {
        proxy_pass http://127.0.0.1:3002/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Aktifkan konfigurasi:

```bash
sudo ln -s /etc/nginx/sites-available/warung /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

> Catatan: karena app1/app2 tidak menggunakan base path, akses langsung
> lewat `/admin/` dan `/order/` sudah cukup untuk keperluan demo. Jika ingin
> path lebih rapi tanpa trailing slash issue, cukup pastikan proxy_pass
> diakhiri `/` seperti contoh di atas.

## 4. Alur Demo yang Bisa Ditunjukkan

1. Tambah menu baru lewat **Warung Admin** (`/admin/`).
2. Ubah status menu jadi "Tersedia".
3. Buka **Warung Order** (`/order/`) → menu otomatis muncul di daftar
   (membuktikan komunikasi antar aplikasi lewat database yang sama).
4. Buat pesanan → cek di halaman "Daftar Pesanan".
5. Ubah status pesanan jadi "Selesai" atau "Dibatalkan".
6. Tunjukkan `docker compose ps` dan `docker network inspect` untuk
   mendemonstrasikan isolasi container di segmen DMZ.
7. Tunjukkan bahwa MySQL berada di server terpisah (segmentasi jaringan) dan
   hanya menerima koneksi dari IP Docker host tertentu (least privilege).

## Environment Variable

Setiap app punya file env sendiri (`app1/.env` dan `app2/.env`), dibaca oleh
`docker-compose.yml` lewat `env_file`. Isinya sama-sama menunjuk ke database
yang sama, tapi dipisah agar kredensial masing-masing app bisa dikelola
sendiri-sendiri (misalnya kalau nanti mau dibedakan user MySQL per app).

| Variabel      | Keterangan                              | Lokasi file       |
|---------------|-------------------------------------------|-------------------|
| `PORT`        | Port internal aplikasi (3001 / 3002)       | app1/.env, app2/.env |
| `DB_HOST`     | IP/hostname MySQL server (LAN)             | app1/.env, app2/.env |
| `DB_PORT`     | Port MySQL (default 3306)                  | app1/.env, app2/.env |
| `DB_NAME`     | Nama database (`warung_db`)                | app1/.env, app2/.env |
| `DB_USER`     | Username MySQL                             | app1/.env, app2/.env |
| `DB_PASSWORD` | Password MySQL                             | app1/.env, app2/.env |

## Perintah Berguna

```bash
# Menjalankan
docker compose up -d --build

# Melihat log
docker compose logs -f app1
docker compose logs -f app2

# Menghentikan
docker compose down
```
