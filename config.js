/* ==========================================================================
   Konfigurasi Utama Website (Single Source of Truth)
   Ubah data di file ini untuk mengganti brand, harga, lapangan, jadwal,
   add-ons, kontak, dan FAQ tanpa perlu mengedit banyak file.
   ========================================================================== */

window.SITE_CONFIG = {
  brand: {
    name: 'VielS',
    bookingPrefix: 'VLS',
    tagline:
      'Sewa lapangan badminton modern dengan jadwal transparan dan pemesanan instan. Booking cepat, langsung main.',
    copyrightYear: 2026,
  },

  contact: {
    email: 'booking@viels.app',
    whatsappNumber: '6281234567890', // Format internasional tanpa "+" atau spasi
    whatsappDisplay: '0812-3456-7890',
    instagram: '@viels.badminton',
    address: 'Jl. Olahraga No. 18, Jakarta',
    mapsUrl: 'https://maps.google.com/?q=Jakarta',
  },

  hours: {
    weekdayOpen: 8,
    weekdayClose: 22, // Slot terakhir 22:00 - 23:00
    weekendOpen: 7,
    weekendClose: 22,
    scheduleRows: [
      { label: 'Senin – Jumat', value: '08:00 – 23:00' },
      { label: 'Sabtu – Minggu', value: '07:00 – 23:00' },
      { label: 'Hari Libur', value: 'Tetap Buka' },
    ],
  },

  courts: [
    {
      id: 'court-1',
      number: '01',
      name: 'Court 1 — Arena A',
      shortLabel: 'Court 1 — Arena A',
      tag: 'Favorit',
      featured: false,
      image: '', // Isi path/URL foto asli jika sudah ada, contoh: 'images/court-1.jpg'
      dayRate: 55000,
      primeRate: 75000,
      description:
        'Lapangan utama dekat pintu masuk dengan jarak ruang gerak belakang yang lega.',
      specs: [
        'Karpet vinyl anti-slip 4.5mm (BWF)',
        'Lampu LED 1000 lux anti-silau',
        'Sirkulasi udara & kipas industri',
      ],
    },
    {
      id: 'court-2',
      number: '02',
      name: 'Court 2 — Arena B',
      shortLabel: 'Court 2 — Arena B',
      tag: 'Populer',
      featured: false,
      image: '',
      dayRate: 55000,
      primeRate: 75000,
      description:
        'Posisi tengah yang ideal untuk sesi mabar rutin atau latihan sparing ganda.',
      specs: [
        'Karpet vinyl anti-slip 4.5mm (BWF)',
        'Lampu LED 1000 lux anti-silau',
        'Bangku tunggu tepi lapangan',
      ],
    },
    {
      id: 'court-3',
      number: '03',
      name: 'Court 3 — VIP AC',
      shortLabel: 'Court 3 — VIP AC',
      tag: 'VIP AC',
      featured: true,
      image: '',
      dayRate: 80000,
      primeRate: 100000,
      description:
        'Ruang privat ber-AC dengan peredam suara dan area duduk nyaman untuk tim & event.',
      specs: [
        'Karpet vinyl pro 5mm + AC full',
        'Loker pribadi & meja skoring',
        'Ruang duduk nyaman hingga 12 orang',
      ],
    },
  ],

  pricingPlans: [
    {
      id: 'siang',
      name: 'Reguler Siang',
      meta: 'Senin – Jumat • 08:00 – 17:00',
      priceLabel: 'Rp 55.000',
      unit: '/ jam',
      featured: false,
      badge: '',
      ctaLabel: 'Pesan Slot Siang',
      actionType: 'schedule', // 'schedule' | 'package'
      targetCourt: 'court-1',
      packagePrice: 55000,
      specs: [
        'Berlaku untuk Court 1 & Court 2',
        'Court 3 VIP AC: Rp 80.000 / jam',
        'Termasuk lampu LED & ruang ganti',
        'Parkir motor & mobil gratis',
      ],
    },
    {
      id: 'malam',
      name: 'Malam & Akhir Pekan',
      meta: '17:00 – 23:00 • Sabtu & Minggu',
      priceLabel: 'Rp 75.000',
      unit: '/ jam',
      featured: true,
      badge: 'Paling Ramai',
      ctaLabel: 'Pesan Slot Malam',
      actionType: 'schedule',
      targetCourt: 'court-1',
      packagePrice: 75000,
      specs: [
        'Berlaku untuk Court 1 & Court 2',
        'Court 3 VIP AC: Rp 100.000 / jam',
        'Gratis isi ulang air minum',
        'Cocok untuk mabar & sparring tim',
      ],
    },
    {
      id: 'member',
      name: 'Member Bulanan',
      meta: '4× Sesi / Bulan • 2 Jam per Sesi',
      priceLabel: 'Rp 480.000',
      unit: '/ bulan',
      featured: false,
      badge: '',
      ctaLabel: 'Daftar Member',
      actionType: 'package',
      targetCourt: 'court-1',
      packagePrice: 480000,
      specs: [
        'Hemat hingga 20% dari tarif normal',
        'Prioritas kunci jadwal tetap mingguan',
        'Gratis pinjam 2 raket standar',
        'Fleksibel reschedule H-1',
      ],
    },
  ],

  addons: [
    { id: 'racket', name: 'Sewa Raket', unitLabel: '/ sesi', price: 15000 },
    { id: 'cock-slop', name: 'Shuttlecock (1 slop)', unitLabel: '', price: 110000 },
    { id: 'cock-pcs', name: 'Shuttlecock (satuan)', unitLabel: '/ pcs', price: 12000 },
    { id: 'towel-locker', name: 'Handuk & Loker VIP', unitLabel: '', price: 10000 },
  ],

  paymentMethods: [
    { id: 'qris', label: 'QRIS' },
    { id: 'transfer', label: 'Transfer Bank' },
    { id: 'venue', label: 'Bayar di Tempat' },
  ],

  faqs: [
    {
      question: 'Bagaimana cara konfirmasi pembayaran setelah booking?',
      answer:
        'Setelah kamu mengisi form booking, sistem akan membuat kode booking unik. Tekan tombol Kirim ke WhatsApp untuk mengonfirmasi jadwal serta mendapatkan detail pembayaran QRIS atau transfer bank dari admin.',
    },
    {
      question: 'Apakah jadwal yang sudah dipesan bisa di-reschedule?',
      answer:
        'Bisa. Permintaan pindah jadwal dapat diajukan maksimal H-1 sebelum waktu bermain selama slot pengganti masih tersedia.',
    },
    {
      question: 'Apa ketentuan sepatu dan perlengkapan di lapangan?',
      answer:
        'Semua pemain wajib menggunakan sepatu olahraga dengan sol karet (non-marking) agar permukaan karpet vinyl tetap aman dan tidak licin. Raket dan shuttlecock juga bisa disewa atau dibeli di kasir.',
    },
    {
      question: 'Bagaimana jika saya terlambat datang saat jadwal sudah mulai?',
      answer:
        'Durasi bermain tetap dihitung sesuai jam slot yang telah dipesan dan tidak dapat digeser jika slot berikutnya sudah terisi oleh pemesan lain.',
    },
  ],
};
