const db = require('../config/db');

// Ambil semua menu
async function getAllMenus() {
    const [rows] = await db.query('SELECT * FROM menus ORDER BY id DESC');
    return rows;
}

// Ambil satu menu berdasarkan id
async function getMenuById(id) {
    const [rows] = await db.query('SELECT * FROM menus WHERE id = ?', [id]);
    return rows[0];
}

// Tambah menu baru
async function createMenu(nama_menu, harga, status) {
    await db.query(
        'INSERT INTO menus (nama_menu, harga, status) VALUES (?, ?, ?)',
        [nama_menu, harga, status]
    );
}

// Update menu
async function updateMenu(id, nama_menu, harga, status) {
    await db.query(
        'UPDATE menus SET nama_menu = ?, harga = ?, status = ? WHERE id = ?',
        [nama_menu, harga, status, id]
    );
}

// Hapus menu
async function deleteMenu(id) {
    await db.query('DELETE FROM menus WHERE id = ?', [id]);
}

module.exports = {
    getAllMenus,
    getMenuById,
    createMenu,
    updateMenu,
    deleteMenu
};
