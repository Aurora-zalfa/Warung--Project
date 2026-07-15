const express = require('express');
const router = express.Router();
const menuModel = require('../models/menuModel');

// Halaman utama: form tambah + daftar menu
router.get('/', async (req, res) => {
    try {
        const menus = await menuModel.getAllMenus();
        res.render('index', { menus, error: null });
    } catch (err) {
        console.error(err);
        res.render('index', { menus: [], error: 'Gagal mengambil data menu.' });
    }
});

// Tambah menu baru
router.post('/menus', async (req, res) => {
    try {
        const { nama_menu, harga, status } = req.body;
        await menuModel.createMenu(nama_menu, harga, status);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal menambah menu.');
    }
});

// Halaman edit menu
router.get('/menus/:id/edit', async (req, res) => {
    try {
        const menu = await menuModel.getMenuById(req.params.id);
        if (!menu) return res.redirect('/');
        res.render('edit', { menu, error: null });
    } catch (err) {
        console.error(err);
        res.redirect('/');
    }
});

// Proses update menu
router.post('/menus/:id/edit', async (req, res) => {
    try {
        const { nama_menu, harga, status } = req.body;
        await menuModel.updateMenu(req.params.id, nama_menu, harga, status);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal update menu.');
    }
});

// Hapus menu
router.post('/menus/:id/delete', async (req, res) => {
    try {
        await menuModel.deleteMenu(req.params.id);
        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal menghapus menu.');
    }
});

module.exports = router;
