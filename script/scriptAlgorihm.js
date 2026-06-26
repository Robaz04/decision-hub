function hitungSAW() {
    const section = document.querySelector(".dynamic-section");

    // Ambil semua tabel
    const allTables = section.querySelectorAll("table.input-table");

    // Tabel 1: Kriteria (Nama, Bobot, Tipe)
    const kriteriaTable = allTables[0];
    const kriteriaRows = kriteriaTable.querySelectorAll("tr:not(:first-child)");
    const kriteria = Array.from(kriteriaRows).map((row) => {
        const inputs = row.querySelectorAll("input, select");
        return {
            nama: inputs[0].value || "C",
            bobot: parseFloat(inputs[1].value),
            tipe: inputs[2].value.toLowerCase() === "b" ? "benefit" : "cost",
        };
    });

    // Tabel 2: Nama Alternatif
    const namaAltTable = allTables[1];
    const namaAltRows = namaAltTable.querySelectorAll("tr:not(:first-child)");
    const namaAlternatif = Array.from(namaAltRows).map((row) => {
        return row.querySelector("input").value || "A";
    });

    // Tabel 3: Nilai Alternatif terhadap Kriteria
    const nilaiTable = allTables[2];
    const nilaiRows = nilaiTable.querySelectorAll("tr:not(:first-child)");
    const alternatif = Array.from(nilaiRows).map((row, index) => {
        const cells = row.querySelectorAll("td");
        const nama = namaAlternatif[index];
        const nilai = Array.from(cells)
            .slice(1)
            .map((c) => parseFloat(c.querySelector("input")?.value || 0));
        return { nama, nilai };
    });

    // Validasi
    const bobotKosong = kriteria.some(k => isNaN(k.bobot));
    const nilaiKosong = alternatif.some(alt => alt.nilai.some(n => isNaN(n)));
    if (bobotKosong || nilaiKosong) {
        alert("Pastikan semua data sudah terisi dengan benar!");
        return;
    }

    // === 1. Normalisasi ===
    const normalisasi = alternatif.map((alt) => {
        const nilaiNorm = alt.nilai.map((xij, j) => {
            const kolom = alternatif.map((a) => a.nilai[j]);
            if (kriteria[j].tipe === "benefit") {
                return xij / Math.max(...kolom);
            } else {
                return Math.min(...kolom) / xij;
            }
        });
        return { nama: alt.nama, nilaiNorm };
    });

    // === 2. Hitung skor akhir ===
    const hasil = normalisasi.map((alt) => {
        let skor = 0;
        alt.nilaiNorm.forEach((rij, j) => {
            skor += rij * kriteria[j].bobot;
        });
        return { nama: alt.nama, skor: skor };
    });

    hasil.sort((a, b) => b.skor - a.skor);

    // === 3. Langkah perhitungan Vi (penjelasan rumus bobot × rij) ===
    const langkahVi = normalisasi
        .map((alt) => {
            const detail = alt.nilaiNorm
                .map((v, i) => `${kriteria[i].bobot} × ${v.toFixed(3)}`)
                .join(" + ");
            const total = hasil.find(h => h.nama === alt.nama).skor.toFixed(3);
            return `<li>${alt.nama} = ${detail} = <strong>${total}</strong></li>`;
        })
        .join("");

    // === 4. Tampilkan hasil ke halaman ===
    const oldHasil = section.querySelector(".hasil-container");
    if (oldHasil) oldHasil.remove();

    const hasilContainer = document.createElement("div");
    hasilContainer.classList.add("hasil-container", "fade-in");

    let html = `
    <h2>Hasil Perhitungan SAW</h2>

    <h3>Matriks Normalisasi</h3>
    <table class="input-table">
      <tr><th>Alternatif</th>${kriteria.map(k => `<th>${k.nama}</th>`).join('')}</tr>
      ${normalisasi
            .map(
                (a) =>
                    `<tr><td>${a.nama}</td>${a.nilaiNorm
                        .map((v) => `<td>${v.toFixed(3)}</td>`)
                        .join("")}</tr>`
            )
            .join("")}
    </table>
 
    <h3>Menghitung Skor (V<sub>i</sub>)</h3>
    <p style="font-size: 0.9em; color: #666; margin-bottom: 10px;">
        V<sub>i</sub> = ∑(w<sub>j</sub> × r<sub>ij</sub>)
    </p>
    <div class="container-perhitungan-wrap">
        <div class="container-perhitungan">
            <ul class="perhitungan-vi">${langkahVi}</ul>
        </div>
    </div>

    <h3 class="mt-3">Skor Akhir dan Peringkat</h3>
    <table class="input-table">
      <tr><th>Peringkat</th><th>Alternatif</th><th>Skor</th></tr>
      ${hasil
            .map(
                (h, i) =>
                    `<tr${i === 0 ? ' style="background-color: #ffcc00;"' : ''}>
                        <td>${i + 1}</td><td>${h.nama}</td><td>${h.skor.toFixed(3)}</td>
                    </tr>`
            )
            .join("")}
    </table>

    <div style="margin-top: 20px; padding: 15px; background-color: #e7f3ff; border-left: 4px solid #2196F3; border-radius: 4px;">
        <strong>🏆 Alternatif Terbaik: ${hasil[0].nama}</strong> dengan skor V<sub>i</sub> = ${hasil[0].skor.toFixed(6)}
    </div>
  `;

    hasilContainer.innerHTML = html;

    section.insertAdjacentElement("beforeend", hasilContainer);

    // Smooth scroll ke hasil
    setTimeout(() => {
        hasilContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
}

function hitungWP() {
    const section = document.querySelector(".dynamic-section");

    // Ambil semua tabel input
    const allTables = section.querySelectorAll("table.input-table");

    // === 1. Ambil data Kriteria ===
    const kriteriaTable = allTables[0];
    const kriteriaRows = kriteriaTable.querySelectorAll("tr:not(:first-child)");
    const kriteria = Array.from(kriteriaRows).map((row) => {
        const inputs = row.querySelectorAll("input, select");
        return {
            nama: inputs[0].value || "C",
            bobot: parseFloat(inputs[1].value),
            tipe: inputs[2].value.toLowerCase() === "b" ? "benefit" : "cost",
        };
    });

    // === 2. Ambil data Alternatif ===
    const namaAltTable = allTables[1];
    const namaAltRows = namaAltTable.querySelectorAll("tr:not(:first-child)");
    const namaAlternatif = Array.from(namaAltRows).map((row) => {
        return row.querySelector("input").value || "A";
    });

    // === 3. Ambil data Nilai Alternatif terhadap Kriteria ===
    const nilaiTable = allTables[2];
    const nilaiRows = nilaiTable.querySelectorAll("tr:not(:first-child)");
    const alternatif = Array.from(nilaiRows).map((row, index) => {
        const cells = row.querySelectorAll("td");
        const nama = namaAlternatif[index];
        const nilai = Array.from(cells)
            .slice(1)
            .map((c) => parseFloat(c.querySelector("input")?.value || 0));
        return { nama, nilai };
    });

    // === Validasi ===
    const bobotKosong = kriteria.some(k => isNaN(k.bobot));
    const nilaiKosong = alternatif.some(alt => alt.nilai.some(n => isNaN(n) || n <= 0));
    const totalBobot = kriteria.reduce((acc, k) => acc + k.bobot, 0);

    if (bobotKosong || nilaiKosong) {
        alert("Pastikan semua data sudah terisi dengan benar!");
        return;
    }

    if (totalBobot === 0) {
        alert("Total bobot tidak boleh 0!");
        return;
    }

    // Cek apakah ada nilai 0 atau negatif (WP tidak bisa handle nilai <= 0)
    const adaNilaiInvalid = alternatif.some(alt =>
        alt.nilai.some(n => n <= 0)
    );

    if (adaNilaiInvalid) {
        alert("Metode WP tidak dapat digunakan untuk nilai ≤ 0!\nGunakan nilai positif untuk semua kriteria.");
        return;
    }

    // === 4. Normalisasi bobot ===
    const wj = kriteria.map(k => k.bobot / totalBobot);

    // === 5. Hitung S_i (produk berpangkat) ===
    const Si = alternatif.map((alt) => {
        let s = 1;
        alt.nilai.forEach((xij, j) => {
            const pangkat = kriteria[j].tipe === "cost" ? -wj[j] : wj[j]; // cek cost atau benefit, jika cost maka rumusnya berbeda
            s *= Math.pow(xij, pangkat);
        });
        return { nama: alt.nama, nilai: s };
    });

    // === 6. Hitung V_i (normalisasi S_i) ===
    const totalS = Si.reduce((acc, s) => acc + s.nilai, 0);
    const hasil = Si.map((s) => ({
        nama: s.nama,
        Si: s.nilai,
        Vi: s.nilai / totalS,
    })).sort((a, b) => b.Vi - a.Vi);

    // === 7. Hapus hasil lama jika ada ===
    const oldHasil = section.querySelector(".hasil-container");
    if (oldHasil) oldHasil.remove();

    // === 8. Buat tampilan hasil ===
    const hasilContainer = document.createElement("div");
    hasilContainer.classList.add("hasil-container", "fade-in");

    let html = `
    <h2>Hasil Perhitungan Weighted Product (WP)</h2>

    <h3>Bobot Ternormalisasi</h3>
    <table class="input-table">
        <tr><th>Kriteria</th><th>Tipe</th><th>Tingkat Preferensi / Bobot Awal</th><th>Bobot Normalisasi (w<sub>j</sub>)</th></tr>
        ${kriteria
            .map(
                (k, i) =>
                    `<tr>
                        <td>${k.nama}</td>
                        <td>${k.tipe === 'benefit' ? 'Benefit' : 'Cost'}</td>
                        <td>${k.bobot.toFixed(2)}</td>
                        <td>${wj[i].toFixed(4)}</td>
                    </tr>`
            )
            .join("")}
        <tr style="font-weight: bold;">
            <td colspan="2">Total</td>
            <td>${totalBobot.toFixed(2)}</td>
            <td>${wj.reduce((a, b) => a + b, 0).toFixed(4)}</td>
        </tr>
    </table>

    <h3 class="mt-3">Perhitungan Vektor S<sub>i</sub></h3>
    <p style="font-size: 0.9em; color: #666; margin-bottom: 10px;">
        S<sub>i</sub> = ∏(x<sub>ij</sub>)<sup>w<sub>j</sub></sup> 
        (untuk benefit) atau ∏(x<sub>ij</sub>)<sup>-w<sub>j</sub></sup> (untuk cost)
    </p>
    <table class="input-table">
        <tr><th>Alternatif</th><th>Nilai S<sub>i</sub></th></tr>
        ${Si.map(s => `<tr><td>${s.nama}</td><td>${s.nilai.toFixed(6)}</td></tr>`).join("")}
    </table>

    <h3 class="mt-3">Peringkat Akhir (Nilai V<sub>i</sub>)</h3>
    <p style="font-size: 0.9em; color: #666; margin-bottom: 10px;">
        V<sub>i</sub> = S<sub>i</sub> / Σ S<sub>i</sub>
    </p>
    <table class="input-table">
        <tr>
            <th>Peringkat</th>
            <th>Alternatif</th>
            <th>S<sub>i</sub></th>
            <th>V<sub>i</sub></th>
            <th>V<sub>i</sub> (%)</th>
        </tr>
        ${hasil
            .map(
                (h, i) =>
                    `<tr${i === 0 ? ' style="background-color: #ffcc00;"' : ''}>
                        <td>${i + 1}</td>
                        <td><strong>${h.nama}</strong></td>
                        <td>${h.Si.toFixed(6)}</td>
                        <td>${h.Vi.toFixed(6)}</td>
                        <td>${(h.Vi * 100).toFixed(2)}%</td>
                    </tr>`
            )
            .join("")}
        <tr style="font-weight: bold;">
            <td colspan="2">Total</td>
            <td>${totalS.toFixed(6)}</td>
            <td>${hasil.reduce((acc, h) => acc + h.Vi, 0).toFixed(6)}</td>
            <td>100.00%</td>
        </tr>
    </table>

    <div style="margin-top: 20px; padding: 15px; background-color: #e7f3ff; border-left: 4px solid #2196F3; border-radius: 4px;">
        <strong>🏆 Alternatif Terbaik: ${hasil[0].nama}</strong> dengan skor V<sub>i</sub> = ${hasil[0].Vi.toFixed(6)}
    </div>
  `;

    hasilContainer.innerHTML = html;
    section.insertAdjacentElement("beforeend", hasilContainer);

    // Scroll ke hasil
    setTimeout(() => {
        hasilContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
}

// METODE TOPSIS //
function hitungTOPSIS() {
    const section = document.querySelector(".dynamic-section");

    // Ambil semua tabel input
    const allTables = section.querySelectorAll("table.input-table");

    // === 1. Ambil data Kriteria ===
    const kriteriaTable = allTables[0];
    const kriteriaRows = kriteriaTable.querySelectorAll("tr:not(:first-child)");
    const kriteria = Array.from(kriteriaRows).map((row) => {
        const inputs = row.querySelectorAll("input, select");
        return {
            nama: inputs[0].value || "C",
            bobot: parseFloat(inputs[1].value),
            tipe: inputs[2].value.toLowerCase() === "b" ? "benefit" : "cost",
        };
    });

    // === 2. Ambil data Alternatif ===
    const namaAltTable = allTables[1];
    const namaAltRows = namaAltTable.querySelectorAll("tr:not(:first-child)");
    const namaAlternatif = Array.from(namaAltRows).map((row) => {
        return row.querySelector("input").value || "A";
    });

    // === 3. Ambil data Nilai Alternatif terhadap Kriteria ===
    const nilaiTable = allTables[2];
    const nilaiRows = nilaiTable.querySelectorAll("tr:not(:first-child)");
    const alternatif = Array.from(nilaiRows).map((row, index) => {
        const cells = row.querySelectorAll("td");
        const nama = namaAlternatif[index];
        const nilai = Array.from(cells)
            .slice(1)
            .map((c) => parseFloat(c.querySelector("input")?.value || 0));
        return { nama, nilai };
    });

    // Validasi input
    const bobotKosong = kriteria.some(k => isNaN(k.bobot));
    const nilaiKosong = alternatif.some(alt => alt.nilai.some(n => isNaN(n)));

    if (bobotKosong || nilaiKosong) {
        alert("Pastikan semua data sudah terisi dengan benar!");
        return;
    }

    // === 4. Normalisasi matriks keputusan ===
    const pembagi = kriteria.map((_, j) => {
        const sumKuadrat = alternatif.reduce((acc, alt) => acc + Math.pow(alt.nilai[j], 2), 0);
        return Math.sqrt(sumKuadrat);
    });

    const matriksR = alternatif.map((alt) => {
        const nilaiNorm = alt.nilai.map((xij, j) => xij / pembagi[j]);
        return { nama: alt.nama, nilaiNorm };
    });

    // === 5. Matriks Y (ternormalisasi dan terbobot) ===
    const totalBobot = kriteria.reduce((acc, k) => acc + k.bobot, 0);
    const bobotNormal = kriteria.map(k => k.bobot / totalBobot);

    const matriksY = matriksR.map((alt) => {
        const nilaiBobot = alt.nilaiNorm.map((rij, j) => rij * bobotNormal[j]);
        return { nama: alt.nama, nilaiBobot };
    });

    // === 6. Solusi ideal positif (A+) dan negatif (A−) ===
    const idealPositif = kriteria.map((k, j) => {
        const kolom = matriksY.map(a => a.nilaiBobot[j]);
        return k.tipe === "benefit" ? Math.max(...kolom) : Math.min(...kolom);
    });

    const idealNegatif = kriteria.map((k, j) => {
        const kolom = matriksY.map(a => a.nilaiBobot[j]);
        return k.tipe === "benefit" ? Math.min(...kolom) : Math.max(...kolom);
    });

    // === 7. Hitung jarak D+ dan D− ===
    const jarak = matriksY.map((alt) => {
        const Dplus = Math.sqrt(alt.nilaiBobot.reduce((acc, yij, j) => acc + Math.pow(yij - idealPositif[j], 2), 0));
        const Dminus = Math.sqrt(alt.nilaiBobot.reduce((acc, yij, j) => acc + Math.pow(yij - idealNegatif[j], 2), 0));
        return { nama: alt.nama, Dplus, Dminus };
    });

    // === 8. Hitung nilai preferensi Vᵢ ===
    const hasil = jarak.map((a) => ({
        nama: a.nama,
        Dplus: a.Dplus,
        Dminus: a.Dminus,
        Vi: a.Dminus / (a.Dplus + a.Dminus)
    })).sort((a, b) => b.Vi - a.Vi);

    // === 9. Hapus hasil lama jika ada ===
    const oldHasil = section.querySelector(".hasil-container");
    if (oldHasil) oldHasil.remove();

    // === 10. Tampilkan hasil ===
    const hasilContainer = document.createElement("div");
    hasilContainer.classList.add("hasil-container", "fade-in");

    let html = `
    <h2>Hasil Perhitungan TOPSIS</h2>

    <h3>Matriks Normalisasi (R)</h3>
    <table class="input-table">
        <tr><th>Alternatif</th>${kriteria.map(k => `<th>${k.nama}</th>`).join("")}</tr>
        ${matriksR.map(a =>
        `<tr><td>${a.nama}</td>${a.nilaiNorm.map(v => `<td>${v.toFixed(4)}</td>`).join("")}</tr>`
    ).join("")}
    </table>

    <h3 class="mt-3">Matriks Ternormalisasi & Terbobot (Y)</h3>
    <table class="input-table">
        <tr><th>Alternatif</th>${kriteria.map(k => `<th>${k.nama}</th>`).join("")}</tr>
        ${matriksY.map(a =>
        `<tr><td>${a.nama}</td>${a.nilaiBobot.map(v => `<td>${v.toFixed(4)}</td>`).join("")}</tr>`
    ).join("")}
    </table>

    <h3 class="mt-3">Solusi Ideal</h3>
    <table class="input-table">
        <tr><th></th>${kriteria.map(k => `<th>${k.nama}</th>`).join("")}</tr>
        <tr><td>A<sup>+</sup> (Positif)</td>${idealPositif.map(v => `<td>${v.toFixed(4)}</td>`).join("")}</tr>
        <tr><td>A<sup>-</sup> (Negatif)</td>${idealNegatif.map(v => `<td>${v.toFixed(4)}</td>`).join("")}</tr>
    </table>

    <h3 class="mt-3">Jarak ke Solusi Ideal & Nilai Preferensi</h3>
    <table class="input-table">
        <tr><th>Peringkat</th><th>Alternatif</th><th>D<sup>+</sup></th><th>D<sup>-</sup></th><th>V<sub>i</sub></th></tr>
        ${hasil.map((h, i) =>
        `<tr${i === 0 ? ' style="background-color: #ffcc00;"' : ''}>
            <td>${i + 1}</td>
            <td>${h.nama}</td>
            <td>${h.Dplus.toFixed(4)}</td>
            <td>${h.Dminus.toFixed(4)}</td>
            <td>${h.Vi.toFixed(4)}</td>
        </tr>`
    ).join("")}
    </table>

    <div style="margin-top: 20px; padding: 15px; background-color: #e7f3ff; border-left: 4px solid #2196F3; border-radius: 4px;">
        <strong>🏆 Alternatif Terbaik: ${hasil[0].nama}</strong> dengan skor V<sub>i</sub> = ${hasil[0].Vi.toFixed(6)}
    </div>
    `;

    hasilContainer.innerHTML = html;
    section.insertAdjacentElement("beforeend", hasilContainer);

    setTimeout(() => {
        hasilContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
}

// ========== FUNGSI UTAMA METODE AHP ==========
function tampilkanFormAHP(kriteriaCount, alternatifCount, section) {
    let html = `
      <div class="fade-in">
        <h2>Input Nama Kriteria (${kriteriaCount})</h2>
        <table class="input-table">
          <tr><th>Nama Kriteria</th></tr>
    `;

    for (let i = 1; i <= kriteriaCount; i++) {
        html += `<tr><td><input type="text" placeholder="C${i}" value="C${i}" required></td></tr>`;
    }

    html += `
        </table>
        <h2>Input Nama Alternatif (${alternatifCount})</h2>
        <table class="input-table">
          <tr><th>Nama Alternatif</th></tr>
    `;

    for (let i = 1; i <= alternatifCount; i++) {
        html += `<tr><td><input type="text" placeholder="A${i}" value="A${i}" required></td></tr>`;
    }

    html += `
        </table>
        <button id="generateAHPBtn">Selanjutnya</button>
      </div>
    `;

    section.insertAdjacentHTML("beforeend", html);

    section.querySelector("#generateAHPBtn").addEventListener("click", () => {
        const tables = section.querySelectorAll("table.input-table");
        const kriteriaInputs = tables[0].querySelectorAll("tr:not(:first-child)");
        const namaKriteria = Array.from(kriteriaInputs).map(row => row.querySelector("input").value.trim() || "C");

        const alternatifInputs = tables[1].querySelectorAll("tr:not(:first-child)");
        const namaAlternatif = Array.from(alternatifInputs).map(row => row.querySelector("input").value.trim() || "A");

        // Validasi nama tidak boleh kosong atau duplikat
        const kriteriaUnique = new Set(namaKriteria);
        const alternatifUnique = new Set(namaAlternatif);

        if (kriteriaUnique.size !== namaKriteria.length) {
            alert("Nama kriteria tidak boleh sama!");
            return;
        }

        if (alternatifUnique.size !== namaAlternatif.length) {
            alert("Nama alternatif tidak boleh sama!");
            return;
        }

        tampilkanPairwiseKriteriaAHP(namaKriteria, namaAlternatif, section);
    });
}

function tampilkanPairwiseKriteriaAHP(namaKriteria, namaAlternatif, section) {
    const n = namaKriteria.length;
    let html = `
      <div class="fade-in">
        <h2>Perbandingan Berpasangan Antar Kriteria</h2>
        <p style="color: #666; font-size: 0.9em; margin-bottom: 15px;">
          <strong>Skala Perbandingan:</strong><br>
          1 = Sama penting | 3 = Sedikit lebih penting | 5 = Lebih penting<br>
          7 = Sangat lebih penting | 9 = Mutlak lebih penting<br>
          2, 4, 6, 8 = Nilai tengah
        </p>
        <p style="color: #333; font-size: 1em; margin-bottom: 10px;">
          ⚠️ Isi nilai perbandingan untuk baris terhadap kolom. 
          Contoh: Jika C1 lebih penting 3x dari C2, isi 3 pada sel (C1, C2).
        </p>
        <table class="input-table" id="pairwiseKriteriaTable">
          <tr><th></th>${namaKriteria.map(k => `<th>${k}</th>`).join('')}</tr>
    `;

    for (let i = 0; i < n; i++) {
        html += `<tr><th>${namaKriteria[i]}</th>`;
        for (let j = 0; j < n; j++) {
            if (i === j) {
                html += `<td style="background-color: #f0f0f0;"><input type="number" value="1" disabled></td>`;
            } else if (i < j) {
                html += `<td><input type="number" step="0.01" min="0.11" max="9" placeholder="1" data-row="${i}" data-col="${j}" class="pairwise-input"></td>`;
            } else {
                html += `<td class="auto-calc" data-row="${i}" data-col="${j}" style="background-color: #fffacd;">1.000</td>`;
            }
        }
        html += `</tr>`;
    }

    html += `
        </table>
        <button id="hitungAHPBtn">Hitung AHP</button>
      </div>
    `;

    section.insertAdjacentHTML("beforeend", html);

    // Update otomatis nilai reciprocal untuk sel bawah diagonal
    const table = section.querySelector("#pairwiseKriteriaTable");
    const pairwiseInputs = table.querySelectorAll(".pairwise-input");

    pairwiseInputs.forEach(input => {
        input.addEventListener("input", () => {
            const row = parseInt(input.dataset.row);
            const col = parseInt(input.dataset.col);
            const value = parseFloat(input.value) || 1;

            // Cari sel reciprocal (di bawah diagonal)
            const reciprocalCell = table.querySelector(`.auto-calc[data-row="${col}"][data-col="${row}"]`);
            if (reciprocalCell && value > 0) {
                reciprocalCell.textContent = (1 / value).toFixed(3);
            }
        });
    });

    section.querySelector("#hitungAHPBtn").addEventListener("click", () => {
        hitungAHP_Kriteria(namaKriteria, namaAlternatif, table, section);
    });
}

function hitungAHP_Kriteria(namaKriteria, namaAlternatif, table, section) {
    const n = namaKriteria.length;
    const matrix = [];

    // --- Ambil nilai dari tabel perbandingan ---
    for (let i = 0; i < n; i++) {
        const row = [];
        for (let j = 0; j < n; j++) {
            if (i === j) {
                row.push(1);
            } else if (i < j) {
                // Ambil dari input (atas diagonal)
                const input = table.querySelector(`.pairwise-input[data-row="${i}"][data-col="${j}"]`);
                const val = parseFloat(input?.value || 1);
                row.push(val > 0 ? val : 1);
            } else {
                // Ambil dari sel auto-calc (bawah diagonal)
                const cell = table.querySelector(`.auto-calc[data-row="${i}"][data-col="${j}"]`);
                const val = parseFloat(cell?.textContent || 1);
                row.push(val);
            }
        }
        matrix.push(row);
    }

    // Validasi: pastikan tidak ada nilai 0 atau NaN
    const hasInvalidValue = matrix.some(row => row.some(val => val <= 0 || isNaN(val)));
    if (hasInvalidValue) {
        alert("Terdapat nilai yang tidak valid! Pastikan semua nilai > 0.");
        return;
    }

    // --- Hitung total kolom ---
    const colSum = Array(n).fill(0);
    for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
            colSum[j] += matrix[i][j];
        }
    }

    // --- Normalisasi matriks ---
    const normMatrix = matrix.map(row => row.map((val, j) => val / colSum[j]));

    // --- Hitung bobot rata-rata tiap baris (Priority Vector) ---
    const bobot = normMatrix.map(row =>
        row.reduce((a, b) => a + b, 0) / n
    );

    // --- Hitung λmax (eigenvalue maksimum) ---
    const weightedSum = matrix.map((row, i) => {
        let total = 0;
        for (let j = 0; j < n; j++) {
            total += row[j] * bobot[j];
        }
        return total;
    });

    const lambdaVector = weightedSum.map((sum, i) => sum / bobot[i]);
    const lambdaMax = lambdaVector.reduce((a, b) => a + b, 0) / n;

    // --- Hitung Consistency Index (CI) dan Consistency Ratio (CR) ---
    const CI = (lambdaMax - n) / (n - 1);
    const RI = {
        1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12,
        6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
    }[n] || 1.49;
    const CR = n > 2 ? CI / RI : 0;

    // --- Hapus hasil lama jika ada ---
    const oldResult = section.querySelector(".ahp-result");
    if (oldResult) oldResult.remove();

    // --- Buat tabel hasil perhitungan ---
    let html = `
        <div class="ahp-result fade-in" style="margin-top: 30px;">
            <h2>Hasil Perhitungan AHP - Kriteria</h2>

            <h3>Matriks Perbandingan Berpasangan</h3>
            <table class="input-table">
                <tr><th></th>${namaKriteria.map(k => `<th>${k}</th>`).join("")}<th>Σ Kolom</th></tr>
                ${matrix.map((row, i) => `
                    <tr>
                        <td><strong>${namaKriteria[i]}</strong></td>
                        ${row.map(v => `<td>${v.toFixed(3)}</td>`).join("")}
                        <td style="background-color: #f0f0f0;"><strong>${colSum[i].toFixed(3)}</strong></td>
                    </tr>
                `).join("")}
            </table>

            <h3 class="mt-3">Matriks Ternormalisasi</h3>
            <table class="input-table">
                <tr><th></th>${namaKriteria.map(k => `<th>${k}</th>`).join("")}<th>Bobot</th></tr>
                ${normMatrix.map((row, i) => `
                    <tr>
                        <td><strong>${namaKriteria[i]}</strong></td>
                        ${row.map(v => `<td>${v.toFixed(4)}</td>`).join("")}
                        <td style="background-color: #e7f3ff;"><strong>${bobot[i].toFixed(4)}</strong></td>
                    </tr>
                `).join("")}
                <tr style="background-color: #f8f9fa;">
                    <td colspan="${n + 1}" style="text-align: right;"><strong>Total:</strong></td>
                    <td><strong>${bobot.reduce((a, b) => a + b, 0).toFixed(4)}</strong></td>
                </tr>
            </table>

            <h3 class="mt-3">Bobot Prioritas Kriteria</h3>
            <table class="input-table">
                <tr><th>Kriteria</th><th>Bobot</th><th>Persentase</th></tr>
                ${namaKriteria.map((k, i) => `
                    <tr>
                        <td><strong>${k}</strong></td>
                        <td>${bobot[i].toFixed(4)}</td>
                        <td>${(bobot[i] * 100).toFixed(2)}%</td>
                    </tr>
                `).join("")}
            </table>

            <h3 class="mt-3">Uji Konsistensi</h3>
            <table class="input-table">
                <tr>
                    <th>Parameter</th>
                    <th>Nilai</th>
                    <th>Keterangan</th>
                </tr>
                <tr>
                    <td>λ<sub>max</sub></td>
                    <td>${lambdaMax.toFixed(4)}</td>
                    <td>Eigenvalue maksimum</td>
                </tr>
                <tr>
                    <td>CI (Consistency Index)</td>
                    <td>${CI.toFixed(4)}</td>
                    <td>(λ<sub>max</sub> - n) / (n - 1)</td>
                </tr>
                <tr>
                    <td>RI (Random Index)</td>
                    <td>${RI.toFixed(2)}</td>
                    <td>Untuk n = ${n}</td>
                </tr>
                <tr style="background-color: ${CR <= 0.1 ? '#d4edda' : '#f8d7da'};">
                    <td><strong>CR (Consistency Ratio)</strong></td>
                    <td><strong>${CR.toFixed(4)}</strong></td>
                    <td style="color: ${CR <= 0.1 ? 'green' : 'red'}; font-weight: bold;">
                        ${CR <= 0.1 ? "✅ Konsisten (CR ≤ 0.1)" : "❌ Tidak Konsisten (CR > 0.1), perbaiki penilaian!"}
                    </td>
                </tr>
            </table>

            <h3 class="mt-3">Ranking Kriteria</h3>
            <table class="input-table">
                <tr><th>Peringkat</th><th>Kriteria</th><th>Bobot</th><th>Persentase</th></tr>
                ${bobot
            .map((b, i) => ({ nama: namaKriteria[i], bobot: b }))
            .sort((a, b) => b.bobot - a.bobot)
            .map((r, i) => `
                        <tr${i === 0 ? ' style="background-color: #ffcc00;"' : ''}>
                            <td>${i + 1}</td>
                            <td><strong>${r.nama}</strong></td>
                            <td>${r.bobot.toFixed(4)}</td>
                            <td>${(r.bobot * 100).toFixed(2)}%</td>
                        </tr>
                    `).join("")}
            </table>

            ${CR <= 0.1 ? `
                <div style="margin-top: 20px; padding: 15px; background-color: #d1ecf1; border-left: 4px solid #17a2b8; border-radius: 4px;">
                    Hasil perhitungan menunjukkan Konsisten, silahkan tekan tombol berikut untuk melanjutkan perhitungan ke <strong>Alternatif-Kriteria</strong>
                </div>
            ` : `
                <div style="margin-top: 20px; padding: 15px; background-color: #f8d7da; border-left: 4px solid #dc3545; border-radius: 4px;">
                    <strong>⚠️ Perhatian:</strong> Consistency Ratio > 0.1 menunjukkan inkonsistensi dalam penilaian. 
                    Silakan tinjau kembali nilai perbandingan berpasangan Anda.
                </div>
            `}
        </div>
    `;

    // --- Sisipkan hasil ---
    section.insertAdjacentHTML("beforeend", html);

    // Scroll ke hasil
    setTimeout(() => {
        section.querySelector(".ahp-result").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    // Simpan data untuk perhitungan alternatif (opsional untuk pengembangan selanjutnya)
    window.ahpData = {
        namaKriteria,
        bobotKriteria: bobot,
        namaAlternatif,
        CR
    };

    if (CR <= 0.1) {
        const lanjutBtn = document.createElement("button");
        lanjutBtn.id = "lanjutAltBtn";
        lanjutBtn.textContent = "Lanjut ke Perbandingan Alternatif";
        lanjutBtn.style.cssText = "margin-top:25px; background-color:#ffcc00; color:#333; padding:12px 20px; border:none; border-radius:6px; cursor:pointer; font-size:15px; font-weight:bold; transition: all 0.3s;";

        lanjutBtn.onmouseover = function () { this.style.backgroundColor = "#cfa600ff"; };
        lanjutBtn.onmouseout = function () { this.style.backgroundColor = "#ffcc00"; };

        const resultDiv = section.querySelector(".ahp-result");
        resultDiv.appendChild(lanjutBtn);

        lanjutBtn.addEventListener("click", () => {
            if (!window.ahpData) {
                alert("Data AHP tidak ditemukan. Silakan hitung ulang.");
                return;
            }
            tampilkanPairwiseAlternatifAHP(window.ahpData, section);
            lanjutBtn.remove();
        });
    }
}

// ========== LANJUTAN PERHITUNGAN: PERBANDINGAN ALTERNATIF ==========
function tampilkanPairwiseAlternatifAHP(ahpData, section) {
    const { namaKriteria, namaAlternatif, bobotKriteria } = ahpData;
    const nA = namaAlternatif.length;

    // Hapus section alternatif lama jika ada
    const oldAltSection = section.querySelector("#alt-pairwise-section");
    if (oldAltSection) oldAltSection.remove();

    let html = `
    <div class="fade-in" id="alt-pairwise-section" style="margin-top: 40px; padding-top: 20px; border-top: 3px solid #ffcc00;">
      <h2>Perbandingan Berpasangan Antar Alternatif</h2>
      <p style="font-size: 1em; color: #333;">
        Masukkan nilai perbandingan antar alternatif untuk <strong>setiap kriteria</strong>.
      </p>
      <p style="font-size: 0.9em; color: #666; margin-bottom: 20px;">
        <strong>Skala:</strong> 1 = Sama | 3 = Sedikit lebih baik | 5 = Lebih baik | 7 = Sangat lebih baik | 9 = Mutlak lebih baik
      </p>
  `;

    // Buat tabel untuk setiap kriteria
    namaKriteria.forEach((kriteria, idx) => {
        html += `
      <div style="margin-top: 30px; padding: 15px; background-color: #f8f9fa; border-radius: 8px;">
        <h3 style="margin-bottom: 10px; color: #ffcc00;">
          Kriteria: ${kriteria} 
          <span style="font-size: 0.9em; color: #666;">(Bobot: ${(bobotKriteria[idx] * 100).toFixed(2)}%)</span>
        </h3>
        <table class="input-table pairwiseAltTable" data-kriteria="${idx}">
          <tr><th></th>${namaAlternatif.map(a => `<th>${a}</th>`).join('')}</tr>
    `;

        for (let i = 0; i < nA; i++) {
            html += `<tr><th>${namaAlternatif[i]}</th>`;
            for (let j = 0; j < nA; j++) {
                if (i === j) {
                    html += `<td style="background-color:#e9ecef;"><input type="number" value="1" disabled style="text-align:center; font-weight:bold;"></td>`;
                } else if (i < j) {
                    html += `<td><input type="number" step="0.01" min="0.11" max="9" placeholder="1" value="1" data-row="${i}" data-col="${j}" data-kriteria="${idx}" class="pairwise-alt-input" style="width:100%; text-align:center;"></td>`;
                } else {
                    html += `<td class="auto-calc" data-row="${i}" data-col="${j}" data-kriteria="${idx}" style="background-color:#fff9e6; text-align:center; font-weight:600;">1.000</td>`;
                }
            }
            html += `</tr>`;
        }
        html += `</table></div>`;
    });

    html += `
      <button id="hitungAHPFinalBtn" style="margin-top:30px; background-color:#ffcc00; color:#333; padding:12px 20px; border:none; border-radius:6px; cursor:pointer; font-size:16px; font-weight:bold;">
        Hitung Hasil Akhir AHP
      </button>
    </div>`;

    section.insertAdjacentHTML("beforeend", html);

    // Smooth scroll ke section alternatif
    setTimeout(() => {
        section.querySelector("#alt-pairwise-section").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    // Update otomatis reciprocal antar alternatif
    const inputs = section.querySelectorAll(".pairwise-alt-input");
    inputs.forEach(input => {
        input.addEventListener("input", () => {
            const { row, col, kriteria } = input.dataset;
            const val = parseFloat(input.value) || 1;

            if (val < 0.11 || val > 9) {
                input.value = Math.max(0.11, Math.min(9, val));
                return;
            }

            const reciprocalCell = section.querySelector(
                `.auto-calc[data-row="${col}"][data-col="${row}"][data-kriteria="${kriteria}"]`
            );
            if (reciprocalCell && val > 0) {
                reciprocalCell.textContent = (1 / val).toFixed(3);
            }
        });
    });

    section.querySelector("#hitungAHPFinalBtn").addEventListener("click", () => {
        hitungAHP_Alternatif(ahpData, section);
    });
}

function hitungAHP_Alternatif(ahpData, section) {
    const { namaKriteria, namaAlternatif, bobotKriteria } = ahpData;
    const nK = namaKriteria.length;
    const nA = namaAlternatif.length;
    const allTables = section.querySelectorAll(".pairwiseAltTable");

    const bobotAlternatifPerKriteria = [];
    const detailPerKriteria = []; // Untuk menampilkan detail perhitungan

    // Hitung bobot tiap alternatif per kriteria
    allTables.forEach((table, idx) => {
        const matrix = [];

        // Baca matriks perbandingan
        for (let i = 0; i < nA; i++) {
            const row = [];
            for (let j = 0; j < nA; j++) {
                if (i === j) {
                    row.push(1);
                } else if (i < j) {
                    const input = table.querySelector(
                        `.pairwise-alt-input[data-row="${i}"][data-col="${j}"][data-kriteria="${idx}"]`
                    );
                    const val = parseFloat(input?.value || 1);
                    row.push(val > 0 ? val : 1);
                } else {
                    const cell = table.querySelector(
                        `.auto-calc[data-row="${i}"][data-col="${j}"][data-kriteria="${idx}"]`
                    );
                    const val = parseFloat(cell?.textContent || 1);
                    row.push(val);
                }
            }
            matrix.push(row);
        }

        // Normalisasi dan hitung bobot
        const colSum = Array(nA).fill(0);
        for (let j = 0; j < nA; j++) {
            for (let i = 0; i < nA; i++) {
                colSum[j] += matrix[i][j];
            }
        }

        const normMatrix = matrix.map(row => row.map((v, j) => v / colSum[j]));
        const bobot = normMatrix.map(r => r.reduce((a, b) => a + b, 0) / nA);

        // Hitung CR untuk setiap kriteria (opsional, untuk validasi)
        const weightedSum = matrix.map((row, i) => {
            let total = 0;
            for (let j = 0; j < nA; j++) total += row[j] * bobot[j];
            return total;
        });
        const lambdaVector = weightedSum.map((sum, i) => sum / bobot[i]);
        const lambdaMax = lambdaVector.reduce((a, b) => a + b, 0) / nA;
        const CI = (lambdaMax - nA) / (nA - 1);
        const RI = { 1: 0, 2: 0, 3: 0.58, 4: 0.9, 5: 1.12, 6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49 }[nA] || 1.49;
        const CR = nA > 2 ? CI / RI : 0;

        bobotAlternatifPerKriteria.push(bobot);
        detailPerKriteria.push({ matrix, normMatrix, bobot, CR });
    });

    // Hitung bobot global alternatif (sintesis)
    const totalBobotAlternatif = Array(nA).fill(0);
    for (let i = 0; i < nA; i++) {
        for (let j = 0; j < nK; j++) {
            totalBobotAlternatif[i] += bobotAlternatifPerKriteria[j][i] * bobotKriteria[j];
        }
    }

    // Validasi konsistensi
    const inconsistentKriteria = detailPerKriteria
        .map((d, i) => ({ kriteria: namaKriteria[i], CR: d.CR }))
        .filter(k => k.CR > 0.1);

    // Hapus hasil lama
    const old = section.querySelector(".ahp-final-result");
    if (old) old.remove();

    // Tampilkan hasil akhir
    let html = `
    <div class="ahp-final-result fade-in" style="margin-top: 40px; padding-top: 20px; border-top: 3px solid #28a745;">
      <h2>Hasil Akhir Perhitungan AHP</h2>

      ${inconsistentKriteria.length > 0 ? `
        <div style="margin-bottom: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
          <strong>⚠️ Perhatian:</strong> Beberapa perbandingan alternatif tidak konsisten:
          <ul style="margin: 10px 0 0 20px; list-style-type: none;">
            ${inconsistentKriteria.map(k => `<li>${k.kriteria}: CR = ${k.CR.toFixed(4)}</li>`).join('')}
          </ul>
          <p style="margin-top: 10px; font-size: 0.9em;">Disarankan untuk meninjau kembali penilaian.</p>
        </div>
      ` : ''}

      <h3>Matriks Bobot Alternatif per Kriteria</h3>
      <table class="input-table">
        <tr>
          <th>Alternatif</th>
          ${namaKriteria.map((k, i) => `<th>${k}<br><span style="font-size:0.85em; color:#666;">(${(bobotKriteria[i] * 100).toFixed(1)}%)</span></th>`).join("")}
          <th style="background-color:#e7f3ff;">Bobot Global</th>
        </tr>
        ${namaAlternatif.map((alt, i) => `
          <tr>
            <td><strong>${alt}</strong></td>
            ${bobotAlternatifPerKriteria.map(b => `<td>${b[i].toFixed(4)}</td>`).join("")}
            <td style="background-color:#e7f3ff; font-weight:bold;">${totalBobotAlternatif[i].toFixed(4)}</td>
          </tr>
        `).join("")}
        <tr style="background-color: #f8f9fa;">
          <td><strong>Total</strong></td>
          ${bobotAlternatifPerKriteria.map(b => `<td><strong>${b.reduce((a, c) => a + c, 0).toFixed(4)}</strong></td>`).join("")}
          <td style="background-color:#d1ecf1; font-weight:bold;">${totalBobotAlternatif.reduce((a, b) => a + b, 0).toFixed(4)}</td>
        </tr>
      </table>

      <h3 class="mt-3">Peringkat Akhir Alternatif</h3>
      <table class="input-table">
        <tr>
          <th>Peringkat</th>
          <th>Alternatif</th>
          <th>Bobot Global</th>
          <th>Persentase</th>
        </tr>
        ${totalBobotAlternatif
            .map((b, i) => ({ nama: namaAlternatif[i], bobot: b }))
            .sort((a, b) => b.bobot - a.bobot)
            .map((r, i) => `
            <tr${i === 0 ? ' style="background-color:#d4edda;"' : ''}>
              <td><strong>${i + 1}</strong></td>
              <td><strong>${r.nama}</strong></td>
              <td>${r.bobot.toFixed(4)}</td>
              <td>${(r.bobot * 100).toFixed(2)}%</td>
            </tr>
          `).join("")}
      </table>

      <div style="margin-top: 25px; padding: 20px; background-color: #d4edda; border-left: 5px solid #28a745; border-radius: 6px;">
        <h3 style="margin-top: 0; color: #155724;">Kesimpulan</h3>
        <p style="font-size: 1.1em; margin: 10px 0;">
          Alternatif terbaik berdasarkan metode AHP adalah: 
          <strong style="color: #155724; font-size: 1.2em;">
            ${totalBobotAlternatif
            .map((b, i) => ({ nama: namaAlternatif[i], bobot: b }))
            .sort((a, b) => b.bobot - a.bobot)[0].nama}
          </strong>
        </p>
        <p style="font-size: 0.95em; color: #155724;">
          Dengan bobot global: ${totalBobotAlternatif
            .map((b, i) => ({ nama: namaAlternatif[i], bobot: b }))
            .sort((a, b) => b.bobot - a.bobot)[0].bobot.toFixed(4)} 
          (${(totalBobotAlternatif
            .map((b, i) => ({ nama: namaAlternatif[i], bobot: b }))
            .sort((a, b) => b.bobot - a.bobot)[0].bobot * 100).toFixed(2)}%)
        </p>
      </div>
    </div>
  `;

    section.insertAdjacentHTML("beforeend", html);

    // Scroll ke hasil
    setTimeout(() => {
        section.querySelector(".ahp-final-result").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
}

// FRONT END //
document.addEventListener("DOMContentLoaded", () => {
    const boxes = document.querySelectorAll(".box");
    const container = document.querySelector(".container");
    const boxWrapper = document.querySelector(".box-wrapper");

    boxes.forEach((box) => {
        box.addEventListener("click", () => {
            // Hapus aktif sebelumnya
            boxes.forEach((b) => b.classList.remove("active"));
            box.classList.add("active");

            const method = box.querySelector("h1").textContent;

            // Hapus konten lama di bawah box jika ada
            const oldSection = document.querySelector(".dynamic-section");
            if (oldSection) oldSection.remove();

            // Buat section baru di bawah box-wrapper
            const newSection = document.createElement("div");
            newSection.classList.add("dynamic-section");
            newSection.style.opacity = 0;
            newSection.innerHTML = `
        <h2 class="subjudul">Metode ${method}</h2>
        <div class="input-section">
        <div class="crit-alter">
          <label>Jumlah Kriteria:</label>
          <input type="number" id="jumlahKriteria" min="1" placeholder="contoh: 3" />

          <label>Jumlah Alternatif:</label>
          <input type="number" id="jumlahAlternatif" min="1" placeholder="contoh: 3" />
        </div>
          <button id="nextBtn">Selanjutnya</button>
        </div>
      `;
            boxWrapper.insertAdjacentElement("afterend", newSection);

            // Efek smooth fade-in
            setTimeout(() => (newSection.style.opacity = 1), 50);

            // Event tombol selanjutnya
            newSection.querySelector("#nextBtn").addEventListener("click", () => {
                const kriteria = parseInt(document.getElementById("jumlahKriteria").value);
                const alternatif = parseInt(document.getElementById("jumlahAlternatif").value);

                if (!kriteria || !alternatif) {
                    alert("Isi jumlah kriteria dan alternatif terlebih dahulu!");
                    return;
                }

                // Validasi khusus untuk AHP
                if (method === "AHP") {
                    if (kriteria < 2 || alternatif < 2) {
                        alert("Jumlah kriteria dan alternatif minimal 2 untuk metode AHP!");
                        return;
                    }
                    if (kriteria > 10) {
                        alert("Jumlah kriteria maksimal 10 untuk metode AHP (karena keterbatasan Random Index)!");
                        return;
                    }
                    tampilkanFormAHP(kriteria, alternatif, newSection);
                } else {
                    showKriteriaInput(method, kriteria, alternatif, newSection);
                }
            });
        });
    });

    function showKriteriaInput(method, kriteria, alternatif, section) {
        let html = `
      <div class="fade-in">
        <h2>Input Kriteria (${kriteria})</h2>
        <table class="input-table">
          <tr>
            <th>Nama Kriteria</th>
            <th>${method === "WP" ? "Tingkat Preferensi / Bobot" : "Bobot"}</th>
            <th>Tipe (B/C)</th>
          </tr>
    `;

        for (let i = 1; i <= kriteria; i++) {
            html += `
        <tr>
          <td><input type="text" placeholder="C${i}" value="C${i}" required></td>
          <td><input type="number" step="0.01" required></td>
          <td>
            <select required>
              <option value="B">Benefit</option>
              <option value="C">Cost</option>
            </select>
          </td>
        </tr>`;
        }

        html += `
        </table>
        <h2>Input Alternatif (${alternatif})</h2>
        <table class="input-table">
          <tr><th>Nama Alternatif</th></tr>
    `;

        for (let i = 1; i <= alternatif; i++) {
            html += `<tr><td><input type="text" placeholder="A${i}" value="A${i}" required></td></tr>`;
        }

        html += `
        </table>
        <button id="generateTableBtn">Selanjutnya</button>
      </div>
    `;

        section.insertAdjacentHTML("beforeend", html);

        section.querySelector("#generateTableBtn").addEventListener("click", (e) => {
            e.preventDefault();
            showNilaiTable(method, kriteria, alternatif, section);
        });
    }

    function showNilaiTable(method, kriteria, alternatif, section) {
        // Ambil nama kriteria dari input sebelumnya
        const kriteriaTable = section.querySelectorAll("table.input-table")[0];
        const kriteriaInputs = kriteriaTable.querySelectorAll("tr:not(:first-child)");
        const namaKriteria = Array.from(kriteriaInputs).map(row =>
            row.querySelector("input").value || "C"
        );

        // Ambil nama alternatif dari tabel input alternatif sebelumnya
        const alternatifTable = section.querySelectorAll("table.input-table")[1];
        const alternatifInputs = alternatifTable.querySelectorAll("tr:not(:first-child)");
        const namaAlternatif = Array.from(alternatifInputs).map(row =>
            row.querySelector("input").value || "A"
        );

        let html = `
      <div class="fade-in">
        <h2>Masukkan Nilai Alternatif terhadap Kriteria (${method})</h2>
        <table class="input-table">
          <tr>
            <th>Alternatif</th>
    `;

        for (let i = 0; i < kriteria; i++) {
            html += `<th>${namaKriteria[i]}</th>`;
        }
        html += `</tr>`;

        for (let a = 0; a < alternatif; a++) {
            html += `<tr><td>${namaAlternatif[a]}</td>`;
            for (let k = 0; k < kriteria; k++) {
                html += `<td><input type="number" step="0.01" required></td>`;
            }
            html += `</tr>`;
        }

        html += `
        </table>
        <button id="finishBtn">Hitung</button>
      </div>
    `;

        section.insertAdjacentHTML("beforeend", html);

        section.querySelector("#finishBtn").addEventListener("click", () => {
            if (method == "SAW") {
                hitungSAW();
            } else if (method == "WP") {
                hitungWP();
            } else {
                hitungTOPSIS();
            }
        });
    }
});
