
/* =========================================
   1. MENJALANKAN PROGRAM SETELAH HTML SIAP
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Mengambil fungsi dari storage.js
    const {
        getProducts,
        getSales,
        formatRupiah,
        escapeHTML
    } = window.CompuStock;


    // Menghubungkan JavaScript dengan elemen HTML
    const totalProdukEl = document.getElementById("totalProduk");
    const totalStokEl = document.getElementById("totalStok");
    const totalPenjualanEl = document.getElementById("totalPenjualan");
    const stokMenipisEl = document.getElementById("stokMenipis");

    const tabelStok = document.getElementById("tabelStok");
    const tabelPenjualan = document.getElementById("tabelPenjualan");


    /* =========================================
       2. MENGHITUNG DATA DASHBOARD
    ========================================= */

    function tampilkanRingkasan() {

        // Mengambil data produk dan penjualan
        const daftarProduk = getProducts();
        const daftarPenjualan = getSales();

        // Menghitung jumlah seluruh produk
        const jumlahProduk = daftarProduk.length;

        // Menghitung total stok seluruh produk
        const jumlahStok = daftarProduk.reduce(function (total, produk) {

            return total + Math.max(0, Number(produk.stok) || 0);

        }, 0);

        // Menghitung total pendapatan
        const totalPendapatan = daftarPenjualan.reduce(function (total, transaksi) {

            return total + Math.max(0, Number(transaksi.total) || 0);

        }, 0);

        // Menghitung produk dengan stok menipis
        const jumlahStokMenipis = daftarProduk.filter(function (produk) {

            const stok = Number(produk.stok);

            return stok > 0 && stok <= 5;

        }).length;

        // Menampilkan hasil perhitungan ke Dashboard
        totalProdukEl.textContent = jumlahProduk;
        totalStokEl.textContent = jumlahStok;
        totalPenjualanEl.textContent = formatRupiah(totalPendapatan);
        stokMenipisEl.textContent = jumlahStokMenipis;

    }


    /* =========================================
       3. MENAMPILKAN INFORMASI KETERSEDIAAN STOK
    ========================================= */

    function tampilkanStok() {

        const daftarProduk = getProducts();

        // Memeriksa apakah data produk tersedia
        if (daftarProduk.length === 0) {

            tabelStok.innerHTML = `
                <tr>
                    <td colspan="4">
                        Belum ada data produk.
                    </td>
                </tr>
            `;

            return;

        }

        let barisTabel = "";

        // Mengulang setiap produk
        daftarProduk.forEach(function (produk) {

            const stok = Number(produk.stok) || 0;

            // Menentukan status ketersediaan barang
            let status;
            let kelasStatus;

            if (stok === 0) {

                status = "Habis";
                kelasStatus = "status-habis";

            } else if (stok <= 5) {

                status = "Menipis";
                kelasStatus = "status-menipis";

            } else {

                status = "Tersedia";
                kelasStatus = "status-tersedia";

            }

            // Membuat baris informasi produk
            barisTabel += `
                <tr>
                    <td>${escapeHTML(produk.nama)}</td>
                    <td>${escapeHTML(produk.kategori)}</td>
                    <td>${stok}</td>
                    <td>
                        <span class="status-badge ${kelasStatus}">
                            ${status}
                        </span>
                    </td>
                </tr>
            `;

        });

        // Menampilkan informasi stok ke HTML
        tabelStok.innerHTML = barisTabel;

    }


    /* =========================================
       4. MENAMPILKAN LIMA TRANSAKSI TERBARU
    ========================================= */

    function tampilkanPenjualan() {

        const daftarPenjualan = getSales();

        // Menampilkan pesan jika belum ada transaksi
        if (daftarPenjualan.length === 0) {

            tabelPenjualan.innerHTML = `
                <tr>
                    <td colspan="3">
                        Belum ada transaksi penjualan.
                    </td>
                </tr>
            `;

            return;

        }

        // Mengurutkan transaksi berdasarkan tanggal terbaru
        const penjualanTerbaru = [...daftarPenjualan]
            .sort(function (a, b) {

                return new Date(b.tanggal) - new Date(a.tanggal);

            })
            .slice(0, 5);

        let barisTabel = "";

        // Mengulang data transaksi
        penjualanTerbaru.forEach(function (transaksi) {

            const tanggal = new Date(transaksi.tanggal);

            const tanggalTampil = Number.isNaN(tanggal.getTime())
                ? "-"
                : tanggal.toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                });

            barisTabel += `
                <tr>
                    <td>${escapeHTML(transaksi.id || "-")}</td>
                    <td>${tanggalTampil}</td>
                    <td>${formatRupiah(transaksi.total)}</td>
                </tr>
            `;

        });

        // Memasukkan data ke tabel penjualan
        tabelPenjualan.innerHTML = barisTabel;

    }


    /* =========================================
       5. MEMPERBARUI SELURUH DASHBOARD
    ========================================= */

    function perbaruiDashboard() {

        tampilkanRingkasan();
        tampilkanStok();
        tampilkanPenjualan();

    }

    // Menjalankan Dashboard saat halaman dibuka
    perbaruiDashboard();

});
