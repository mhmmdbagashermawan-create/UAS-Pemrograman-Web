
/* =========================================
   1. SISTEM PENYIMPANAN COMPUSTOCK
========================================= */

// Membuat tempat penyimpanan data produk dan transaksi
const STORAGE_KEYS = {
    products: "compustock_products",
    sales: "compustock_sales"
};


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

