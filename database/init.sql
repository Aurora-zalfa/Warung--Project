-- ============================================
-- Warung Project - Database Schema
-- Jalankan file ini di MySQL Server (LAN)
-- ============================================

CREATE DATABASE IF NOT EXISTS warung_db;
USE warung_db;

-- Tabel menus (dikelola oleh App1 - Warung Admin)
CREATE TABLE IF NOT EXISTS menus (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_menu VARCHAR(100) NOT NULL,
    harga INT NOT NULL,
    status ENUM('Tersedia', 'Habis') NOT NULL DEFAULT 'Tersedia',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel orders (dikelola oleh App2 - Warung Order)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    menu_id INT NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    status ENUM('Diproses', 'Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Diproses',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_menu
        FOREIGN KEY (menu_id) REFERENCES menus(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Contoh data awal (opsional, boleh dihapus)
INSERT INTO menus (nama_menu, harga, status) VALUES
('Nasi Goreng', 15000, 'Tersedia'),
('Mie Ayam', 12000, 'Tersedia'),
('Es Teh Manis', 5000, 'Habis');
