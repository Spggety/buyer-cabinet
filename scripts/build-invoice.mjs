// Собирает public/invoice-demo.pdf из src/data/order.json: npm run invoice
// Печатает HTML через установленный Chrome или Edge. Другой путь: CHROME_PATH=...
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const order = JSON.parse(readFileSync(join(root, 'src/data/order.json'), 'utf8'))
const output = resolve(root, 'public', order.invoice.filename)

const browser = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path))
if (!browser) throw new Error('Не найден Chrome или Edge. Укажите путь в CHROME_PATH.')

// Шрифт встраиваем в HTML, чтобы результат не зависел от шрифтов системы.
const fontDir = join(root, 'node_modules/@fontsource-variable/golos-text')
const fontCss = readFileSync(join(fontDir, 'index.css'), 'utf8').replace(
  /url\(['"]?(\.\/[^'")]+)['"]?\)/g,
  (_, file) => `url(data:font/woff2;base64,${readFileSync(join(fontDir, file)).toString('base64')})`,
)

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const money = (kopecks) =>
  new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(kopecks / 100)
const unbroken = (s) => escape(s).replace(/(\d) (мм|м)(?=$|[\s,])/g, '$1&nbsp;$2')

const { payer, invoice } = order
const priced = order.items.filter((i) => i.status === 'matched')
const pending = order.items.filter((i) => i.status === 'pending')
const total = priced.reduce((sum, i) => sum + i.lineTotalKopecks, 0)
if (total !== order.totalKopecks) throw new Error('Сумма строк не равна итогу заявки')

const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Счёт ${escape(invoice.number)}</title>
<style>
${fontCss}
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { position: relative; width: 210mm; height: 296mm; padding: 18mm; color: #1d1f21;
  font: 400 9.5pt/1.5 'Golos Text Variable'; font-variant-numeric: tabular-nums;
  -webkit-print-color-adjust: exact }
h1 { font-size: 20pt; line-height: 1.2; font-weight: 600 }
.number { margin-top: 1mm; font-size: 11pt }
.warning { margin: 6mm 0; padding: 3mm 4mm; border-radius: 2mm; background: #fdf0dc; font-weight: 600; text-align: center }
table { width: 100%; margin-top: 7mm; border-collapse: collapse }
th, td { padding: 2.6mm 0 2.6mm 5mm; border-bottom: .25mm solid #dcdfe2; text-align: right; vertical-align: middle; white-space: nowrap }
th { color: #62676c; font-size: 8.5pt; font-weight: 400 }
th:first-child, td:first-child { width: 6mm; padding-left: 0; text-align: left }
th:nth-child(2), td:nth-child(2) { width: 100%; padding-left: 3mm; text-align: left; white-space: normal }
.total { margin: 6mm 0 1mm; font-size: 15pt; font-weight: 600; text-align: right }
.vat { color: #62676c; text-align: right }
.notes { margin-top: 8mm }
.notes p + p { margin-top: 2mm }
footer { position: absolute; right: 18mm; bottom: 12mm; left: 18mm; display: flex; justify-content: space-between; color: #62676c; font-size: 8pt }
</style>
<h1>Учебный счёт</h1>
<p class="number">${escape(invoice.number)} / Заявка №&nbsp;${escape(order.number)}</p>
<p class="warning">Вымышленные данные. Не для реальных платежей.</p>
<p>Поставщик: ООО Учебный поставщик (вымышленная организация).</p>
<p>Плательщик: ${escape(payer.name)}</p>
<p>Тестовые ИНН ${escape(payer.inn)} / КПП ${escape(payer.kpp)}</p>
<p>${escape(payer.address)} / ${escape(payer.email)}</p>
<p>Банковские реквизиты не указаны: документ учебный.</p>
<table>
<thead><tr><th>№</th><th>Товар поставщика</th><th>Кол-во</th><th>Цена, руб.</th><th>Сумма, руб.</th></tr></thead>
<tbody>${priced
  .map(
    (i) => `<tr><td>${i.id}</td><td>${unbroken(i.supplierName)}</td><td>${i.quantity} ${escape(i.unit)}</td>
<td>${money(i.unitPriceKopecks)}</td><td>${money(i.lineTotalKopecks)}</td></tr>`,
  )
  .join('')}</tbody>
</table>
<p class="total">Итого к оплате: ${money(total)} руб.</p>
<p class="vat">Учебная сумма; отдельное начисление НДС не предусмотрено.</p>
<div class="notes">
${pending
  .map((i) => `<p>Позиция ${i.id}: ${escape(i.clientName)}, ${i.quantity} ${escape(i.unit)} - ожидает подбора, в счёт и итог не включена.</p>`)
  .join('')}
<p>В счёт включены только ${priced.length} подобранных позиций. Сроки отгрузки по каждой позиции приведены в order.json. Статус оплаты: не оплачено.</p>
</div>
<footer><span>Учебный документ / Вымышленные реквизиты / Не для реальных платежей</span><span>1</span></footer>
</html>`

const temp = mkdtempSync(join(tmpdir(), 'invoice-'))
try {
  const page = join(temp, 'invoice.html')
  writeFileSync(page, html)
  execFileSync(
    browser,
    ['--headless=new', '--disable-gpu', `--user-data-dir=${join(temp, 'profile')}`, '--no-pdf-header-footer', `--print-to-pdf=${output}`, pathToFileURL(page).href],
    { stdio: 'ignore', timeout: 60_000 },
  )
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
console.log(`Готово: ${output}`)
