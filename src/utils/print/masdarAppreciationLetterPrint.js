// محرك طباعة شهادة الشكر والتقدير الرسمية باسم شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (A4 عرضي — خلفية بيضاء صافية 100%)
import { escapeHtml } from './printHelpers';
import { generateOfficialQrDataUrl } from '../qrVerify';

function shortenCommitteeLabel(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return 'اللجان التنظيمية والتطوعية';
  return txt.replace(/\s*\(172 خريجاً\)/g, '');
}

function getTodayFormatted() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}/${m}/${d}`;
}

/**
 * طباعة شهادة شكر وتقدير رسمية ورصينة باسم شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات فقط
 * A4 عرضي (Landscape) • خلفية بيضاء صافية 100% • شعار شركة المصدر فقط • قابل للتعديل المباشر قبل الطباعة
 */
export async function openMasdarVolunteerThanksLetterPrintWindow(volunteers = [], options = {}, onProgress) {
  const win = window.open('', '_blank', 'width=1180,height=860');
  if (!win) {
    alert('يرجى السماح بالنوافذ المنبثقة (Popups) لطباعة شهادة الشكر والتقدير الرسمية.');
    return;
  }

  win.document.open();
  win.document.write(
    '<html dir="rtl" lang="ar"><body style="font-family:Tahoma,sans-serif;text-align:center;padding:60px;background:#ffffff"><h2>جارٍ تجهيز شهادة الشكر والتقدير الرسمية باسم شركة المصدر (A4 عرضي)...</h2></body></html>'
  );
  win.document.close();

  const origin = window.location.origin;
  const list = Array.isArray(volunteers) ? volunteers : [];
  const refPrefix = String(options.refPrefix || 'م/ش/2026/').trim();
  const startSerial = Number.isFinite(Number(options.startSerial)) ? Number(options.startSerial) : 1;
  const issueDate = String(options.issueDate || getTodayFormatted()).trim();
  const signatoryName = String(options.signatoryName || 'كرار حساني').trim();
  const signatoryTitle = String(options.signatoryTitle || 'المدير التنفيذي').trim();

  // Generate verification QR codes in parallel batches of 16
  const prepared = [];
  for (let i = 0; i < list.length; i += 16) {
    const slice = list.slice(i, i + 16);
    const batchResults = await Promise.all(
      slice.map(async (v, localIdx) => {
        const seqNum = startSerial + i + localIdx;
        const serialPadded = String(seqNum).padStart(3, '0');
        const certNumber = `${refPrefix}${serialPadded}`;
        const volCode = v.volunteer_code || `ABD-VOL-${serialPadded}`;
        const comm = shortenCommitteeLabel(v.committee || v.field_of_interest);
        const qr = await generateOfficialQrDataUrl(
          {
            type: 'id',
            code: certNumber,
            name: v.full_name || '',
            role: 'شهادة شكر وتقدير — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات',
            track: comm,
            extra: `كود المتطوع: ${volCode} • التاريخ: ${issueDate}`
          },
          180
        );
        return { v, seqNum, certNumber, volCode, comm, qr };
      })
    );
    prepared.push(...batchResults);
    if (onProgress) onProgress(Math.min(list.length, i + slice.length), list.length);
  }

  const pagesHtml = prepared
    .map(({ v, seqNum, certNumber, volCode, comm, qr }) => {
      const safeName = escapeHtml(v.full_name || '');
      const safeComm = escapeHtml(comm);
      const safeCertNo = escapeHtml(certNumber);
      const safeVolCode = escapeHtml(volCode);
      const safeDate = escapeHtml(issueDate);
      const safeSigName = escapeHtml(signatoryName);
      const safeSigTitle = escapeHtml(signatoryTitle);

      return `
        <section class="cert-page" data-seq="${seqNum}">
          <div class="outer-frame">
            <div class="inner-frame">
              <span class="corner c-tr"></span>
              <span class="corner c-tl"></span>
              <span class="corner c-br"></span>
              <span class="corner c-bl"></span>

              <!-- 1. الترويسة العلوية بشعار شركة المصدر فقط -->
              <header class="cert-header">
                <div class="hdr-ar">
                  <div class="hdr-company">شركة المصدر</div>
                  <div class="hdr-sub">لتكنولوجيا المعلومات وتطوير البرمجيات</div>
                </div>

                <div class="hdr-logo-wrap">
                  <img src="${origin}/brand/masdar-logo-full-clean.png" alt="شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات" class="hdr-logo" />
                </div>

                <div class="hdr-en" dir="ltr">
                  <div class="hdr-company-en">AL-MASDAR CO.</div>
                  <div class="hdr-sub-en">IT &amp; Software Development</div>
                </div>
              </header>

              <!-- 2. عنوان الشهادة واسم المتطوع والنص الرصين -->
              <div class="cert-center">
                <div class="title-wrap">
                  <span class="title-rule"></span>
                  <h1 class="cert-title" contenteditable="true">شهادة شكر وتقدير</h1>
                  <span class="title-rule"></span>
                </div>

                <div class="cert-intro" contenteditable="true">
                  تتقدم <strong>شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات</strong> بخالص الشكر والتقدير إلى:
                </div>

                <div class="recipient-name" contenteditable="true">${safeName}</div>

                <p class="cert-body" contenteditable="true">
                  تقديراً لجهودكم التطوعية الطيبة ومشاركتكم الفاعلة ضمن
                  <strong class="comm-accent">«${safeComm}»</strong>
                  في إنجاح احتفالية تخرج الدفعة الأولى لمبادرة «1001 طفل رقمي»
                  في محافظة النجف الأشرف بتاريخ 27 تشرين الثاني 2026،
                  متمنين لكم دوام التوفيق والعطاء.
                </p>
              </div>

              <!-- 3. التذييل والتوقيع والعدد ورمز التحقق -->
              <div class="cert-bottom">
                <div class="meta-block">
                  <div class="meta-row">
                    <span>العدد :</span>
                    <strong class="js-cert-no" contenteditable="true">${safeCertNo}</strong>
                  </div>
                  <div class="meta-row">
                    <span>التاريخ :</span>
                    <strong class="js-cert-date" dir="ltr" contenteditable="true">${safeDate}</strong>
                  </div>
                  <div class="meta-row">
                    <span>الرمز التطوعي :</span>
                    <strong dir="ltr">${safeVolCode}</strong>
                  </div>
                </div>

                <div class="qr-block">
                  <img src="${qr}" alt="QR التوثيق الرسمي" />
                  <div class="qr-lbl js-qr-no">${safeCertNo}</div>
                </div>

                <div class="sig-block">
                  <div class="sig-space"></div>
                  <div class="sig-line"></div>
                  <div class="sig-name js-sig-name" contenteditable="true">${safeSigName}</div>
                  <div class="sig-title js-sig-title" contenteditable="true">${safeSigTitle}</div>
                  <div class="sig-org">شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات</div>
                </div>
              </div>

              <footer class="cert-footer">
                <span>شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات • النجف الأشرف – العراق</span>
                <span dir="ltr">www.masdar.company • @masdar.iq</span>
              </footer>
            </div>
          </div>
        </section>
      `;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>شهادات شكر وتقدير — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (${list.length})</title>
  <style>
    @font-face {
      font-family: "PNU";
      src: url("${origin}/fonts/pnu/PNU-Regular.ttf") format("truetype");
      font-weight: 400;
    }
    @font-face {
      font-family: "PNU";
      src: url("${origin}/fonts/pnu/PNU-Medium.ttf") format("truetype");
      font-weight: 500;
    }
    @font-face {
      font-family: "PNU";
      src: url("${origin}/fonts/pnu/PNU-Bold.ttf") format("truetype");
      font-weight: 700;
    }
    @page {
      size: A4 landscape;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 16px;
      background: #cbd5e1;
      font-family: "PNU", "Tahoma", Arial, sans-serif;
      color: #0f172a;
    }

    /* شريط التحكم قبل الطباعة (لا يُطبع) */
    .toolbar {
      max-width: 297mm;
      margin: 0 auto 14px;
      background: #081c3a;
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 12px;
      border-bottom: 3px solid #229ed9;
      box-shadow: 0 10px 26px rgba(8, 28, 58, 0.25);
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .tb-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .tb-title { font-size: 13.5px; font-weight: 700; }
    .tb-sub { font-size: 11px; color: #bae6fd; margin-top: 2px; }
    .tb-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .btn-print {
      background: linear-gradient(135deg, #229ed9, #0284c7);
      color: #ffffff;
      border: 1px solid #7dd3fc;
      border-radius: 8px;
      padding: 9px 22px;
      font-family: inherit;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
    }
    .btn-close {
      background: transparent;
      color: #e2e8f0;
      border: 1px solid rgba(255,255,255,0.3);
      border-radius: 8px;
      padding: 9px 14px;
      font-family: inherit;
      font-weight: 700;
      font-size: 12px;
      cursor: pointer;
    }
    .tb-fields {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 11px;
    }
    .tb-field {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: rgba(255,255,255,0.08);
      padding: 4px 8px;
      border-radius: 7px;
      border: 1px solid rgba(255,255,255,0.16);
    }
    .tb-field label { color: #cbd5e1; font-weight: 700; }
    .tb-field input {
      background: #ffffff;
      color: #0f172a;
      border: none;
      border-radius: 5px;
      padding: 3px 7px;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      width: 108px;
    }
    .tb-field input.short-num { width: 52px; text-align: center; }

    /* صفحة A4 عرضية مستقلة لكل شهادة — خلفية بيضاء صافية 100% */
    .cert-page {
      width: 297mm;
      height: 210mm;
      margin: 0 auto 18px;
      background: #ffffff;
      padding: 9mm;
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18);
      page-break-after: always;
      break-after: page;
      overflow: hidden;
    }
    .cert-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .outer-frame {
      width: 100%;
      height: 100%;
      border: 2.4pt solid #0b1f3a;
      padding: 2.4mm;
      background: #ffffff;
    }
    .inner-frame {
      width: 100%;
      height: 100%;
      border: 1pt solid #229ed9;
      padding: 8mm 14mm 6mm;
      background: #ffffff;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    /* زوايا هندسية رصينة */
    .corner {
      position: absolute;
      width: 9mm;
      height: 9mm;
      pointer-events: none;
    }
    .c-tr { top: 2.4mm; right: 2.4mm; border-top: 2pt solid #0b1f3a; border-right: 2pt solid #0b1f3a; }
    .c-tl { top: 2.4mm; left: 2.4mm; border-top: 2pt solid #0b1f3a; border-left: 2pt solid #0b1f3a; }
    .c-br { bottom: 2.4mm; right: 2.4mm; border-bottom: 2pt solid #0b1f3a; border-right: 2pt solid #0b1f3a; }
    .c-bl { bottom: 2.4mm; left: 2.4mm; border-bottom: 2pt solid #0b1f3a; border-left: 2pt solid #0b1f3a; }

    /* الترويسة */
    .cert-header {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 8mm;
      padding-bottom: 4mm;
      border-bottom: 1.5pt solid #0b1f3a;
      position: relative;
      background: #ffffff;
    }
    .cert-header::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -3.8pt;
      height: 0.9pt;
      background: #229ed9;
    }
    .hdr-ar { text-align: right; line-height: 1.35; }
    .hdr-company { font-size: 14pt; font-weight: 700; color: #0b1f3a; }
    .hdr-sub { font-size: 9.5pt; font-weight: 700; color: #0284c7; }
    .hdr-logo-wrap { display: flex; align-items: center; justify-content: center; background: #ffffff; }
    .hdr-logo { height: 17.5mm; width: auto; object-fit: contain; display: block; }
    .hdr-en { text-align: left; line-height: 1.35; }
    .hdr-company-en { font-size: 12.5pt; font-weight: 700; color: #0b1f3a; letter-spacing: 0.5px; }
    .hdr-sub-en { font-size: 8.8pt; font-weight: 700; color: #0284c7; }

    /* قلب الشهادة */
    .cert-center {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 2mm 6mm;
      background: #ffffff;
    }
    .title-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6mm;
      margin-bottom: 4.5mm;
    }
    .title-rule {
      width: 20mm;
      height: 1.6pt;
      background: #229ed9;
      display: inline-block;
    }
    .cert-title {
      margin: 0;
      font-size: 27pt;
      font-weight: 700;
      color: #0b1f3a;
      letter-spacing: 0.3px;
    }
    .cert-intro {
      font-size: 13pt;
      font-weight: 500;
      color: #334155;
      margin-bottom: 3.5mm;
    }
    .cert-intro strong { color: #0b1f3a; font-weight: 700; }
    .recipient-name {
      font-size: 29pt;
      font-weight: 700;
      color: #0284c7;
      border-bottom: 2pt solid #0b1f3a;
      padding: 0 14mm 2mm;
      margin-bottom: 4.5mm;
      line-height: 1.3;
    }
    .cert-body {
      margin: 0;
      max-width: 224mm;
      font-size: 13.2pt;
      line-height: 1.9;
      color: #0f172a;
      font-weight: 500;
    }
    .comm-accent {
      color: #0284c7;
      font-weight: 700;
    }

    /* التوقيع والعدد والـ QR */
    .cert-bottom {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: end;
      gap: 8mm;
      padding: 0 4mm 2.5mm;
      background: #ffffff;
    }
    .meta-block {
      text-align: right;
      font-size: 9.6pt;
      line-height: 1.75;
      color: #334155;
    }
    .meta-row { display: flex; align-items: center; gap: 6px; }
    .meta-row span { color: #64748b; font-weight: 700; }
    .meta-row strong { color: #0b1f3a; font-family: "PNU", "Consolas", sans-serif; }

    .qr-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .qr-block img {
      width: 19mm;
      height: 19mm;
      display: block;
      background: #ffffff;
      padding: 1mm;
      border: 0.8pt solid #229ed9;
      border-radius: 1.8mm;
    }
    .qr-lbl {
      margin-top: 1mm;
      font-size: 8pt;
      font-weight: 700;
      color: #475569;
      font-family: "PNU", "Consolas", sans-serif;
    }

    .sig-block {
      text-align: center;
      justify-self: end;
      width: 78mm;
    }
    .sig-space { height: 10mm; }
    .sig-line {
      width: 58mm;
      border-top: 1.2pt solid #0b1f3a;
      margin: 0 auto 2mm;
    }
    .sig-name { font-size: 13pt; font-weight: 700; color: #0b1f3a; }
    .sig-title { font-size: 10pt; font-weight: 700; color: #0284c7; margin-top: 0.5mm; }
    .sig-org { font-size: 8.5pt; font-weight: 700; color: #475569; margin-top: 0.6mm; }

    .cert-footer {
      border-top: 0.8pt solid #cbd5e1;
      padding-top: 2mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 8.4pt;
      font-weight: 700;
      color: #475569;
      background: #ffffff;
    }

    [contenteditable="true"]:focus {
      outline: 1.5px dashed #229ed9;
      border-radius: 4px;
    }

    @media print {
      body { background: #ffffff; padding: 0; margin: 0; }
      .toolbar { display: none !important; }
      .cert-page { margin: 0; box-shadow: none; width: 297mm; height: 210mm; }
      [contenteditable="true"]:focus { outline: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="tb-top">
      <div>
        <div class="tb-title">شهادة الشكر والتقدير الرسمية — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (${list.length} ${list.length === 1 ? 'شهادة' : 'شهادة'})</div>
        <div class="tb-sub">ورق A4 عرضي (Landscape) • خلفية بيضاء صافية 100% • شعار شركة المصدر فقط • انقر على أي نص للتعديل قبل الطباعة</div>
      </div>
      <div class="tb-actions">
        <button class="btn-print" onclick="window.print()">🖨️ طباعة / حفظ PDF (A4 عرضي)</button>
        <button class="btn-close" onclick="window.close()">إغلاق</button>
      </div>
    </div>
    <div class="tb-fields">
      <div class="tb-field">
        <label for="inpPrefix">بادئة العدد:</label>
        <input id="inpPrefix" type="text" dir="ltr" value="${escapeHtml(refPrefix)}" />
      </div>
      <div class="tb-field">
        <label for="inpStart">يبدأ من:</label>
        <input id="inpStart" class="short-num" type="number" min="1" value="${startSerial}" />
      </div>
      <div class="tb-field">
        <label for="inpDate">التاريخ:</label>
        <input id="inpDate" type="text" dir="ltr" value="${escapeHtml(issueDate)}" />
      </div>
      <div class="tb-field">
        <label for="inpSigName">الموقّع:</label>
        <input id="inpSigName" type="text" value="${escapeHtml(signatoryName)}" />
      </div>
      <div class="tb-field">
        <label for="inpSigTitle">الصفة:</label>
        <input id="inpSigTitle" type="text" value="${escapeHtml(signatoryTitle)}" />
      </div>
    </div>
  </div>

  ${pagesHtml}

  <script>
    (function () {
      const inpPrefix = document.getElementById('inpPrefix');
      const inpStart = document.getElementById('inpStart');
      const inpDate = document.getElementById('inpDate');
      const inpSigName = document.getElementById('inpSigName');
      const inpSigTitle = document.getElementById('inpSigTitle');

      function syncAll() {
        const prefix = (inpPrefix.value || '').trim();
        const start = Math.max(1, parseInt(inpStart.value, 10) || 1);
        const dateVal = (inpDate.value || '').trim();
        const sigName = (inpSigName.value || '').trim();
        const sigTitle = (inpSigTitle.value || '').trim();
        document.querySelectorAll('.cert-page').forEach(function (pg, idx) {
          const code = prefix + String(start + idx).padStart(3, '0');
          const noEl = pg.querySelector('.js-cert-no');
          const qrEl = pg.querySelector('.js-qr-no');
          const dateEl = pg.querySelector('.js-cert-date');
          const sigN = pg.querySelector('.js-sig-name');
          const sigT = pg.querySelector('.js-sig-title');
          if (noEl) noEl.textContent = code;
          if (qrEl) qrEl.textContent = code;
          if (dateEl) dateEl.textContent = dateVal;
          if (sigN) sigN.textContent = sigName;
          if (sigT) sigT.textContent = sigTitle;
        });
      }

      [inpPrefix, inpStart, inpDate, inpSigName, inpSigTitle].forEach(function (el) {
        if (el) el.addEventListener('input', syncAll);
      });
    })();
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
