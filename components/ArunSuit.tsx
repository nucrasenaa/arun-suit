'use client';

import { useEffect, useMemo, useState } from 'react';
import { categoryLabels, products, type Product, type ProductCategory } from '@/lib/products';
import { company, siteMetadata, siteUrl } from '@/lib/site';

const categoryOrder: Array<'all' | ProductCategory> = ['all', 'suit', 'blazer', 'shirt', 'trousers'];

const categoryCopy: Record<ProductCategory, string> = {
  suit: 'สำหรับวันที่ต้องการความเรียบร้อยครบชุด',
  blazer: 'เสื้อตัวนอกที่ปรับใช้ได้ทั้งงานและวันนัดหมาย',
  shirt: 'ชิ้นพื้นฐานที่กำหนดจังหวะของชุดทั้งชุด',
  trousers: 'กางเกงทรงสุภาพสำหรับจับคู่กับเสื้อที่มีอยู่',
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('th-TH').format(price);
}

function nameFor(product: Product) {
  return product.name || product.englishName;
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div className="dialog-layer" role="presentation" onMouseDown={onClose}>
      <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="product-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="dialog-close" type="button" onClick={onClose} aria-label="ปิดรายละเอียดสินค้า">ปิด</button>
        <div className="dialog-image-wrap">
          <img src={product.image} alt={nameFor(product)} width="900" height="1100" />
        </div>
        <div className="dialog-copy">
          <p className="dialog-category">{product.categoryLabel}</p>
          <h2 id="product-dialog-title">{nameFor(product)}</h2>
          <p className="dialog-brand">รายการอ้างอิงจาก {product.brand}</p>
          <p className="dialog-description">รายละเอียดและภาพชุดนี้ใช้เป็นตัวอย่างสำหรับคุยเรื่องทรง สี และการตัดเย็บกับ ARUN SUIT</p>
          <dl className="detail-list">
            <div><dt>ประเภท</dt><dd>{product.categoryLabel}</dd></div>
            <div><dt>สีที่แสดง</dt><dd>{product.color || 'สอบถามร้าน'}</dd></div>
            <div><dt>ราคาอ้างอิง</dt><dd>฿{formatPrice(product.price)}</dd></div>
          </dl>
          <p className="dialog-note">ราคานี้เป็นราคาอ้างอิงจากรายการออนไลน์ อาจเปลี่ยนตามผ้า ขนาด และรายละเอียดงานตัด</p>
          <div className="dialog-actions">
            <a className="button button-primary" href={`mailto:${company.email}?subject=${encodeURIComponent(`สอบถาม ${nameFor(product)}`)}`}>สอบถามชิ้นนี้</a>
            <a className="button button-secondary" href={`tel:${company.phone}`}>โทรหาร้าน</a>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductCard({ product, onOpen }: { product: Product; onOpen: (product: Product) => void }) {
  return (
    <article className="product-card">
      <button className="product-image-button" type="button" onClick={() => onOpen(product)} aria-label={`ดูรายละเอียด ${nameFor(product)}`}>
        <img src={product.image} alt={nameFor(product)} width="900" height="1100" loading="lazy" />
        <span className="product-open">เปิดรายละเอียด</span>
      </button>
      <div className="product-card-body">
        <h3>{nameFor(product)}</h3>
        <p className="product-card-meta"><span>{product.categoryLabel}</span><span>{product.brand}</span></p>
        <p className="product-card-price"><span>ราคาอ้างอิง</span><strong>฿{formatPrice(product.price)}</strong></p>
      </div>
    </article>
  );
}

export default function ArunSuit() {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const featured = useMemo(() => [
    products.find((product) => product.category === 'blazer'),
    products.find((product) => product.category === 'shirt'),
    products.find((product) => product.category === 'trousers'),
  ].filter(Boolean) as Product[], []);

  const filteredProducts = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatches = activeCategory === 'all' || product.category === activeCategory;
      const textMatches = !normalized || `${nameFor(product)} ${product.englishName} ${product.brand} ${product.color}`.toLowerCase().includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [activeCategory, searchTerm]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.thaiName,
    alternateName: company.englishName,
    url: siteUrl,
    email: company.email,
    telephone: company.phone,
    address: { '@type': 'PostalAddress', streetAddress: '136 หมู่ 21 ตำบลห้วยยายจิ๋ว', addressLocality: 'เทพสถิต', addressRegion: 'ชัยภูมิ', addressCountry: 'TH' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'แคตตาล็อกเสื้อผ้า ARUN SUIT',
      itemListElement: products.map((product) => ({ '@type': 'Offer', priceCurrency: 'THB', price: product.price, itemOffered: { '@type': 'Product', name: nameFor(product), image: `${siteUrl}${product.image}` } })),
    },
  };

  return (
    <main className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="#top" onClick={() => setMenuOpen(false)} aria-label="ARUN SUIT หน้าแรก">
            <span className="wordmark-main">ARUN SUIT</span>
            <span className="wordmark-sub">งานตัดที่วางใจได้</span>
          </a>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="เมนูหลัก">
            <a href="#catalogue" onClick={() => setMenuOpen(false)}>แคตตาล็อก</a>
            <a href="#work" onClick={() => setMenuOpen(false)}>งานตัด</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>ติดต่อร้าน</a>
          </nav>
          <a className="header-contact" href={`tel:${company.phone}`}>คุยเรื่องทรง</a>
          <button className="menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen}>เมนู</button>
        </div>
      </header>

      <section className="hero-section" id="top">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hero-location">ตัดเย็บจากเทพสถิต ชัยภูมิ</p>
            <h1>สูทที่อยู่กับคุณได้นาน</h1>
            <p className="hero-lead">เลือกทรงให้เหมาะกับงาน แล้วให้รายละเอียดพอดีกับคนใส่</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#catalogue">เปิดดูแคตตาล็อก</a>
              <a className="text-link" href={`tel:${company.phone}`}>สอบถามร้าน</a>
            </div>
            <div className="hero-spec"><span>งานที่รับตัด</span><strong>สูท เบลเซอร์ เสื้อเชิ้ต ชุดทำงาน</strong><span>สำหรับบุรุษและสตรี</span></div>
          </div>
          <figure className="hero-figure" data-slot="hero-atelier" data-alt="กรรไกร สายวัด และชอล์กบนโต๊ะตัดผ้า">
            <img src="/images/tailor-s-shop-werkstatt-2-1920.jpg" alt="กรรไกร สายวัด และชอล์กบนโต๊ะตัดผ้า" width="1920" height="1284" fetchPriority="high" />
            <figcaption><span>โต๊ะตัดก่อนเริ่มงาน</span><a href="https://commons.wikimedia.org/wiki/File:Tailor%C2%B4s_shop_-_Werkstatt_2.jpg" rel="noreferrer">ภาพโดย Wolfgang Sauber</a></figcaption>
          </figure>
        </div>
      </section>

      <section className="statement-band">
        <div className="container statement-inner">
          <p>ความเรียบร้อยที่ดี เริ่มจากทรงที่ไม่ต้องฝืน</p>
          <a href="#work">ดูวิธีเลือกชุด</a>
        </div>
      </section>

      <section className="work-section" id="work">
        <div className="container">
          <div className="section-heading section-heading-split">
            <h2>เลือกจากวันที่จะใส่</h2>
            <p>เสื้อผ้าหนึ่งชุดทำงานต่างกันได้ เมื่อทรง ผ้า และรายละเอียดถูกเลือกให้ตรงกับโอกาส</p>
          </div>
          <div className="work-grid">
            {featured.map((product, index) => (
              <button className={index === 0 ? 'work-feature' : 'work-item'} type="button" key={product.id} onClick={() => setSelectedProduct(product)}>
                <span className="work-image"><img src={product.image} alt={nameFor(product)} width="900" height="1100" loading="lazy" /></span>
                <span className="work-copy"><strong>{product.categoryLabel}</strong><span>{categoryCopy[product.category]}</span><em>เปิดรายการ</em></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="catalogue-section" id="catalogue">
        <div className="container">
          <div className="section-heading catalogue-heading">
            <div><h2>แคตตาล็อกสำหรับเริ่มคุย</h2></div>
            <p>สินค้าจริงจากรายการออนไลน์ ใช้ดูเป็นแนวทางเรื่องทรง สี และงบประมาณก่อนปรึกษาร้าน</p>
          </div>
          <div className="catalogue-tools">
            <div className="filter-list" aria-label="กรองประเภทสินค้า">
              {categoryOrder.map((category) => (
                <button className={activeCategory === category ? 'filter-button is-active' : 'filter-button'} type="button" key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>
                  {category === 'all' ? 'ทั้งหมด' : categoryLabels[category]}
                </button>
              ))}
            </div>
            <label className="search-box"><span className="visually-hidden">ค้นหาสินค้า</span><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="ค้นหาทรง สี หรือแบรนด์" /></label>
          </div>
          <div className="catalogue-meta" role="status"><span>{filteredProducts.length} รายการ</span><span>กดที่ภาพเพื่อดูรายละเอียด</span></div>
          {filteredProducts.length > 0 ? <div className="product-grid">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={setSelectedProduct} />)}</div> : <div className="empty-state"><p>ยังไม่พบรายการที่ตรงกับคำค้น</p><button type="button" onClick={() => { setSearchTerm(''); setActiveCategory('all'); }}>ล้างการค้นหา</button></div>}
        </div>
      </section>

      <section className="craft-section">
        <div className="container craft-grid">
          <figure className="craft-figure" data-slot="craft-table" data-alt="มือกำลังเย็บผ้าบนจักรเย็บผ้า">
            <img src="/images/woman-sewing-a-face-mask-with-a-singer-machine-14-1920.jpg" alt="มือกำลังเย็บผ้าบนจักรเย็บผ้า" width="1920" height="1280" loading="lazy" />
            <figcaption>รายละเอียดเล็ก ๆ ทำให้ชุดนั่งสบายขึ้น <a href="https://commons.wikimedia.org/wiki/File:Woman_sewing_a_face_mask_with_a_Singer_machine_14.jpg" rel="noreferrer">ภาพโดย Tadeáš Bednarz</a></figcaption>
          </figure>
          <div className="craft-copy">
            <h2>รายละเอียดเริ่มที่การวัด</h2>
            <p>คุยเรื่องทรงก่อนเลือกผ้า วัดตัวให้เห็นสัดส่วนจริง แล้วค่อยเก็บรายละเอียดให้ชุดทำงานตามชีวิตประจำวันของคุณ</p>
            <dl className="craft-list">
              <div><dt>ทรง</dt><dd>เข้ารูปพอดี หรือมีพื้นที่ขยับตามงานที่ต้องทำ</dd></div>
              <div><dt>ผ้า</dt><dd>เลือกน้ำหนักและผิวสัมผัสให้เหมาะกับอากาศและโอกาส</dd></div>
              <div><dt>รายละเอียด</dt><dd>ปก กระดุม กระเป๋า และความยาวที่ทำให้ชุดเป็นของคุณ</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="container contact-layout">
          <div><h2>เริ่มจากชุดที่คุณอยากใส่จริง</h2></div>
          <div className="contact-copy">
            <p>ส่งภาพชุดที่ชอบ บอกโอกาสที่จะใส่ หรือเข้ามาคุยเรื่องทรงกับร้านได้โดยตรง</p>
            <div className="contact-actions"><a className="button button-primary" href={`tel:${company.phone}`}>โทร {company.phoneDisplay}</a><a className="contact-email" href={`mailto:${company.email}`}>{company.email}</a></div>
            <address>{company.address}</address>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-top"><div><p className="footer-wordmark">ARUN SUIT</p><p>{company.englishName}</p></div><div className="footer-links"><a href="#top">กลับด้านบน</a><a href="#catalogue">แคตตาล็อก</a></div></div>
        <div className="container footer-bottom"><span>{company.thaiName}</span><span>Photographs: <a href="https://commons.wikimedia.org/wiki/File:Tailor%C2%B4s_shop_-_Werkstatt_2.jpg" rel="noreferrer">Wolfgang Sauber (CC BY-SA 3.0)</a>, <a href="https://commons.wikimedia.org/wiki/File:Woman_sewing_a_face_mask_with_a_Singer_machine_14.jpg" rel="noreferrer">Tadeáš Bednarz (CC BY-SA 4.0)</a></span></div>
      </footer>

      {selectedProduct ? <ProductDialog product={selectedProduct} onClose={() => setSelectedProduct(null)} /> : null}
    </main>
  );
}
