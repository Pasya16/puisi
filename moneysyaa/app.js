let transactions = JSON.parse(localStorage.getItem('my_finance_data')) || [];

const $ = (id) => document.getElementById(id);
const form = $('finance-form');
const sheet = $('sheet');
const list = $('transaction-list');
const btnPdf = $('btn-pdf');
const inputNominal = $('nominal');
const inputKet = $('keterangan');
const groupTujuan = $('group-tujuan');
const labelKet = $('label-keterangan');
const hint = $('mode-indicator');
const elGopay = $('saldo-gopay');
const elBni = $('saldo-bni');
const elTotal = $('saldo-total');

let tipe = 'pengeluaran';
let filter = 'semua';

const MODE = {
  pemasukan: { hint: 'Masuk ke saldo GoPay', label: 'Sumber pemasukan', ph: 'Contoh: Uang saku, transfer teman', icon: 'in', sign: '+', fallback: 'Pemasukan' },
  pengeluaran: { hint: 'Dikurangi dari saldo GoPay', label: 'Catatan', ph: 'Contoh: Makan siang, beli kuota', icon: 'out', sign: '\u2212', fallback: 'Pengeluaran' },
  tabung: { hint: 'Dipindah dari GoPay ke tabungan BNI', label: 'Catatan tabungan', ph: 'Contoh: Sisa uang mingguan', icon: 'save', sign: '', fallback: 'Menabung' }
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;

function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.round(number));
}

// Titik ribuan otomatis saat ngetik nominal
inputNominal.addEventListener('input', (e) => {
  const v = e.target.value.replace(/\D/g, '');
  e.target.value = v ? new Intl.NumberFormat('id-ID').format(parseInt(v, 10)) : '';
});

// Ganti jenis transaksi di form
function setTipe(t) {
  tipe = t;
  const m = MODE[t];
  form.dataset.tipe = t;
  document.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', b.dataset.seg === t));
  hint.textContent = m.hint;
  labelKet.textContent = m.label;
  inputKet.placeholder = m.ph;
  groupTujuan.hidden = t !== 'pengeluaran';
}

function openSheet(t) {
  setTipe(t);
  sheet.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => inputNominal.focus(), 60);
}

function closeSheet() {
  sheet.classList.remove('open');
  document.body.style.overflow = '';
  form.reset();
}

// Saldo + simpan ke localStorage
function updateDashboard() {
  let gopay = 0;
  let bni = 0;

  transactions.forEach((item) => {
    const n = Math.round(parseFloat(item.nominal) || 0);
    if (item.tipe === 'pemasukan') gopay += n;
    else if (item.tipe === 'pengeluaran') gopay -= n;
    else if (item.tipe === 'tabung') { gopay -= n; bni += n; }
  });

  elGopay.textContent = formatRupiah(gopay);
  elBni.textContent = formatRupiah(bni);
  elTotal.textContent = formatRupiah(gopay + bni);

  const g = Math.max(gopay, 0);
  const b = Math.max(bni, 0);
  const sum = g + b;
  $('bar-gopay').style.width = sum ? (g / sum) * 100 + '%' : '0';
  $('bar-bni').style.width = sum ? (b / sum) * 100 + '%' : '0';

  renderList();
  localStorage.setItem('my_finance_data', JSON.stringify(transactions));
}

// Riwayat, dikelompokkan per tanggal
function renderList() {
  const rows = transactions
    .map((item, i) => ({ item, i }))
    .filter((r) => filter === 'semua' || r.item.tipe === filter)
    .reverse();

  if (!rows.length) {
    list.innerHTML = `<p class="empty">${transactions.length ? 'Belum ada transaksi di kategori ini.' : 'Belum ada transaksi. Tap tombol + untuk mencatat yang pertama.'}</p>`;
    return;
  }

  let last = '';
  list.innerHTML = rows.map(({ item, i }) => {
    const m = MODE[item.tipe] || MODE.pengeluaran;
    const head = item.tanggal !== last ? `<h3 class="day">${esc(item.tanggal)}</h3>` : '';
    last = item.tanggal;
    return `${head}
      <div class="tx">
        <span class="ic ic-${item.tipe}">${icon(m.icon)}</span>
        <div class="tx-main"><strong>${esc(item.keterangan)}</strong><small>${esc(item.tujuan)}</small></div>
        <div class="tx-end">
          <span class="amt amt-${item.tipe}">${m.sign}${formatRupiah(item.nominal)}</span>
          <button type="button" class="del" data-del="${i}" aria-label="Hapus transaksi">${icon('trash')}</button>
        </div>
      </div>`;
  }).join('');
}

// Simpan transaksi
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nominal = Math.round(parseFloat(inputNominal.value.replace(/\./g, '')));
  if (!nominal || isNaN(nominal)) {
    alert('Masukkan nominal angka yang valid!');
    inputNominal.focus();
    return;
  }

  let tujuan = $('tujuan').value;
  if (tipe === 'pemasukan') tujuan = 'Top-Up GoPay';
  else if (tipe === 'tabung') tujuan = 'Bank BNI (Tabungan)';

  const keterangan = inputKet.value.trim() || MODE[tipe].fallback;
  const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  transactions.push({ tanggal, tipe, nominal, tujuan, keterangan });
  closeSheet();
  updateDashboard();
});

// Semua klik lewat satu listener
document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) return openSheet(open.dataset.open);

  if (e.target.closest('[data-close]')) return closeSheet();

  const seg = e.target.closest('[data-seg]');
  if (seg) return setTipe(seg.dataset.seg);

  const chip = e.target.closest('[data-filter]');
  if (chip) {
    filter = chip.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((c) => c.classList.toggle('on', c === chip));
    return renderList();
  }

  const del = e.target.closest('[data-del]');
  if (del && confirm('Hapus transaksi ini?')) {
    transactions.splice(Number(del.dataset.del), 1);
    updateDashboard();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sheet.classList.contains('open')) closeSheet();
});

// Export PDF
btnPdf.addEventListener('click', () => {
  if (transactions.length === 0) {
    alert('Belum ada data transaksi untuk dicetak!');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Laporan Catatan Keuangan - Moneysyaa', 14, 15);
  doc.setFontSize(10);
  doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID')}`, 14, 22);
  doc.text(`Saldo GoPay: ${elGopay.textContent} | Tabungan BNI: ${elBni.textContent}`, 14, 28);

  doc.autoTable({
    startY: 34,
    head: [['Tanggal', 'Tipe', 'Penerima / Media', 'Keterangan', 'Nominal']],
    body: transactions.map((t) => [t.tanggal, t.tipe.toUpperCase(), t.tujuan, t.keterangan, formatRupiah(t.nominal)]),
    theme: 'striped',
    headStyles: { fillColor: [240, 230, 245], textColor: [61, 64, 91] }
  });

  doc.save(`Laporan-Moneysyaa-${Date.now()}.pdf`);
});

// Inisialisasi
setTipe('pengeluaran');
updateDashboard();