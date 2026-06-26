const steps = {
    saw: [
        "1. Normalisasi setiap nilai kriteria.",
        "2. Kalikan setiap nilai dengan bobot kriteria.",
        "3. Jumlahkan seluruh hasil perkalian untuk setiap alternatif.",
        "4. Pilih alternatif dengan nilai total tertinggi."
    ],
    wp: [
        "1. Hitung nilai vektor S untuk setiap alternatif.",
        "2. Kalikan semua nilai kriteria yang telah dipangkatkan dengan bobotnya.",
        "3. Hitung vektor V dengan membagi nilai S setiap alternatif dengan total seluruh S.",
        "4. Pilih alternatif dengan nilai V terbesar."
    ],
    topsis: [
        "1. Normalisasi matriks keputusan.",
        "2. Kalikan dengan bobot masing-masing kriteria.",
        "3. Tentukan solusi ideal positif dan negatif.",
        "4. Hitung jarak setiap alternatif terhadap solusi ideal.",
        "5. Hitung nilai preferensi dan pilih yang tertinggi."
    ],
    ahp: [
        "1. Buat matriks perbandingan berpasangan antar kriteria.",
        "2. Hitung nilai eigen dan normalisasi bobot kriteria.",
        "3. Uji konsistensi (CI dan CR).",
        "4. Jika konsisten, gunakan bobot untuk pengambilan keputusan."
    ]
};

const cards = document.querySelectorAll(".card");

cards.forEach(card => {
    card.addEventListener("click", () => {
        const method = card.dataset.method;

        const oldSteps = card.querySelector(".steps");
        if (oldSteps) {
            oldSteps.remove();
            return;
        }

        document.querySelectorAll(".steps").forEach(s => s.remove());

        const stepList = document.createElement("div");
        stepList.classList.add("steps");
        stepList.innerHTML = `
        <h3>Langkah-langkah ${method.toUpperCase()}</h3>
        <ul>${steps[method].map(s => `<li>${s}</li>`).join("")}</ul>
      `;
        card.appendChild(stepList);
    });
});

