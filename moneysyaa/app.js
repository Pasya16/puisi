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
const groupAkun = $('group-akun');
const labelAkun = $('label-akun');
const elGopay = $('saldo-gopay');
const elBni = $('saldo-bni');
const elTotal = $('saldo-total');

let tipe = 'pengeluaran';
let akun = 'gopay';
let filter = 'semua';
let chartMode = 'aset';

const MODE = {
  pemasukan: { hint: 'Menambah saldo akun yang dipilih', label: 'Sumber pemasukan', ph: 'Contoh: Uang saku, transfer teman', icon: 'in', sign: '+', fallback: 'Pemasukan' },
  pengeluaran: { hint: 'Mengurangi saldo akun yang dipilih', label: 'Catatan', ph: 'Contoh: Makan siang, beli kuota', icon: 'out', sign: '\u2212', fallback: 'Pengeluaran' },
  tabung: { hint: 'Dipindah dari GoPay ke tabungan BNI', label: 'Catatan', ph: 'Contoh: Sisa uang mingguan', icon: 'save', sign: '', fallback: 'Menabung' },
  tarik: { hint: '', label: 'Catatan', ph: 'Contoh: Uang jajan habis', icon: 'swap', sign: '', fallback: 'Tarik tabungan' }
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;

function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.round(number));
}

function formatRingkas(number) {
  const n = Math.round(number);
  if (n >= 1_000_000) return 'Rp' + (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'jt';
  if (n >= 1_000) return 'Rp' + Math.round(n / 1_000) + 'rb';
  return 'Rp' + n;
}

inputNominal.addEventListener('input', (e) => {
  const v = e.target.value.replace(/\D/g, '');
  e.target.value = v ? new Intl.NumberFormat('id-ID').format(parseInt(v, 10)) : '';
});

function refreshAkun() {
  document.querySelectorAll('[data-akun]').forEach((b) => b.classList.toggle('on', b.dataset.akun === akun));
  labelAkun.textContent = tipe === 'pemasukan' ? 'Masuk ke' : tipe === 'pengeluaran' ? 'Dibayar dari' : 'Ambil dari';
  hint.textContent = tipe === 'tabung'
    ? (akun === 'bni' ? 'Dipindah dari tabungan BNI ke GoPay' : 'Dipindah dari GoPay ke tabungan BNI')
    : MODE[tipe].hint;
}

function setTipe(t) {
  tipe = t;
  const m = MODE[t];
  form.dataset.tipe = t;
  document.querySelectorAll('[data-seg]').forEach((b) => b.classList.toggle('on', b.dataset.seg === t));
  labelKet.textContent = m.label;
  inputKet.placeholder = m.ph;
  groupTujuan.hidden = t !== 'pengeluaran';
  refreshAkun();
}

function openSheet(t) {
  akun = 'gopay';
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

function getBalances() {
  const b = { gopay: 0, bni: 0 };
  transactions.forEach((item) => {
    const n = Math.round(parseFloat(item.nominal) || 0);
    const a = item.akun === 'bni' ? 'bni' : 'gopay';
    if (item.tipe === 'pemasukan') b[a] += n;
    else if (item.tipe === 'pengeluaran') b[a] -= n;
    else if (item.tipe === 'tabung') { b.gopay -= n; b.bni += n; }
    else if (item.tipe === 'tarik') { b.bni -= n; b.gopay += n; }
  });
  return b;
}

function renderDonut() {
  const ring = $('donut-ring');
  const subEl = $('donut-sub');
  const valEl = $('donut-val');
  const legendEl = $('donut-legend');
  if (!ring || !subEl || !valEl || !legendEl) return;

  let slices = [];
  let centerLabel = '';
  let centerVal = 0;

  if (chartMode === 'aset') {
    const { gopay, bni } = getBalances();
    const g = Math.max(gopay, 0);
    const b = Math.max(bni, 0);
    centerLabel = 'Total aset';
    centerVal = g + b;
    if (g > 0) slices.push({ name: 'GoPay', value: g, color: '#10B981', grad: ['#6EE7B7', '#059669'] });
    if (b > 0) slices.push({ name: 'Tabungan BNI', value: b, color: '#3E6AE1', grad: ['#93C5FD', '#2563EB'] });
  } else if (chartMode === 'arus') {
    let totalIn = 0;
    let totalOut = 0;
    transactions.forEach((t) => {
      const n = Math.round(parseFloat(t.nominal) || 0);
      if (t.tipe === 'pemasukan') totalIn += n;
      else if (t.tipe === 'pengeluaran') totalOut += n;
    });
    centerLabel = 'Arus kas';
    centerVal = totalIn + totalOut;
    if (totalIn > 0) slices.push({ name: 'Pemasukan', value: totalIn, color: '#0E9F6E', grad: ['#6EE7B7', '#059669'] });
    if (totalOut > 0) slices.push({ name: 'Pengeluaran', value: totalOut, color: '#E5484D', grad: ['#FDA4AF', '#E11D48'] });
  } else if (chartMode === 'metode') {
    const palette = [
      { color: '#3E6AE1', grad: ['#93C5FD', '#2563EB'] },
      { color: '#10B981', grad: ['#6EE7B7', '#059669'] },
      { color: '#E0A83E', grad: ['#FDE68A', '#D97706'] },
      { color: '#7C5DFA', grad: ['#C4B5FD', '#6D28D9'] },
      { color: '#E5484D', grad: ['#FDA4AF', '#E11D48'] }
    ];
    const map = {};
    let totalOut = 0;
    transactions.forEach((t) => {
      if (t.tipe === 'pengeluaran') {
        const n = Math.round(parseFloat(t.nominal) || 0);
        const key = (t.tujuan || 'Lainnya').split(' (')[0];
        map[key] = (map[key] || 0) + n;
        totalOut += n;
      }
    });
    centerLabel = 'Total keluar';
    centerVal = totalOut;
    slices = Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value,
        color: palette[idx % palette.length].color,
        grad: palette[idx % palette.length].grad
      }));
  }

  subEl.textContent = centerLabel;
  valEl.textContent = formatRingkas(centerVal);

  const total = slices.reduce((acc, s) => acc + s.value, 0);
  if (!total) {
    ring.style.backgroundImage = 'none';
    ring.style.backgroundColor = '#EEF2F8';
    legendEl.innerHTML = `<p class="donut-empty">Belum ada data transaksi.</p>`;
    return;
  }

  // Susun gradasi melingkar di setiap irisan segmen
  let currentDeg = 0;
  const stops = slices.map((s) => {
    const deg = (s.value / total) * 360;
    const start = currentDeg.toFixed(2);
    const mid = (currentDeg + deg * 0.5).toFixed(2);
    currentDeg += deg;
    const end = currentDeg.toFixed(2);
    return `${s.grad[0]} ${start}deg, ${s.grad[1]} ${mid}deg ${end}deg`;
  });
  ring.style.backgroundImage = `conic-gradient(from -90deg, ${stops.join(', ')})`;

  legendEl.innerHTML = slices.map((s) => {
    const pct = Math.round((s.value / total) * 100);
    return `
      <div class="donut-row">
        <div class="donut-name">
          <i class="dot" style="background:linear-gradient(135deg, ${s.grad[0]}, ${s.grad[1]})"></i>
          <span>${esc(s.name)}</span>
        </div>
        <div class="donut-num">
          <strong>${pct}%</strong>
          <small>${formatRingkas(s.value)}</small>
        </div>
      </div>`;
  }).join('');
}

function updateDashboard() {
  const { gopay, bni } = getBalances();

  elGopay.textContent = formatRupiah(gopay);
  elBni.textContent = formatRupiah(bni);
  elTotal.textContent = formatRupiah(gopay + bni);

  const g = Math.max(gopay, 0);
  const b = Math.max(bni, 0);
  const sum = g + b;
  $('bar-gopay').style.width = sum ? (g / sum) * 100 + '%' : '0';
  $('bar-bni').style.width = sum ? (b / sum) * 100 + '%' : '0';

  renderDonut();
  renderList();
  localStorage.setItem('my_finance_data', JSON.stringify(transactions));
}

function renderList() {
  const rows = transactions
    .map((item, i) => ({ item, i }))
    .filter((r) => filter === 'semua' || (filter === 'transfer' ? r.item.tipe === 'tabung' || r.item.tipe === 'tarik' : r.item.tipe === filter))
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
        <div class="tx-main"><strong>${esc(item.keterangan)}</strong><small>${esc(item.tujuan)}${item.tipe === 'pengeluaran' && item.akun === 'bni' ? ' - dari BNI' : ''}</small></div>
        <div class="tx-end">
          <span class="amt amt-${item.tipe}">${m.sign}${formatRupiah(item.nominal)}</span>
          <button type="button" class="del" data-del="${i}" aria-label="Hapus transaksi">${icon('trash')}</button>
        </div>
      </div>`;
  }).join('');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const nominal = Math.round(parseFloat(inputNominal.value.replace(/\./g, '')));
  if (!nominal || isNaN(nominal)) {
    alert('Masukkan nominal angka yang valid!');
    inputNominal.focus();
    return;
  }

  const jenis = tipe === 'tabung' && akun === 'bni' ? 'tarik' : tipe;

  if (jenis !== 'pemasukan') {
    const saldo = getBalances()[akun];
    if (nominal > saldo) {
      alert(`Saldo ${akun === 'bni' ? 'Tabungan BNI' : 'GoPay'} tidak cukup. Saldo sekarang ${formatRupiah(saldo)}.`);
      return;
    }
  }

  let tujuan = $('tujuan').value;
  if (jenis === 'pemasukan') tujuan = akun === 'bni' ? 'Tabungan BNI' : 'Top-Up GoPay';
  else if (jenis === 'tabung') tujuan = 'Bank BNI (Tabungan)';
  else if (jenis === 'tarik') tujuan = 'Ke GoPay';

  const keterangan = inputKet.value.trim() || MODE[jenis].fallback;
  const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  transactions.push({ tanggal, tipe: jenis, akun, nominal, tujuan, keterangan });
  closeSheet();
  updateDashboard();
});

document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) return openSheet(open.dataset.open);

  if (e.target.closest('[data-close]')) return closeSheet();

  const seg = e.target.closest('[data-seg]');
  if (seg) return setTipe(seg.dataset.seg);

  const ak = e.target.closest('[data-akun]');
  if (ak) { akun = ak.dataset.akun; return refreshAkun(); }

  const cTab = e.target.closest('[data-chart]');
  if (cTab) {
    chartMode = cTab.dataset.chart;
    document.querySelectorAll('[data-chart]').forEach((b) => b.classList.toggle('on', b === cTab));
    return renderDonut();
  }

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

btnPdf.addEventListener('click', () => {
  if (transactions.length === 0) {
    alert('Belum ada data transaksi untuk dicetak!');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;

  const C = {
    navy: [18, 35, 61],
    navyLight: [27, 58, 99],
    blue: [62, 106, 225],
    zebra: [247, 249, 252],
    line: [228, 233, 242],
    ink: [14, 26, 43],
    muted: [107, 119, 140],
    in: [14, 159, 110],
    out: [229, 72, 77]
  };

  doc.setFillColor(...C.navy);
  doc.rect(0, 0, pageW, 34, 'F');
  doc.setFillColor(...C.blue);
  doc.rect(0, 34, pageW, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('Moneysyaa', margin, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(205, 218, 240);
  doc.text('Laporan Riwayat & Ringkasan Keuangan Pribadi', margin, 22);

  const tglCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  doc.setFontSize(8.5);
  doc.text(`Dicetak: ${tglCetak}`, pageW - margin, 15, { align: 'right' });
  doc.text(`Total ${transactions.length} transaksi`, pageW - margin, 22, { align: 'right' });

  const { gopay, bni } = getBalances();
  const cards = [
    { label: 'TOTAL ASET', val: formatRupiah(gopay + bni), accent: C.navy },
    { label: 'SALDO GOPAY', val: formatRupiah(gopay), accent: C.in },
    { label: 'TABUNGAN BNI', val: formatRupiah(bni), accent: C.blue }
  ];

  const cardY = 42;
  const gap = 4;
  const cardW = (pageW - margin * 2 - gap * 2) / 3;
  const cardH = 20;

  cards.forEach((c, idx) => {
    const x = margin + idx * (cardW + gap);
    doc.setFillColor(...C.zebra);
    doc.setDrawColor(...C.line);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, cardY, cardW, cardH, 2.5, 2.5, 'FD');

    doc.setFillColor(...c.accent);
    doc.roundedRect(x, cardY, 1.8, cardH, 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...C.muted);
    doc.text(c.label, x + 5, cardY + 7);

    doc.setFontSize(11);
    doc.setTextColor(...C.ink);
    doc.text(c.val, x + 5, cardY + 15);
  });

  const labelTipe = {
    pemasukan: 'Pemasukan',
    pengeluaran: 'Pengeluaran',
    tabung: 'Tabung',
    tarik: 'Tarik'
  };

  const rows = transactions.map((t, idx) => {
    const sumber = t.akun === 'bni' ? 'BNI' : 'GoPay';
    const media = t.tipe === 'pengeluaran' ? `${t.tujuan} (${sumber})` : t.tujuan;
    const prefix = t.tipe === 'pemasukan' ? '+' : t.tipe === 'pengeluaran' ? '-' : '';
    return [
      idx + 1,
      t.tanggal,
      labelTipe[t.tipe] || t.tipe,
      media,
      t.keterangan,
      `${prefix}${formatRupiah(t.nominal)}`
    ];
  });

  doc.autoTable({
    startY: 69,
    margin: { left: margin, right: margin, bottom: 18 },
    head: [['No', 'Tanggal', 'Tipe', 'Media / Akun', 'Keterangan', 'Nominal']],
    body: rows,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.5,
      cellPadding: { top: 3.2, right: 2.8, bottom: 3.2, left: 2.8 },
      textColor: C.ink,
      lineColor: C.line,
      lineWidth: 0.25,
      valign: 'middle'
    },
    headStyles: {
      fillColor: C.navyLight,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left'
    },
    alternateRowStyles: {
      fillColor: C.zebra
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 12 },
      1: { cellWidth: 25 },
      2: { cellWidth: 27, fontStyle: 'bold' },
      3: { cellWidth: 38 },
      4: { cellWidth: 'auto' },
      5: { halign: 'right', cellWidth: 32, fontStyle: 'bold' }
    },
    didParseCell(data) {
      if (data.section === 'head' && data.column.index === 5) {
        data.cell.styles.halign = 'right';
      }
      if (data.section === 'head' && data.column.index === 0) {
        data.cell.styles.halign = 'center';
      }
      if (data.section === 'body' && (data.column.index === 2 || data.column.index === 5)) {
        const tipeRow = transactions[data.row.index]?.tipe;
        if (tipeRow === 'pemasukan') data.cell.styles.textColor = C.in;
        else if (tipeRow === 'pengeluaran') data.cell.styles.textColor = C.out;
        else data.cell.styles.textColor = C.blue;
      }
    },
    didDrawPage() {
      const pageNum = doc.internal.getCurrentPageInfo().pageNumber;
      doc.setDrawColor(...C.line);
      doc.setLineWidth(0.3);
      doc.line(margin, pageH - 12, pageW - margin, pageH - 12);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...C.muted);
      doc.text('Moneysyaa - Personal Finance Report', margin, pageH - 7);
      doc.text(`Halaman ${pageNum}`, pageW - margin, pageH - 7, { align: 'right' });
    }
  });

  const fileDate = new Date().toISOString().slice(0, 10);
  doc.save(`Laporan-Moneysyaa-${fileDate}.pdf`);
});

setTipe('pengeluaran');
updateDashboard();