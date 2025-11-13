'use client'
import * as React from 'react'

/* ================== Tipler ================== */
type CatalogKey = 'switch' | 'motion' | 'bulb' | 'hub' | 'siren' | 'panel'

type CatalogItem = {
  id: CatalogKey
  name: string
  unit: 'adet'
  unitPrice: number
  oneTime?: boolean // daire başı sabit kalem
  brand?: string
  productCode?: string
  warrantyMonths?: number
}

type Room = {
  id: string
  name: string
  qty: { switch: number; motion: number; bulb: number }
}

type ClientInfo = {
  customer: string
  project: string
  address: string
  quoteNo: string
  date: string
  notes: string
  logoUrl?: string
}

/* ================== Varsayılanlar ================== */
const DEFAULT_KDV = 20
const DEFAULT_MARGIN = 15
const DEFAULT_DISCOUNT = 0

const DEFAULT_CATALOG: CatalogItem[] = [
  {
    id: 'switch',
    name: 'Akıllı Anahtar / Röle',
    unit: 'adet',
    unitPrice: 650,
    brand: 'Ediz',
    productCode: 'EDZ-SW1',
    warrantyMonths: 24,
  },
  {
    id: 'motion',
    name: 'Hareket Sensörü',
    unit: 'adet',
    unitPrice: 480,
    brand: 'Ediz',
    productCode: 'EDZ-MS1',
    warrantyMonths: 24,
  },
  {
    id: 'bulb',
    name: 'Akıllı Lamba / Driver',
    unit: 'adet',
    unitPrice: 360,
    brand: 'Ediz',
    productCode: 'EDZ-LB1',
    warrantyMonths: 24,
  },
  {
    id: 'hub',
    name: 'Zigbee Hub / Gateway',
    unit: 'adet',
    unitPrice: 1450,
    oneTime: true,
    brand: 'Ediz',
    productCode: 'EDZ-HUB1',
    warrantyMonths: 24,
  },
  {
    id: 'siren',
    name: 'Sirene (Alarm)',
    unit: 'adet',
    unitPrice: 980,
    oneTime: true,
    brand: 'Ediz',
    productCode: 'EDZ-SRN1',
    warrantyMonths: 24,
  },
  {
    id: 'panel',
    name: "Duvar Paneli (7'')",
    unit: 'adet',
    unitPrice: 3650,
    oneTime: true,
    brand: 'Ediz',
    productCode: 'EDZ-PNL7',
    warrantyMonths: 24,
  },
]

/* Ürün/Modül açıklamaları (Word çıktısındaki “Açıklama” sütunu) */
const ITEM_DESC: Record<CatalogKey, string> = {
  switch: 'Aydınlatma kontrolü (akıllı anahtar/röle)',
  motion: 'Hareket algılama (otomasyon/tetikleme)',
  bulb: 'Akıllı aydınlatma (ampul/driver)',
  hub: 'Merkezi Zigbee ağ geçidi (daire başı)',
  siren: 'Güvenlik/Alarm sireni (daire başı)',
  panel: "Duvar kontrol paneli 7'' (daire başı)",
}

/* ================== Yardımcılar ================== */
function currency(n: number) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n)
}

function useLocalState<T>(key: string, initial: T) {
  const [v, setV] = React.useState<T>(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(key) : null
    return raw ? (JSON.parse(raw) as T) : initial
  })
  React.useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(v))
  }, [key, v])
  return [v, setV] as const
}

/* ================== Sayfa ================== */
export default function QuotePage() {
  // Admin fiyat katalog ve odalar
  const [catalog, setCatalog] = useLocalState<CatalogItem[]>('q_catalog_word_v2', DEFAULT_CATALOG)
  const [rooms, setRooms] = useLocalState<Room[]>('q_rooms_word_v2', [
    { id: crypto.randomUUID(), name: 'Koridor', qty: { switch: 1, motion: 1, bulb: 1 } },
    { id: crypto.randomUUID(), name: 'Banyo', qty: { switch: 1, motion: 0, bulb: 1 } },
    { id: crypto.randomUUID(), name: 'Tuvalet', qty: { switch: 1, motion: 0, bulb: 1 } },
  ])

  // Finans parametreleri
  const [kdv, setKdv] = useLocalState<number>('q_kdv_word_v2', DEFAULT_KDV)
  const [margin, setMargin] = useLocalState<number>('q_margin_word_v2', DEFAULT_MARGIN)
  const [discount, setDiscount] = useLocalState<number>('q_discount_word_v2', DEFAULT_DISCOUNT)

  // Müşteri / teklif bilgileri
  const [client, setClient] = useLocalState<ClientInfo>('q_client_word_v2', {
    customer: '',
    project: '',
    address: '',
    quoteNo: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
    logoUrl: '',
  })

  // Admin panel açık/kapalı
  const [adminOpen, setAdminOpen] = React.useState(false)

  /* -------- Oda işlemleri -------- */
  function addRoom() {
    const idx = rooms.filter(r => r.name.startsWith('Oda ')).length + 1
    setRooms([...rooms, { id: crypto.randomUUID(), name: `Oda ${idx}`, qty: { switch: 1, motion: 1, bulb: 1 } }])
  }
  const removeRoom = (id: string) => setRooms(rooms.filter(r => r.id !== id))
  const updateRoom = (id: string, patch: Partial<Room>) =>
    setRooms(rooms.map(r => (r.id === id ? { ...r, ...patch, qty: { ...r.qty, ...(patch as any).qty } } : r)))

  /* -------- Sıfırla -------- */
  function resetAll() {
    setCatalog(DEFAULT_CATALOG)
    setRooms([
      { id: crypto.randomUUID(), name: 'Koridor', qty: { switch: 1, motion: 1, bulb: 1 } },
      { id: crypto.randomUUID(), name: 'Banyo', qty: { switch: 1, motion: 0, bulb: 1 } },
      { id: crypto.randomUUID(), name: 'Tuvalet', qty: { switch: 1, motion: 0, bulb: 1 } },
    ])
    setKdv(DEFAULT_KDV)
    setMargin(DEFAULT_MARGIN)
    setDiscount(DEFAULT_DISCOUNT)
    setClient({
      customer: '',
      project: '',
      address: '',
      quoteNo: '',
      date: new Date().toISOString().slice(0, 10),
      notes: '',
      logoUrl: '',
    })
    try {
      ;[
        'q_catalog_word_v2',
        'q_rooms_word_v2',
        'q_kdv_word_v2',
        'q_margin_word_v2',
        'q_discount_word_v2',
        'q_client_word_v2',
      ].forEach(localStorage.removeItem.bind(localStorage))
    } catch {}
  }

  /* -------- Hesap -------- */
  const byId = React.useMemo(
    () => Object.fromEntries(catalog.map(i => [i.id, i])) as Record<CatalogKey, CatalogItem>,
    [catalog]
  )

  type Line = { key: string; room: string; item: CatalogItem; qty: number; unitPrice: number; total: number }
  const lines: Line[] = []

  // oda bazlı kalemler
  rooms.forEach(r => {
    type QtyKey = keyof Room['qty'] // 'switch' | 'motion' | 'bulb'
    const qtyKeys: QtyKey[] = ['switch', 'motion', 'bulb']
    qtyKeys.forEach(k => {
      const q = r.qty[k]
      if (q > 0) {
        const it = byId[k as CatalogKey]
        lines.push({
          key: `${r.id}:${k}`,
          room: r.name,
          item: it,
          qty: q,
          unitPrice: it.unitPrice,
          total: q * it.unitPrice,
        })
      }
    })
  })
  // daire bazlı sabit kalemler
  ;(['hub', 'siren', 'panel'] as const).forEach(k => {
    const it = byId[k]
    if (it.oneTime) {
      lines.push({
        key: `one:${k}`,
        room: 'Daire',
        item: it,
        qty: 1,
        unitPrice: it.unitPrice,
        total: it.unitPrice,
      })
    }
  })

  const netSubtotal = lines.reduce((s, l) => s + l.total, 0)
  const discountAmt = netSubtotal * (discount / 100)
  const netAfterDiscount = netSubtotal - discountAmt
  const marginAmt = netAfterDiscount * (margin / 100)
  const salesNet = netAfterDiscount + marginAmt
  const vatAmt = salesNet * (kdv / 100)
  const grandTotal = salesNet + vatAmt

  /* -------- Word (DOCX) Çıkışı -------- */
  async function exportDOCX() {
    // Dinamik import (SSR & Turbopack güvenli)
    const docx = await import('docx')
    const { saveAs } = await import('file-saver')
    const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, AlignmentType } = docx

    const tl = (n: number) => `${Math.round(n).toLocaleString('tr-TR')} ₺`

    // ÜST BÖLÜM
    const title = new Paragraph({
      children: [new TextRun({ text: 'EDİZ ENERJİ TEKNOLOJİLERİ', bold: true, size: 30 })],
      spacing: { after: 60 },
    })
    const subline = new Paragraph({
      children: [new TextRun({ text: `TARİH: ${client.date || '-'}` }), new TextRun({ text: `    TEKLİF NO: ${client.quoteNo || '-'}` })],
      spacing: { after: 120 },
    })
    const contact = new Paragraph({
      children: [
        new TextRun({
          text:
            '📍 Sultandere 75. Yıl Mah., Mardin Sk., H Blok, No:11/E, Eskişehir / Odunpazarı   ' +
            '☎️ +90 543 916 60 10   🌐 www.ediztech.com   ✉️ info@ediztech.com',
        }),
      ],
      spacing: { after: 200 },
    })
    const who = new Paragraph({
      children: [new TextRun({ text: `Teklif Edilen: ${client.customer || '-'}` }), new TextRun({ text: `    Proje: ${client.project || '-'}` })],
      spacing: { after: 120 },
    })
    if (client.address) {
      // @ts-expect-error: docx tipleri child eklemeye izin vermiyor ama runtime çalışır
      who.addChildElement(new TextRun({ text: `    Adres: ${client.address}` }))
    }
    if (client.notes) {
      // @ts-expect-error
      who.addChildElement(new TextRun({ text: `    Not: ${client.notes}` }))
    }

    // TABLO BAŞLIĞI
    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        'KULLANIM ALANI',
        'ÜRÜN / MODÜL',
        'MARKA',
        'ÜRÜN KODU',
        'AÇIKLAMA',
        'GARANTİ',
        'ADET',
        'BİRİM FİYAT (₺)',
        'TOPLAM (₺)',
      ].map(t => new TableCell({ children: [new Paragraph({ text: t })] })),
    })

    // VERİ SATIRLARI
    const dataRows = lines.map(l => {
      const w = l.item.warrantyMonths ?? 24
      const warrantyText = w >= 12 ? `${(w / 12).toFixed(w % 12 === 0 ? 0 : 1)} yıl` : `${w} ay`
      return new TableRow({
        children: [
          new TableCell({ children: [new Paragraph(l.room)] }), // KULLANIM ALANI
          new TableCell({ children: [new Paragraph(l.item.name)] }), // ÜRÜN / MODÜL
          new TableCell({ children: [new Paragraph(l.item.brand || '-')], }), // MARKA
          new TableCell({ children: [new Paragraph(l.item.productCode || '-')], }), // ÜRÜN KODU
          new TableCell({ children: [new Paragraph(ITEM_DESC[l.item.id])] }), // AÇIKLAMA
          new TableCell({ children: [new Paragraph(warrantyText)] }), // GARANTİ
          new TableCell({ children: [new Paragraph(String(l.qty))] }), // ADET
          new TableCell({ children: [new Paragraph(l.item.unitPrice.toLocaleString('tr-TR'))] }), // BİRİM
          new TableCell({ children: [new Paragraph(Math.round(l.total).toLocaleString('tr-TR'))] }), // TOPLAM
        ],
      })
    })

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows],
    })

    // TOPLAMLAR
    const sums: InstanceType<typeof Paragraph>[] = [
      new Paragraph({ text: '' }),
      new Paragraph({ children: [new TextRun({ text: `Ara Toplam (Net): ${tl(netSubtotal)}` })] }),
      new Paragraph({ children: [new TextRun({ text: `İndirim (%${discount}): -${tl(discountAmt)}` })] }),
      new Paragraph({ children: [new TextRun({ text: `Kar Marjı (%${margin}): +${tl(marginAmt)}` })] }),
      new Paragraph({ children: [new TextRun({ text: `KDV (%${kdv}): +${tl(vatAmt)}` })] }),
      new Paragraph({ text: '' }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [new TextRun({ text: `KDV DAHİL GENEL TOPLAM: ${tl(grandTotal)}`, bold: true, size: 28 })],
        spacing: { before: 120 },
      }),
    ]

    // TEKNİK & TİCARİ AÇIKLAMALAR
    const bullets = [
      'Fiyatlar ₺ cinsindendir ve KDV hariçtir.',
      'Ödeme: %50 sipariş onayı, %50 teslim öncesi peşin.',
      'Teslim: Sipariş onayından itibaren 2–4 hafta.',
      'Teslim Şekli: Şantiye/Proje alanına ambalajlı teslim.',
      'Garanti: 2 yıl (malzeme ve üretim hatalarına karşı).',
      'Teknik Destek: Montaj/devreye alma ve ilk konfigürasyona uzaktan destek.',
      'Eğitim: Kurulum sonrası kullanıcı eğitimi ücretsizdir.',
      'Projelendirme & Dökümantasyon: Devreye alma sonrası DWG/PDF ve kullanıcı kılavuzu teslim edilir.',
      'Teklif geçerliliği: 15 gün.',
      'İletişim: info@ediztech.com',
    ].map(t => new Paragraph({ text: `• ${t}` }))

    // İMZA BLOĞU
    const sign = [
      new Paragraph({ text: '', spacing: { before: 200 } }),
      new Paragraph({ text: 'TEKLİF VEREN                                         TEKLİF ALAN' }),
      new Paragraph({ text: 'İsim – Ünvan: __________________               İsim – Ünvan: __________________' }),
      new Paragraph({ text: 'İmza/Kaşe:  __________________                İmza/Kaşe:  __________________' }),
      new Paragraph({ text: 'Onay Tarihi: __/__/____' }),
    ]

    // DOC
    const doc = new Document({
      sections: [
        {
          children: [
            title,
            subline,
            contact,
            who,
            new Paragraph({ text: '' }),
            table,
            ...sums,
            new Paragraph({ text: '' }),
            new Paragraph({ text: 'TEKNİK VE TİCARİ AÇIKLAMALAR', spacing: { before: 200, after: 80 } }),
            ...bullets,
            ...sign,
          ],
        },
      ],
    })

    const blob = await Packer.toBlob(doc)
    saveAs(blob, `Teklif-${client.customer || 'Musteri'}-${client.date}.docx`)
  }

  /* ================== UI ================== */
  return (
    <div className="min-h-dvh w-full bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Üst başlık */}
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div className="flex items-center gap-3">
            {client.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={client.logoUrl} alt="logo" className="w-10 h-10 object-contain rounded" />
            ) : null}
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold">Akıllı Ev — Oda & Malzeme Teklif</h1>
              <p className="text-gray-600 text-sm">
                Koridor, Banyo, Tuvalet hazır gelir; +Oda Ekle ile çoğalt. Admin’den birim fiyat, marka, ürün kodu ve garanti düzenlenebilir.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={resetAll} className="px-3 py-2 rounded-2xl bg-gray-100 hover:bg-gray-200 text-sm">
              Sıfırla
            </button>
            <button onClick={() => setAdminOpen(v => !v)} className="px-3 py-2 rounded-2xl bg-white shadow hover:shadow-md text-sm">
              {adminOpen ? 'Admin Kapat' : 'Admin Aç'}
            </button>
            <button onClick={exportDOCX} className="px-3 py-2 rounded-2xl bg-emerald-600 text-white shadow hover:shadow-md text-sm">
              Word İndir
            </button>
          </div>
        </header>

        {/* Müşteri / teklif bilgileri */}
        <div className="bg-white rounded-2xl shadow p-4 mb-6">
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500">Müşteri / Firma</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.customer}
                onChange={e => setClient({ ...client, customer: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Proje / Başlık</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.project}
                onChange={e => setClient({ ...client, project: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Teklif No</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.quoteNo}
                onChange={e => setClient({ ...client, quoteNo: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-500">Adres</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.address}
                onChange={e => setClient({ ...client, address: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Tarih</label>
              <input
                type="date"
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.date}
                onChange={e => setClient({ ...client, date: e.target.value })}
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-gray-500">Not</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                value={client.notes}
                onChange={e => setClient({ ...client, notes: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Logo URL (opsiyonel)</label>
              <input
                className="mt-1 w-full border rounded-xl px-3 py-2"
                placeholder="https://..."
                value={client.logoUrl || ''}
                onChange={e => setClient({ ...client, logoUrl: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Finans parametreleri */}
        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow p-4">
            <label className="text-xs text-gray-500">KDV (%)</label>
            <input
              type="number"
              min={0}
              className="mt-1 w-full border rounded-xl px-3 py-2"
              value={kdv}
              onChange={e => setKdv(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="bg-white rounded-2xl shadow p-4">
            <label className="text-xs text-gray-500">Kar Marjı (%)</label>
            <input
              type="number"
              min={0}
              className="mt-1 w-full border rounded-xl px-3 py-2"
              value={margin}
              onChange={e => setMargin(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="bg-white rounded-2xl shadow p-4">
            <label className="text-xs text-gray-500">İndirim (%)</label>
            <input
              type="number"
              min={0}
              className="mt-1 w-full border rounded-xl px-3 py-2"
              value={discount}
              onChange={e => setDiscount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        </div>

        {/* Odalar */}
        <div className="flex items-center justify-between mb-2">
          <div className="font-medium text-sm text-gray-600">Odalar</div>
          <button onClick={addRoom} className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm">
            + Oda Ekle
          </button>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          {rooms.map(r => (
            <div key={r.id} className="bg-white rounded-2xl shadow p-4">
              <div className="flex items-center justify-between gap-2">
                <input
                  className="border rounded-xl px-3 py-2 w-56"
                  value={r.name}
                  onChange={e => updateRoom(r.id, { name: e.target.value })}
                />
                <button
                  onClick={() => removeRoom(r.id)}
                  className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs hover:bg-rose-100"
                >
                  Sil
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Akıllı Anahtar</div>
                  <input
                    type="number"
                    min={0}
                    className="w-full border rounded-xl px-3 py-2"
                    value={r.qty.switch}
                    onChange={e => updateRoom(r.id, { qty: { ...r.qty, switch: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Hareket Sensörü</div>
                  <input
                    type="number"
                    min={0}
                    className="w-full border rounded-xl px-3 py-2"
                    value={r.qty.motion}
                    onChange={e => updateRoom(r.id, { qty: { ...r.qty, motion: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Akıllı Lamba</div>
                  <input
                    type="number"
                    min={0}
                    className="w-full border rounded-xl px-3 py-2"
                    value={r.qty.bulb}
                    onChange={e => updateRoom(r.id, { qty: { ...r.qty, bulb: Math.max(0, Number(e.target.value) || 0) } })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Teklif özeti */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Kalemler tablosu (ekranda) */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow overflow-hidden">
            <div className="px-4 py-3 border-b font-medium flex items-center justify-between">
              <span>Kalemler</span>
              <span className="text-xs text-gray-500">* Sabit kalemler (hub, siren, panel) otomatik eklenir</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Kullanım Alanı</th>
                    <th className="px-3 py-2 text-left">Ürün / Modül</th>
                    <th className="px-3 py-2 text-left">Marka</th>
                    <th className="px-3 py-2 text-left">Ürün Kodu</th>
                    <th className="px-3 py-2 text-left">Açıklama</th>
                    <th className="px-3 py-2 text-left">Garanti</th>
                    <th className="px-3 py-2 text-left">Adet</th>
                    <th className="px-3 py-2 text-left">Birim Fiyat</th>
                    <th className="px-3 py-2 text-right">Tutar (Net)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-gray-50">
                    <td colSpan={9} className="px-3 py-3">
                      <div className="text-[13px] leading-5">
                        <div>
                          <b>Müşteri:</b> {client.customer || '-'} • <b>Proje:</b> {client.project || '-'}
                        </div>
                        <div>
                          <b>Adres:</b> {client.address || '-'} • <b>Teklif No:</b> {client.quoteNo || '-'} • <b>Tarih:</b>{' '}
                          {client.date}
                        </div>
                        {client.notes ? <div><b>Not:</b> {client.notes}</div> : null}
                      </div>
                    </td>
                  </tr>
                  {lines.map(l => {
                    const w = l.item.warrantyMonths ?? 24
                    const warrantyText = w >= 12 ? `${(w / 12).toFixed(w % 12 === 0 ? 0 : 1)} yıl` : `${w} ay`
                    return (
                      <tr key={l.key} className="border-t">
                        <td className="px-3 py-2">{l.room}</td>
                        <td className="px-3 py-2">{l.item.name}</td>
                        <td className="px-3 py-2">{l.item.brand || '-'}</td>
                        <td className="px-3 py-2">{l.item.productCode || '-'}</td>
                        <td className="px-3 py-2">{ITEM_DESC[l.item.id]}</td>
                        <td className="px-3 py-2">{warrantyText}</td>
                        <td className="px-3 py-2">{l.qty}</td>
                        <td className="px-3 py-2">{currency(l.unitPrice)}</td>
                        <td className="px-3 py-2 text-right font-medium">{currency(l.total)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Toplamlar */}
          <div className="grid gap-4">
            <div className="bg-white rounded-2xl shadow p-4">
              <div className="text-xs text-gray-500">Ara Toplam (Net)</div>
              <div className="text-xl font-semibold">{currency(netSubtotal)}</div>
            </div>
            <div className="bg-white rounded-2xl shadow p-4">
              <div className="text-xs text-gray-500">İndirim</div>
              <div className="text-sm">% {discount}</div>
              <div className="text-lg">− {currency(discountAmt)}</div>
            </div>
            <div className="bg-white rounded-2xl shadow p-4">
              <div className="text-xs text-gray-500">Kar Marjı</div>
              <div className="text-sm">% {margin}</div>
              <div className="text-lg">+ {currency(marginAmt)}</div>
            </div>
            <div className="bg-white rounded-2xl shadow p-4">
              <div className="text-xs text-gray-500">KDV</div>
              <div className="text-sm">% {kdv}</div>
              <div className="text-lg">+ {currency(vatAmt)}</div>
            </div>
            <div className="bg-black text-white rounded-2xl shadow p-4">
              <div className="text-xs text-gray-300">GENEL TOPLAM</div>
              <div className="text-2xl font-semibold">{currency(grandTotal)}</div>
              <div className="text-[11px] mt-1 opacity-80">(KDV dahil)</div>
            </div>
          </div>
        </div>

        {/* Admin panel */}
        {adminOpen && (
          <div className="mt-6 bg-white rounded-2xl shadow p-4">
            <div className="font-medium mb-3">Admin • Ürün Bilgileri</div>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {catalog.map((c, idx) => (
                <div key={c.id} className="border rounded-xl p-3 space-y-2">
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs text-gray-500 col-span-2">Birim Fiyat (₺)</label>
                    <input
                      type="number"
                      className="col-span-2 w-full border rounded-xl px-3 py-2"
                      value={c.unitPrice}
                      onChange={e => {
                        const v = Number(e.target.value) || 0
                        const next = [...catalog]
                        next[idx] = { ...next[idx], unitPrice: v }
                        setCatalog(next)
                      }}
                    />
                    <label className="text-xs text-gray-500 col-span-2">Marka</label>
                    <input
                      className="col-span-2 w-full border rounded-xl px-3 py-2"
                      value={c.brand || ''}
                      onChange={e => {
                        const next = [...catalog]
                        next[idx] = { ...next[idx], brand: e.target.value }
                        setCatalog(next)
                      }}
                    />
                    <label className="text-xs text-gray-500 col-span-2">Ürün Kodu</label>
                    <input
                      className="col-span-2 w-full border rounded-xl px-3 py-2"
                      value={c.productCode || ''}
                      onChange={e => {
                        const next = [...catalog]
                        next[idx] = { ...next[idx], productCode: e.target.value }
                        setCatalog(next)
                      }}
                    />
                    <label className="text-xs text-gray-500 col-span-2">Garanti (ay)</label>
                    <input
                      type="number"
                      min={0}
                      className="col-span-2 w-full border rounded-xl px-3 py-2"
                      value={c.warrantyMonths ?? 24}
                      onChange={e => {
                        const v = Math.max(0, Number(e.target.value) || 0)
                        const next = [...catalog]
                        next[idx] = { ...next[idx], warrantyMonths: v }
                        setCatalog(next)
                      }}
                    />
                  </div>
                  <div className="text-xs text-gray-500">{c.oneTime ? '(Daire başı sabit kalem)' : '\u00A0'}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* İpucu */}
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-sm">
          <b>İpucu:</b> “Kullanım Alanı” isimlerini (Salon, Mutfak vb.) odalardan düzenle; marka/ürün kodu/garantiyi Admin’den
          değiştir. Word çıktısı bu bilgileri tabloya basar.
        </div>
      </div>
    </div>
  )
}
