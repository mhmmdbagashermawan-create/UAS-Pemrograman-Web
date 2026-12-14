
/* =========================================
   1. SISTEM PENYIMPANAN COMPUSTOCK
========================================= */

// Membuat tempat penyimpanan data produk dan transaksi
const STORAGE_KEYS = {
    products: "compustock_products",
    sales: "compustock_sales"
};

// Data produk awal agar katalog tidak kosong saat pertama kali dibuka
const DEFAULT_PRODUCTS = [
    {
        id: "PRD-001",
        kode: "KB001",
        nama: "Keyboard Mechanical",
        kategori: "Keyboard",
        harga: 350000,
        stok: 15,
        gambar: "assets/products/keyboard.jpg"
    },
    {
        id: "PRD-002",
        kode: "MS001",
        nama: "Mouse Wireless",
        kategori: "Mouse",
        harga: 150000,
        stok: 20,
        gambar: "assets/products/mouse.jpg"
    },
    {
        id: "PRD-003",
        kode: "MN001",
        nama: "Monitor LED 24 Inch",
        kategori: "Monitor",
        harga: 1850000,
        stok: 8,
        gambar: "assets/products/monitor.jpg"
    },
    {
        id: "PRD-004",
        kode: "RAM001",
        nama: "RAM DDR4 8GB",
        kategori: "Komponen PC",
        harga: 450000,
        stok: 12,
        gambar: "assets/products/RAM.jpg"
    },
    {
        id: "PRD-005",
        kode: "SSD001",
        nama: "SSD NVMe 512GB",
        kategori: "Penyimpanan",
        harga: 750000,
        stok: 10,
        gambar: "assets/products/SSD.jpg"
    }
];


/* =========================================
   2. MEMBACA DATA DARI LOCALSTORAGE
========================================= */

function readData(key) {

    try {

        // Mengambil data dari LocalStorage
        const data = localStorage.getItem(key);

        // Jika belum ada data, kembalikan array kosong
        if (data === null) {
            return [];
        }

        // Mengubah format JSON menjadi JavaScript
        const parsedData = JSON.parse(data);

        // Memastikan data berbentuk array
        return Array.isArray(parsedData) ? parsedData : [];

    } catch (error) {

        console.error("Gagal membaca data:", error);
        return [];

    }

}


/* =========================================
   3. MENYIMPAN DATA KE LOCALSTORAGE
========================================= */

function saveData(key, data) {

    try {

        // Mengubah data JavaScript menjadi JSON
        const jsonData = JSON.stringify(data);

        // Menyimpan data ke LocalStorage
        localStorage.setItem(key, jsonData);

        return true;

    } catch (error) {

        console.error("Gagal menyimpan data:", error);
        return false;

    }

}


/* =========================================
   4. FUNGSI DATA PRODUK
========================================= */

function getProducts() {
    let data = null;

    try {
        data = localStorage.getItem(STORAGE_KEYS.products);
    } catch (error) {
        return DEFAULT_PRODUCTS.map(function (produk) {
            return { ...produk };
        });
    }

    // Isi data awal hanya saat penyimpanan produk belum pernah dibuat
    if (data === null) {
        saveData(STORAGE_KEYS.products, DEFAULT_PRODUCTS);
        return DEFAULT_PRODUCTS.map(function (produk) {
            return { ...produk };
        });
    }

    return readData(STORAGE_KEYS.products);
}

function saveProducts(products) {
    return saveData(STORAGE_KEYS.products, products);
}


/* =========================================
   5. FUNGSI DATA PENJUALAN
========================================= */

function getSales() {
    return readData(STORAGE_KEYS.sales);
}

function saveSales(sales) {
    return saveData(STORAGE_KEYS.sales, sales);
}


/* =========================================
   6. FORMAT MATA UANG RUPIAH
========================================= */

function formatRupiah(angka) {

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(angka) || 0);

}


/* =========================================
   7. MENGAMANKAN TEKS HTML
========================================= */

function escapeHTML(teks) {

    const karakter = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(teks ?? "").replace(
        /[&<>"']/g,
        karakterTeks => karakter[karakterTeks]
    );

}


/* =========================================
   8. MENGGABUNGKAN FUNGSI PENYIMPANAN
========================================= */

window.CompuStock = {

    getProducts,
    saveProducts,

    getSales,
    saveSales,

    formatRupiah,
    escapeHTML

};

