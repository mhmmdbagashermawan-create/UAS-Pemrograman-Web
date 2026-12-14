
/* =========================================
   1. MENGAMBIL ELEMEN HTML
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Mengambil fungsi penyimpanan dari storage.js
    const {
        getProducts,
        saveProducts,
        formatRupiah,
        escapeHTML
    } = window.CompuStock;

    // Menghubungkan JavaScript dengan elemen HTML
    const formProduk = document.getElementById("formProduk");
    const tabelProduk = document.getElementById("tabelProduk");

    const idProduk = document.getElementById("idProduk");
    const kodeProduk = document.getElementById("kodeProduk");
    const namaProduk = document.getElementById("namaProduk");
    const kategoriProduk = document.getElementById("kategoriProduk");
    const hargaProduk = document.getElementById("hargaProduk");
    const stokProduk = document.getElementById("stokProduk");
    const gambarProduk = document.getElementById("gambarProduk");

    const cariProduk = document.getElementById("cariProduk");
    const filterKategori = document.getElementById("filterKategori");

    const btnSimpanProduk = document.getElementById("btnSimpanProduk");
    const btnResetProduk = document.getElementById("btnResetProduk");


    
/* =========================================
  2 MENAMPILKAN KATALOG PRODUK
========================================= */

function tampilkanProduk() {

    const daftarProduk = getProducts();

    const kataKunci = cariProduk.value
        .trim()
        .toLowerCase();

    const kategoriDipilih = filterKategori.value;

    // Mencari dan memfilter produk
    const hasilFilter = daftarProduk.filter(function (produk) {

        const cocokNama = String(produk.nama)
            .toLowerCase()
            .includes(kataKunci);

        const cocokKode = String(produk.kode)
            .toLowerCase()
            .includes(kataKunci);

        const cocokKategori =
            kategoriDipilih === "" ||
            produk.kategori === kategoriDipilih;

        return (cocokNama || cocokKode) && cocokKategori;
    });


    // Menampilkan pesan apabila produk belum tersedia
    if (hasilFilter.length === 0) {

        const pesan = daftarProduk.length === 0
            ? "Belum ada produk yang tersedia."
            : "Produk yang kamu cari tidak ditemukan.";

        tabelProduk.innerHTML = `
            <div class="empty-products">
                ${pesan}
            </div>
        `;

        return;

    }


    let kartuProduk = "";


    // Mengulang setiap produk
    hasilFilter.forEach(function (produk) {

        const stok = Number(produk.stok) || 0;

        // Menentukan status stok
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


        // Mengambil lokasi gambar
        const gambar = String(produk.gambar || "").trim();

        // Menampilkan gambar atau placeholder
        const tampilanGambar = gambar
            ? `<img
                    class="product-image"
                    src="${escapeHTML(gambar)}"
                    alt="${escapeHTML(produk.nama)}"
                    loading="lazy"
                >`
            : "";


        // Membuat kartu produk
        kartuProduk += `
            <article class="product-card">
                <div class="product-card-image">
                    ${tampilanGambar}
                    <div class="product-image-placeholder" ${
                        gambar ? "hidden" : ""
                    }>
                        <span>COMPUSTOCK</span>
                        <small>PRODUCT IMAGE</small>
                    </div>
                </div>

                <div class="product-card-content">
                    <div class="product-card-meta">
                        <span class="product-code">
                            ${escapeHTML(produk.kode)}
                        </span>

                        <span class="status-badge ${kelasStatus}">
                            ${status}
                        </span>
                    </div>

                    <h3 class="product-name">
                        ${escapeHTML(produk.nama)}
                    </h3>

                    <p class="product-category">
                        ${escapeHTML(produk.kategori)}
                    </p>

                    <div class="product-card-price">
                        <strong>
                            ${formatRupiah(produk.harga)}
                        </strong>
                        <span>
                            Stok: ${stok}
                        </span>
                    </div>

                    <div class="product-card-actions">
                        <button
                            type="button"
                            class="btn-edit"
                            data-id="${escapeHTML(produk.id)}">
                            Edit
                        </button>
                        <button
                            type="button"
                            class="btn-delete"
                            data-id="${escapeHTML(produk.id)}">
                            Hapus
                        </button>
                    </div>
                </div>
            </article>
        `;
    });

    // Memasukkan katalog ke halaman HTML
    tabelProduk.innerHTML = kartuProduk;

    // Mengaktifkan placeholder apabila gambar gagal dimuat
    tabelProduk.querySelectorAll(".product-image").forEach(
        function (gambar) {
            gambar.addEventListener("error", function () {
                this.hidden = true;
                const placeholder =
                    this.parentElement.querySelector(
                        ".product-image-placeholder"
                    );
                placeholder.hidden = false;
            });
        }
    );
}


    /* =========================================
       3. MENAMBAHKAN DAN MENGUBAH PRODUK
    ========================================= */

    formProduk.addEventListener("submit", function (event) {

        // Mencegah halaman dimuat ulang
        event.preventDefault();

        // Mengambil data dari formulir
        const kode = kodeProduk.value.trim();
        const nama = namaProduk.value.trim();
        const kategori = kategoriProduk.value;
        const harga = Number(hargaProduk.value);
        const stok = Number(stokProduk.value);
        const gambar = gambarProduk.value.trim();

        const idEdit = idProduk.value;

        // Memeriksa kelengkapan dan validitas data
        if (
            kode === "" ||
            nama === "" ||
            kategori === "" ||
            !Number.isFinite(harga) ||
            harga < 1 ||
            !Number.isInteger(stok) ||
            stok < 0
        ) {

            alert("Periksa kembali data produk yang dimasukkan.");
            return;

        }

        if (
            gambar !== "" &&
            !gambar.startsWith("assets/products/") &&
            !/^https?:\/\/\S+$/i.test(gambar)
        ) {
            alert("Lokasi gambar harus menggunakan folder products atau URL gambar yang valid.");
            return;
        }

        // Mengambil data produk yang sudah tersimpan
        const daftarProduk = getProducts();

        // Memeriksa apakah kode produk sudah digunakan
        const kodeDuplikat = daftarProduk.some(function (produk) {

            return (
                produk.kode.toLowerCase() === kode.toLowerCase() &&
                produk.id !== idEdit
            );

        });

        if (kodeDuplikat) {

            alert("Kode produk sudah digunakan. Gunakan kode yang berbeda.");
            kodeProduk.focus();
            return;

        }

        // Membuat object produk
       const dataProduk = {

        id: idEdit || "PRD-" + Date.now(),
        kode: kode,
        nama: nama,
        kategori: kategori,
        harga: harga,
        stok: stok,
        gambar: gambar

    };

        // Jika ID tersedia, berarti sedang mengubah produk
        if (idEdit !== "") {

            const indexProduk = daftarProduk.findIndex(function (produk) {
                return produk.id === idEdit;
            });

            if (indexProduk === -1) {

                alert("Produk yang akan diubah tidak ditemukan.");
                return;

            }

            // Memperbarui data produk
            daftarProduk[indexProduk] = dataProduk;

        } else {

            // Menambahkan produk baru
            daftarProduk.push(dataProduk);

        }

        // Menyimpan data produk
        const berhasil = saveProducts(daftarProduk);

        if (!berhasil) {

            alert("Data gagal disimpan. Periksa kapasitas penyimpanan browser.");
            return;

        }

        // Menampilkan pesan sesuai proses
        alert(
            idEdit !== ""
                ? "Data produk berhasil diperbarui!"
                : "Produk berhasil ditambahkan!"
        );

        // Mengosongkan formulir
        formProduk.reset();
        idProduk.value = "";

        // Mengembalikan teks tombol
        btnSimpanProduk.textContent = "Simpan Produk";

        // Memperbarui tabel
        tampilkanProduk();

    });


    /* =========================================
       4. MENGEDIT DAN MENGHAPUS PRODUK
    ========================================= */

    tabelProduk.addEventListener("click", function (event) {

        // Memeriksa tombol yang diklik
        const tombol = event.target.closest("button");

        if (!tombol) {
            return;
        }

        const id = tombol.dataset.id;

        const daftarProduk = getProducts();

        // Mencari produk berdasarkan ID
        const produk = daftarProduk.find(function (item) {
            return item.id === id;
        });

        if (!produk) {
            return;
        }

        // Proses EDIT
        if (tombol.classList.contains("btn-edit")) {

            idProduk.value = produk.id;
            kodeProduk.value = produk.kode;
            namaProduk.value = produk.nama;
            kategoriProduk.value = produk.kategori;
            hargaProduk.value = produk.harga;
            stokProduk.value = produk.stok;
            gambarProduk.value = produk.gambar || "";

            btnSimpanProduk.textContent = "Perbarui Produk";

            // Mengarahkan tampilan ke formulir
            formProduk.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

        // Proses DELETE
        else if (tombol.classList.contains("btn-delete")) {

            const konfirmasi = confirm(
                "Apakah kamu yakin ingin menghapus produk " +
                produk.nama + "?"
            );

            if (!konfirmasi) {
                return;
            }

            // Menyaring produk yang tidak dihapus
            const produkTerbaru = daftarProduk.filter(function (item) {
                return item.id !== id;
            });

            // Menyimpan data terbaru
            const berhasil = saveProducts(produkTerbaru);

            if (!berhasil) {

                alert("Produk gagal dihapus.");
                return;

            }

            alert("Produk berhasil dihapus!");

            // Memperbarui tampilan tabel
            tampilkanProduk();

        }

    });


    /* =========================================
       5. TOMBOL RESET FORMULIR
    ========================================= */

    btnResetProduk.addEventListener("click", function () {

        formProduk.reset();

        idProduk.value = "";

        btnSimpanProduk.textContent = "Simpan Produk";

    });


    
/* =========================================
   6. PENCARIAN DAN FILTER MENGGUNAKAN JQUERY
========================================= */

// Menjalankan jQuery setelah halaman siap
$(document).ready(function () {

    // Pencarian produk secara langsung
    $("#cariProduk").on("input", function () {

        tampilkanProduk();

    });

    // Filter produk berdasarkan kategori
    $("#filterKategori").on("change", function () {

        tampilkanProduk();

    });

});



    /* =========================================
       7. MENAMPILKAN DATA SAAT HALAMAN DIBUKA
    ========================================= */

    tampilkanProduk();

});
