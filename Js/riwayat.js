
/* =========================================
   1. MENJALANKAN PROGRAM SETELAH HTML SIAP
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Mengambil fungsi dari storage.js
    const {
        getSales,
        formatRupiah,
        escapeHTML
    } = window.CompuStock;


    // Menghubungkan JavaScript dengan elemen HTML
    const jumlahTransaksiEl =
        document.getElementById("jumlahTransaksi");

    const pendapatanPenjualanEl =
        document.getElementById("pendapatanPenjualan");

    const tabelRiwayat =
        document.getElementById("tabelRiwayat");

    const cariTransaksi =
        document.getElementById("cariTransaksi");

    const filterTanggal =
        document.getElementById("filterTanggal");


    /* =========================================
       2. FORMAT TANGGAL TRANSAKSI
    ========================================= */

    function formatTanggal(tanggal) {

        const waktu = new Date(tanggal);

        if (Number.isNaN(waktu.getTime())) {
            return "-";
        }

        return waktu.toLocaleDateString("id-ID", {

            day: "2-digit",
            month: "long",
            year: "numeric"

        });

    }


    /* =========================================
       3. MENGUBAH TANGGAL MENJADI FORMAT LOKAL
    ========================================= */

    function tanggalLokal(tanggal) {

        const waktu = new Date(tanggal);

        if (Number.isNaN(waktu.getTime())) {
            return "";
        }

        const tahun = waktu.getFullYear();

        const bulan = String(
            waktu.getMonth() + 1
        ).padStart(2, "0");

        const hari = String(
            waktu.getDate()
        ).padStart(2, "0");

        return `${tahun}-${bulan}-${hari}`;

    }


    /* =========================================
       4. MENAMPILKAN RINGKASAN PENJUALAN
    ========================================= */

    function tampilkanRingkasan() {

        // Mengambil seluruh transaksi
        const daftarPenjualan = getSales();

        // Menghitung jumlah transaksi
        const totalTransaksi = daftarPenjualan.length;

        // Menghitung seluruh pendapatan
        const totalPendapatan = daftarPenjualan.reduce(
            function (total, transaksi) {

                return total +
                    Math.max(0, Number(transaksi.total) || 0);

            },
            0
        );

        // Menampilkan hasil ke halaman HTML
        jumlahTransaksiEl.textContent = totalTransaksi;

        pendapatanPenjualanEl.textContent =
            formatRupiah(totalPendapatan);

    }


    /* =========================================
       5. MENAMPILKAN DAFTAR TRANSAKSI
    ========================================= */

    function tampilkanRiwayat() {

        // Mengambil seluruh transaksi
        const daftarPenjualan = getSales();

        // Mengambil kata kunci pencarian
        const kataKunci = cariTransaksi.value
            .trim()
            .toLowerCase();

        // Mengambil tanggal yang dipilih
        const tanggalDipilih = filterTanggal.value;


        // Melakukan pencarian dan filter
        const hasilFilter = daftarPenjualan.filter(
            function (transaksi) {

                const cocokID = String(transaksi.id || "")
                    .toLowerCase()
                    .includes(kataKunci);

                const cocokTanggal =
                    tanggalDipilih === "" ||
                    tanggalLokal(transaksi.tanggal) === tanggalDipilih;

                return cocokID && cocokTanggal;

            }
        );


        // Mengurutkan transaksi dari yang terbaru
        hasilFilter.sort(function (a, b) {

            return new Date(b.tanggal) - new Date(a.tanggal);

        });


        // Memeriksa apakah transaksi tersedia
        if (hasilFilter.length === 0) {

            const pesan = daftarPenjualan.length === 0
                ? "Belum ada riwayat transaksi."
                : "Transaksi tidak ditemukan.";

            tabelRiwayat.innerHTML = `
                <tr>
                    <td colspan="5">${pesan}</td>
                </tr>
            `;

            return;

        }


        let barisTabel = "";


        // Mengulang seluruh data transaksi
        hasilFilter.forEach(function (transaksi, index) {

            // Menghitung jumlah barang jika diperlukan
            const jumlahItem = Number(transaksi.totalItem) ||
                (Array.isArray(transaksi.items)
                    ? transaksi.items.reduce(
                        function (total, item) {
                            return total + Number(item.jumlah || 0);
                        },
                        0
                    )
                    : 0);

            // Membuat baris tabel
            barisTabel += `
                <tr>

                    <td>${index + 1}</td>

                    <td>${escapeHTML(transaksi.id || "-")}</td>

                    <td>${formatTanggal(transaksi.tanggal)}</td>

                    <td>${jumlahItem}</td>

                    <td>${formatRupiah(transaksi.total)}</td>

                </tr>
            `;

        });


        // Menampilkan data ke tabel HTML
        tabelRiwayat.innerHTML = barisTabel;

    }


    /* =========================================
       6. FITUR PENCARIAN TRANSAKSI
    ========================================= */

    cariTransaksi.addEventListener("input", function () {

        tampilkanRiwayat();

    });


    /* =========================================
       7. FITUR FILTER TANGGAL
    ========================================= */

    filterTanggal.addEventListener("change", function () {

        tampilkanRiwayat();

    });


    /* =========================================
       8. MENJALANKAN SELURUH FUNGSI
    ========================================= */

    function perbaruiRiwayat() {

        tampilkanRingkasan();

        tampilkanRiwayat();

    }

    // Menjalankan saat halaman pertama kali dibuka
    perbaruiRiwayat();

});
