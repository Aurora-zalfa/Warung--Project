const db = require('../config/db');

// Ambil semua menu yang statusnya "Tersedia" (untuk halaman pemesanan)
async function getAvailableMenus() {
    const [rows] = await db.query(
        "SELECT * FROM menus WHERE status = 'Tersedia' ORDER BY nama_menu ASC"
    );
    return rows;
}

// Ambil semua order beserta info menu (join)
async function getAllOrders() {
    const [rows] = await db.query(`
        SELECT orders.id, orders.qty, orders.status, orders.created_at,
               menus.nama_menu, menus.harga
        FROM orders
        JOIN menus ON orders.menu_id = menus.id
        ORDER BY orders.id DESC
    `);
    return rows;
}

// Ambil satu order berdasarkan id
async function getOrderById(id) {
    const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    return rows[0];
}

// Buat pesanan baru
async function createOrder(menu_id, qty) {
    await db.query(
        "INSERT INTO orders (menu_id, qty, status) VALUES (?, ?, 'Diproses')",
        [menu_id, qty]
    );
}

// Ubah status pesanan (Diproses / Selesai / Dibatalkan)
async function updateOrderStatus(id, status) {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
}

module.exports = {
    getAvailableMenus,
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrderStatus
};
