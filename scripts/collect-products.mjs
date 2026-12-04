import { mkdir, writeFile } from 'node:fs/promises';

const sourcePages = [
  { category: 'suit', label: 'สูท', take: 4, url: 'https://www.central.co.th/en/men/clothing/suits/suit-sets' },
  { category: 'blazer', label: 'เบลเซอร์', take: 16, url: 'https://www.central.co.th/en/men/clothing/jackets-coats/blazers' },
  { category: 'shirt', label: 'เสื้อเชิ้ต', take: 20, url: 'https://www.central.co.th/en/men/clothing/shirts/formal-shirts' },
  { category: 'trousers', label: 'กางเกงสแล็ค', take: 20, url: 'https://www.central.co.th/en/men/clothing/pants' },
];

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; ARUN-SUIT demo catalog)' };

function readJsonObject(text, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === '{') depth += 1;
    else if (character === '}' && --depth === 0) return text.slice(start, index + 1);
  }
  return null;
}

async function getHits(page) {
  const response = await fetch(page.url, { headers });
  if (!response.ok) throw new Error(`Could not read ${page.url}: ${response.status}`);
  const html = await response.text();
  const blocks = [...html.matchAll(/<script>self\.__next_f\.push\(\[1,"(.*?)"\]\)<\/script>/gs)];
  for (const match of blocks) {
    try {
      const decoded = JSON.parse(`"${match[1]}"`);
      const marker = decoded.indexOf('initialData');
      if (marker < 0) continue;
      const objectStart = marker + 'initialData'.length + 2;
      const data = JSON.parse(readJsonObject(decoded, objectStart));
      if (Array.isArray(data.hits)) return data.hits;
    } catch {
      // Another Next.js flight payload can be unrelated to the product list.
    }
  }
  throw new Error(`No product payload found for ${page.url}`);
}

function withoutBrand(text, brand) {
  const cleaned = brand ? text.replace(new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '') : text;
  return cleaned
    .replace(/\s+/g, ' ')
    .replace(/^\s*[|:/,-]+\s*|\s*[|:/,-]+\s*$/g, '')
    .trim();
}

function cleanName(product) {
  return withoutBrand(product.name_th || product.name_en || product.name || 'สินค้าตัวอย่าง', product.brand_name || '');
}

function demoPrice(index) {
  const budgetPrices = [390, 450, 490, 350, 300, 420, 500, 380, 450, 490, 390, 500, 350, 420, 450, 490, 300, 390, 450, 500, 350, 420, 490, 380, 450, 390, 500, 350, 420, 490, 450, 390, 500, 350, 420, 490];
  const standardPrices = [590, 650, 690, 750, 790, 850, 900, 950, 990, 1050, 1100, 1150, 1190, 1250, 1290, 1350, 1390, 1450, 1490, 600, 800, 1200];
  return index < budgetPrices.length ? budgetPrices[index] : standardPrices[(index - budgetPrices.length) % standardPrices.length];
}

function toRecord(product, page, index) {
  const imageUrl = `https://assets.central.co.th/${product.image_url || product.image}`;
  return {
    id: product.id || product.objectID || `${page.category}-${index}`,
    name: cleanName(product),
    englishName: withoutBrand((product.name_en || '').replace(/\s+/g, ' ').trim(), product.brand_name || ''),
    price: demoPrice(index),
    color: product.color_group_th || product.color_th || '',
    image: `/products/${product.id || product.objectID || `${page.category}-${index}`}.webp`,
    source: `https://www.central.co.th/th/${product.url_key || ''}`,
    sourcePage: page.url,
    category: page.category,
    categoryLabel: page.label,
    imageUrl,
  };
}

const all = [];
for (const page of sourcePages) {
  const hits = await getHits(page);
  const selected = hits.filter((product) => {
    const text = `${product.name_th || ''} ${product.name_en || ''}`.toLowerCase();
    const relevant = page.category !== 'suit' || /สูทเซ็ต|suit set|suit-/i.test(text);
    return relevant && (product.image_url || product.image);
  }).slice(0, page.take);
  all.push(...selected.map((product, index) => toRecord(product, page, all.length + index)));
}

const unique = [...new Map(all.map((product) => [product.id, product])).values()]
  .filter((product) => product.price > 0 && product.imageUrl)
  .slice(0, 60);

await mkdir('public/products', { recursive: true });
const downloaded = [];
for (const product of unique) {
  const response = await fetch(product.imageUrl, { headers });
  if (!response.ok) {
    console.warn(`Skip image ${product.id}: ${response.status}`);
    continue;
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  await writeFile(`public/products/${product.id}.webp`, bytes);
  const { imageUrl: _, ...record } = product;
  downloaded.push(record);
}

const sourceText = JSON.stringify(downloaded, null, 2);
const moduleText = `export type ProductCategory = 'suit' | 'blazer' | 'shirt' | 'trousers';\n\nexport const categoryLabels: Record<ProductCategory, string> = { suit: 'สูท', blazer: 'เบลเซอร์', shirt: 'เสื้อเชิ้ต', trousers: 'กางเกงสแล็ค' };\n\nexport type Product = ${JSON.stringify(downloaded[0] || {}).replace(/\{[\s\S]*\}/, '{\n  id: string;\n  name: string;\n  englishName: string;\n  price: number;\n  color: string;\n  image: string;\n  source: string;\n  sourcePage: string;\n  category: ProductCategory;\n  categoryLabel: string;\n}')};\n\nexport const products: Product[] = ${sourceText};\n`;
await writeFile('lib/products.ts', moduleText);
console.log(`Collected ${downloaded.length} products and downloaded ${downloaded.length} images.`);
