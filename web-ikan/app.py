from flask import Flask, render_template

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('home.html')

@app.route('/ikan')
def daftar_ikan():
    data_ikan = [
        {
            'nama': 'Ikan Koi',
            'nama_ilmiah': 'Cyprinus rubrofuscus',
            'habitat': 'Kolam buatan',
            'kategori': 'Ikan Hias',
            'asal': 'Jepang',
            'ukuran': 'Hingga 90 cm',
            'berat': 'Hingga 10 kg',
            'umur': '15-25 tahun',
            'makanan': 'Pelet ikan, tumbuhan air',
            'karakteristik': 'Warna cerah, jinak, dan hidup bergerombol',
            'deskripsi': 'Ikan koi populer sebagai ikan hias yang dipercaya membawa keberuntungan.',
            'gambar': 'koi.jpeg'
        },
        {
            'nama': 'Ikan Cupang',
            'nama_ilmiah': 'Betta splendens',
            'habitat': 'Perairan dangkal dan tenang',
            'kategori': 'Ikan Hias',
            'asal': 'Asia Tenggara',
            'ukuran': '5–7 cm',
            'berat': 'Hingga 3 gram',
            'umur': '2-3 tahun',
            'makanan': 'Larva serangga, cacing kecil',
            'karakteristik': 'Agresif terhadap sesama jantan, sirip berwarna mencolok',
            'deskripsi': 'Ikan cupang dikenal karena warnanya yang indah dan karakternya yang kuat.',
            'gambar': 'cupang.jpg'
        },
        {
            'nama': 'Ikan Arwana',
            'nama_ilmiah': 'Scleropages formosus',
            'habitat': 'Sungai besar dan danau tropis',
            'kategori': 'Ikan Hias',
            'asal': 'Asia Tenggara',
            'ukuran': 'Hingga 90 cm',
            'berat': 'Hingga 5 kg',
            'umur': '10-15 tahun',
            'makanan': 'Ikan kecil, udang, serangga',
            'karakteristik': 'Tubuh panjang, sisik mengkilap, berenang elegan',
            'deskripsi': 'Arwana dianggap simbol keberuntungan dan sering dipelihara dalam akuarium besar.',
            'gambar': 'arwana.jpg'
        },
        {
            'nama': 'Ikan Lele',
            'nama_ilmiah': 'Clarias batrachus',
            'habitat': 'Sungai berlumpur dan kolam',
            'kategori': 'Ikan Konsumsi',
            'asal': 'Asia',
            'ukuran': '30–50 cm',
            'berat': 'Hingga 1 kg',
            'umur': '3-4 tahun',
            'makanan': 'Pelet, cacing, sisa organik',
            'karakteristik': 'Berkumis panjang, tahan hidup di air minim oksigen',
            'deskripsi': 'Lele mudah dibudidayakan dan menjadi bahan pangan populer di Indonesia.',
            'gambar': 'lele.jpeg'
        },
        {
            'nama': 'Ikan Nila',
            'nama_ilmiah': 'Oreochromis niloticus',
            'habitat': 'Danau, sungai, tambak air tawar',
            'kategori': 'Ikan Konsumsi',
            'asal': 'Afrika',
            'ukuran': '30–60 cm',
            'berat': '1–2 kg',
            'umur': '5–7 tahun',
            'makanan': 'Tumbuhan air, pelet',
            'karakteristik': 'Cepat berkembang biak, daging putih dan lembut',
            'deskripsi': 'Nila menjadi salah satu ikan konsumsi yang paling banyak dibudidayakan.',
            'gambar': 'nila.jpeg'
        },
        {
            'nama': 'Ikan Mas',
            'nama_ilmiah': 'Cyprinus carpio',
            'habitat': 'Kolam dan sungai air tawar',
            'kategori': 'Ikan Konsumsi',
            'asal': 'Eropa dan Asia',
            'ukuran': '35–70 cm',
            'berat': '1–4 kg',
            'umur': '20 tahun',
            'makanan': 'Pelet, ganggang, serangga air',
            'karakteristik': 'Tubuh gemuk, sisik keemasan',
            'deskripsi': 'Ikan mas sering digunakan dalam upacara adat dan juga dikonsumsi.',
            'gambar': 'mas.jpg'
        },
        {
            'nama': 'Ikan Guppy',
            'nama_ilmiah': 'Poecilia reticulata',
            'habitat': 'Air tawar tropis',
            'kategori': 'Ikan Hias',
            'asal': 'Amerika Selatan',
            'ukuran': '2–5 cm',
            'berat': '1–2 gram',
            'umur': '1–2 tahun',
            'makanan': 'Mikroorganisme, pelet kecil',
            'karakteristik': 'Ekor besar berwarna-warni, aktif bergerak',
            'deskripsi': 'Ikan guppy cocok untuk pemula karena perawatannya mudah dan murah.',
            'gambar': 'guppy.jpg'
        },
        {
            'nama': 'Ikan Louhan',
            'nama_ilmiah': 'Hybrid Flowerhorn',
            'habitat': 'Akuarium air tawar',
            'kategori': 'Ikan Hias',
            'asal': 'Persilangan buatan (Asia)',
            'ukuran': '30–40 cm',
            'berat': '1–2 kg',
            'umur': '8–10 tahun',
            'makanan': 'Pelet khusus, jangkrik, udang kering',
            'karakteristik': 'Benjolan besar di kepala, warna mencolok, agresif',
            'deskripsi': 'Louhan sering dijadikan simbol keberuntungan karena bentuk uniknya.',
            'gambar': 'louhan.jpeg'
        },
        {
            'nama': 'Ikan Patin',
            'nama_ilmiah': 'Pangasius hypophthalmus',
            'habitat': 'Sungai besar dan kolam budidaya',
            'kategori': 'Ikan Konsumsi',
            'asal': 'Asia Tenggara',
            'ukuran': '60–120 cm',
            'berat': '2–6 kg',
            'umur': '5–8 tahun',
            'makanan': 'Pelet, sisa makanan, tumbuhan air',
            'karakteristik': 'Tubuh licin, tanpa sisik, warna abu keperakan',
            'deskripsi': 'Patin dikenal dengan dagingnya yang lembut dan gurih.',
            'gambar': 'patin.jpeg'
        }
    ]
    return render_template('ikan.html', ikan=data_ikan)
@app.route('/tips')
def tips():
    return render_template('tips.html')

if __name__ == '__main__':
    app.run(debug=True)
