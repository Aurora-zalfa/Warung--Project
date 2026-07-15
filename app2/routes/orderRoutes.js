const express = require('express');
const router = express.Router();
const orderModel = require('../models/orderModel');

// Halaman utama: menu yang tersedia + form pesan
router.get('/', async (req, res) => {
    try {
        const menus = await orderModel.getAvailableMenus();
        res.render('index', { menus, error: null });
    } catch (err) {
        console.error(err);
        res.render('index', { menus: [], error: 'Gagal mengambil data menu.' });
    }
});

// Buat pesanan baru
router.post('/orders', async (req, res) => {
    try {
        const { menu_id, qty } = req.body;
        await orderModel.createOrder(menu_id, qty);
        res.redirect('/orders');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal membuat pesanan.');
    }
});

// Halaman daftar pesanan
router.get('/orders', async (req, res) => {
    try {
        const orders = await orderModel.getAllOrders();
        res.render('orders', { orders, error: null });
    } catch (err) {
        console.error(err);
        res.render('orders', { orders: [], error: 'Gagal mengambil data pesanan.' });
    }
});

// Ubah status pesanan menjadi "Selesai"
router.post('/orders/:id/complete', async (req, res) => {
    try {
        await orderModel.updateOrderStatus(req.params.id, 'Selesai');
        res.redirect('/orders');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal mengubah status pesanan.');
    }
});

// Batalkan pesanan
router.post('/orders/:id/cancel', async (req, res) => {
    try {
        await orderModel.updateOrderStatus(req.params.id, 'Dibatalkan');
        res.redirect('/orders');
    } catch (err) {
        console.error(err);
        res.status(500).send('Gagal membatalkan pesanan.');
    }
});

module.exports = router;
