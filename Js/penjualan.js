
/* =========================================
   1. MENJALANKAN PROGRAM SETELAH HTML SIAP
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Mengambil fungsi dari storage.js
    const {
        getProducts,
        saveProducts,
        getSales,
        saveSales,
        formatRupiah,
        escapeHTML
    } = window.CompuStock;


    // Mengambil elemen HTML
    const formTambahKeranjang =
        document.getElementById("formTambahKeranjang");

    const pilihProduk =
        document.getElementById("pilihProduk");

    const jumlahBeli =
        document.getElementById("jumlahBeli");

    const tabelKeranjang =
        document.getElementById("tabelKeranjang");

    const totalItemEl =
        document.getElementById("totalItem");

    const totalBelanjaEl =
        document.getElementById("totalBelanja");

    const btnProsesTransaksi =
        document.getElementById("btnProsesTransaksi");

    // Elemen katalog produk POS
    const katalogPenjualan =
        document.getElementById("katalogPenjualan");

    const cariProdukPenjualan =
        document.getElementById("cariProdukPenjualan");


    // Menyimpan produk yang dipilih sementara
    let keranjang = [];


    /* =========================================
       2. MENAMPILKAN PILIHAN PRODUK
    ========================================= */

    
/* =========================================
   MENAMPILKAN KATALOG DAN PILIHAN PRODUK
========================================= */

function tampilkanPilihanProduk() {

    const daftarProduk = getProducts();

    const produkTersedia = daftarProduk.filter(
        function (produk) {
            return Number(produk.stok) > 0;
        }
    );

    // Mempertahankan pilihan produk sebelumnya
    const pilihanSebelumnya = pilihProduk.value;


    // Mengatur dropdown produk
    if (produkTersedia.length === 0) {

        pilihProduk.innerHTML = `
            <option value="">
                Tidak ada produk tersedia
            </option>
        `;

        katalogPenjualan.innerHTML = `
            <div class="empty-products">
                Belum ada produk tersedia.
            </div>
        `;

        formTambahKeranjang.querySelector(
            'button[type="submit"]'
        ).disabled = true;

        return;

    }


    // Membuat pilihan dropdown
    let pilihan = `
        <option value="">Pilih produk</option>
    `;

    produkTersedia.forEach(function (produk) {

        pilihan += `
            <option value="${escapeHTML(produk.id)}">
                ${escapeHTML(produk.nama)}
                - ${formatRupiah(produk.harga)}
                (Stok: ${produk.stok})
            </option>
        `;

    });

    pilihProduk.innerHTML = pilihan;

    // Mempertahankan pilihan apabila masih tersedia
    if (
        produkTersedia.some(
            function (produk) {
                return produk.id === pilihanSebelumnya;
            }
        )
    ) {
        pilihProduk.value = pilihanSebelumnya;
    }

    formTambahKeranjang.querySelector(
        'button[type="submit"]'
    ).disabled = false;


    /* =====================================
       FILTER KATALOG
    ===================================== */

    const kataKunci = cariProdukPenjualan.value
        .trim()
        .toLowerCase();

    const hasilFilter = produkTersedia.filter(
        function (produk) {

            return (
                String(produk.nama)
                    .toLowerCase()
                    .includes(kataKunci) ||

                String(produk.kode)
                    .toLowerCase()
                    .includes(kataKunci) ||

                String(produk.kategori)
                    .toLowerCase()
                    .includes(kataKunci)
            );

        }
    );


    if (hasilFilter.length === 0) {

        katalogPenjualan.innerHTML = `
            <div class="empty-products">
                Produk tidak ditemukan.
            </div>
        `;

        return;

    }


    /* =====================================
       MEMBUAT KARTU PRODUK
    ===================================== */

    let kartuProduk = "";

    hasilFilter.forEach(function (produk) {

        const gambar = String(produk.gambar || "").trim();

        const tampilanGambar = gambar
            ? `
                <img
                    src="${escapeHTML(gambar)}"
                    alt="${escapeHTML(produk.nama)}"
                    loading="lazy"
                >
                <div class="pos-image-placeholder" hidden>
                    PRODUCT IMAGE
                </div>
            `
            : `
                <div class="pos-image-placeholder">
                    PRODUCT IMAGE
                </div>
            `;


        kartuProduk += `

            <article class="pos-product-card">

                <div class="pos-product-image">

                    ${tampilanGambar}

                </div>

                <div class="pos-product-info">

                    <span class="pos-product-code">
                        ${escapeHTML(produk.kode)}
                    </span>

                    <h3>
                        ${escapeHTML(produk.nama)}
                    </h3>

                    <p class="pos-product-category">
                        ${escapeHTML(produk.kategori)}
                    </p>

                    <div class="pos-product-bottom">

                        <strong>
                            ${formatRupiah(produk.harga)}
                        </strong>

                        <span>
                            Stok ${produk.stok}
                        </span>

                    </div>

                    <button
                        type="button"
                        class="btn-pilih-produk"
                        data-id="${escapeHTML(produk.id)}"
                    >
                        Pilih Produk
                    </button>

                </div>

            </article>

        `;

    });


    katalogPenjualan.innerHTML = kartuProduk;


    // Menangani gambar yang gagal dimuat
    katalogPenjualan.querySelectorAll("img").forEach(
        function (gambar) {

            gambar.addEventListener("error", function () {

                this.hidden = true;

                const placeholder =
                    this.parentElement.querySelector(
                        ".pos-image-placeholder"
                    );

                if (placeholder) {
                    placeholder.hidden = false;
                }

            });

        }
    );

}


/* =========================================
   MEMILIH PRODUK DARI KATALOG
========================================= */

katalogPenjualan.addEventListener(
    "click",
    function (event) {

        const tombol = event.target.closest(
            ".btn-pilih-produk"
        );

        if (!tombol) {
            return;
        }

        const idProdukDipilih = tombol.dataset.id;

        // Memilih produk pada dropdown
        pilihProduk.value = idProdukDipilih;

        // Jumlah awal pembelian
        jumlahBeli.value = 1;

        // Mengarahkan pengguna ke kolom jumlah
        jumlahBeli.focus();

    }
);


/* =========================================
   PENCARIAN KATALOG PENJUALAN
========================================= */

cariProdukPenjualan.addEventListener(
    "input",
    function () {

        tampilkanPilihanProduk();

    }
);


    /* =========================================
       3. MENAMPILKAN KERANJANG
    ========================================= */

    function tampilkanKeranjang() {

        // Memeriksa apakah keranjang kosong
        if (keranjang.length === 0) {

            tabelKeranjang.innerHTML = `
                <tr>
                    <td colspan="4">
                        Keranjang masih kosong.
                    </td>
                </tr>
            `;

            totalItemEl.textContent = 0;
            totalBelanjaEl.textContent = formatRupiah(0);

            btnProsesTransaksi.disabled = true;

            return;

        }

        let barisTabel = "";

        // Mengulang setiap produk di keranjang
        keranjang.forEach(function (item, index) {

            const subtotal = item.harga * item.jumlah;

            barisTabel += `
                <tr>
                    <td>${index + 1}</td>

                    <td>${escapeHTML(item.nama)}</td>

                    <td>${formatRupiah(item.harga)}</td>

                    <td>${item.jumlah}</td>

                    <td>${formatRupiah(subtotal)}</td>

                    <td>
                        <button
                            type="button"
                            class="btn-hapus-keranjang"
                            data-id="${escapeHTML(item.produkId)}">
                            Hapus
                        </button>
                    </td>
                </tr>
            `;

        });

        tabelKeranjang.innerHTML = barisTabel;


        // Menghitung jumlah seluruh barang
        const jumlahItem = keranjang.reduce(function (total, item) {

            return total + item.jumlah;

        }, 0);


        // Menghitung total pembayaran
        const totalPembayaran = keranjang.reduce(function (total, item) {

            return total + (item.harga * item.jumlah);

        }, 0);


        // Menampilkan ringkasan pembayaran
        totalItemEl.textContent = jumlahItem;

        totalBelanjaEl.textContent =
            formatRupiah(totalPembayaran);

        btnProsesTransaksi.disabled = false;

    }


    /* =========================================
       4. MENAMBAHKAN PRODUK KE KERANJANG
    ========================================= */

    formTambahKeranjang.addEventListener(
        "submit",
        function (event) {

            // Mencegah halaman dimuat ulang
            event.preventDefault();

            const id = pilihProduk.value;
            const jumlah = Number(jumlahBeli.value);

            // Validasi input
            if (
                id === "" ||
                !Number.isInteger(jumlah) ||
                jumlah < 1
            ) {

                alert("Pilih produk dan masukkan jumlah pembelian yang benar.");
                return;

            }

            // Mengambil data produk terbaru
            const daftarProduk = getProducts();

            // Mencari produk berdasarkan ID
            const produk = daftarProduk.find(function (item) {

                return item.id === id;

            });

            if (!produk) {

                alert("Produk tidak ditemukan.");
                return;

            }

            // Memeriksa jumlah stok tersedia
            const stokTersedia = Number(produk.stok);

            // Memeriksa apakah produk sudah ada di keranjang
            const itemKeranjang = keranjang.find(function (item) {

                return item.produkId === id;

            });

            const jumlahSaatIni = itemKeranjang
                ? itemKeranjang.jumlah
                : 0;

            if (jumlah + jumlahSaatIni > stokTersedia) {

                alert(
                    "Stok tidak mencukupi. Stok tersedia: " +
                    stokTersedia
                );

                return;

            }

            // Jika produk sudah ada, tambahkan jumlahnya
            if (itemKeranjang) {

                itemKeranjang.jumlah += jumlah;

                itemKeranjang.subtotal =
                    itemKeranjang.harga * itemKeranjang.jumlah;

            } else {

                // Membuat object produk baru di keranjang
                keranjang.push({

                    produkId: produk.id,
                    nama: produk.nama,
                    harga: Number(produk.harga),
                    jumlah: jumlah,
                    subtotal: Number(produk.harga) * jumlah

                });

            }

            // Menampilkan keranjang terbaru
            tampilkanKeranjang();

            // Mengembalikan input pembelian
            formTambahKeranjang.reset();

            jumlahBeli.value = 1;

        }
    );


    /* =========================================
       5. MENGHAPUS PRODUK DARI KERANJANG
    ========================================= */

    tabelKeranjang.addEventListener("click", function (event) {

        const tombol = event.target.closest(
            ".btn-hapus-keranjang"
        );

        if (!tombol) {
            return;
        }

        const id = tombol.dataset.id;

        // Menghapus produk berdasarkan ID
        keranjang = keranjang.filter(function (item) {

            return item.produkId !== id;

        });

        tampilkanKeranjang();

    });


    /* =========================================
       6. MEMPROSES TRANSAKSI PENJUALAN
    ========================================= */

    btnProsesTransaksi.addEventListener("click", function () {

        if (keranjang.length === 0) {

            alert("Keranjang masih kosong.");
            return;

        }

        // Mengambil kondisi data produk terbaru
        const daftarProduk = getProducts();

        // Memeriksa ulang ketersediaan stok
        for (const item of keranjang) {

            const produk = daftarProduk.find(function (p) {

                return p.id === item.produkId;

            });

            if (!produk || Number(produk.stok) < item.jumlah) {

                alert(
                    "Stok produk " + item.nama +
                    " sudah tidak mencukupi. Periksa kembali keranjang."
                );

                tampilkanPilihanProduk();
                return;

            }

        }


        // Meminta konfirmasi transaksi
        const konfirmasi = confirm(
            "Apakah kamu yakin ingin memproses transaksi ini?"
        );

        if (!konfirmasi) {
            return;
        }


        // Mengurangi stok berdasarkan barang yang dibeli
        const stokTerbaru = daftarProduk.map(function (produk) {

            const itemDibeli = keranjang.find(function (item) {

                return item.produkId === produk.id;

            });

            if (itemDibeli) {

                return {

                    ...produk,
                    stok: Number(produk.stok) - itemDibeli.jumlah

                };

            }

            return produk;

        });


        // Menghitung total item
        const jumlahItem = keranjang.reduce(function (total, item) {

            return total + item.jumlah;

        }, 0);


        // Menghitung total transaksi
        const totalPembayaran = keranjang.reduce(function (total, item) {

            return total + (item.harga * item.jumlah);

        }, 0);


        // Membuat object transaksi
        const transaksiBaru = {

            id: "TRX-" + Date.now(),

            tanggal: new Date().toISOString(),

            items: keranjang.map(function (item) {

                return {

                    produkId: item.produkId,
                    nama: item.nama,
                    harga: item.harga,
                    jumlah: item.jumlah,
                    subtotal: item.harga * item.jumlah

                };

            }),

            totalItem: jumlahItem,

            total: totalPembayaran

        };


        // Mengambil riwayat transaksi sebelumnya
        const daftarPenjualan = getSales();


        // Menyimpan perubahan stok terlebih dahulu
        const stokTersimpan = saveProducts(stokTerbaru);

        if (!stokTersimpan) {

            alert("Stok gagal diperbarui. Transaksi dibatalkan.");
            return;

        }


        // Menyimpan transaksi ke LocalStorage
        const transaksiTersimpan = saveSales([
            ...daftarPenjualan,
            transaksiBaru
        ]);


        // Jika penyimpanan transaksi gagal, kembalikan stok awal
        if (!transaksiTersimpan) {

            saveProducts(daftarProduk);

            alert("Transaksi gagal disimpan. Stok dikembalikan.");
            return;

        }


        // Mengosongkan keranjang
        keranjang = [];

        // Memperbarui tampilan halaman
        tampilkanPilihanProduk();
        tampilkanKeranjang();

        // Menampilkan pesan keberhasilan
        alert(
            "Transaksi berhasil!\n\n" +
            "ID Transaksi: " + transaksiBaru.id + "\n" +
            "Total Pembayaran: " + formatRupiah(totalPembayaran)
        );

    });


    /* =========================================
       7. MENAMPILKAN DATA SAAT HALAMAN DIBUKA
    ========================================= */

    tampilkanPilihanProduk();

    tampilkanKeranjang();

});
