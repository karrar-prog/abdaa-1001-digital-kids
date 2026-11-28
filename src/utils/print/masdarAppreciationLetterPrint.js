// محرك طباعة كتاب الشكر والتقدير الرسمي باسم شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (A4 عمودي)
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
 * طباعة كتاب شكر وتقدير رسمي ورصين باسم شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات
 * يدعم الطباعة الفردية (متطوع واحد) أو الجماعية (صفحة A4 عمودية مستقلة لكل متطوع مع عدد متسلسل ورمز QR للتحقق)
 */
export async function openMasdarVolunteerThanksLetterPrintWindow(volunteers = [], options = {}, onProgress) {
  const win = window.open('', '_blank', 'width=1020,height=920');
  if (!win) {
    alert('يرجى السماح بالنوافذ المنبثقة (Popups) لطباعة كتاب الشكر والتقدير الرسمي.');
    return;
  }

  win.document.open();
  win.document.write(
    '<html dir="rtl" lang="ar"><body style="font-family:Tahoma,sans-serif;text-align:center;padding:60px;background:#f8fafc"><h2>جارٍ تجهيز كتاب الشكر والتقدير الرسمي باسم شركة المصدر...</h2></body></html>'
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
        const letterNumber = `${refPrefix}${serialPadded}`;
        const volCode = v.volunteer_code || `ABD-VOL-${serialPadded}`;
        const comm = shortenCommitteeLabel(v.committee || v.field_of_interest);
        const qr = await generateOfficialQrDataUrl(
          {
            type: 'id',
            code: letterNumber,
            name: v.full_name || '',
            role: 'كتاب شكر وتقدير رسمي — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات',
            track: comm,
            extra: `كود المتطوع: ${volCode} • التاريخ: ${issueDate}`
          },
          180
        );
        return { v, seqNum, serialPadded, letterNumber, volCode, comm, qr };
      })
    );
    prepared.push(...batchResults);
    if (onProgress) onProgress(Math.min(list.length, i + slice.length), list.length);
  }

  const pagesHtml = prepared
    .map(({ v, seqNum, letterNumber, volCode, comm, qr }) => {
      const safeName = escapeHtml(v.full_name || '');
      const safeComm = escapeHtml(comm);
      const safeLetterNo = escapeHtml(letterNumber);
      const safeVolCode = escapeHtml(volCode);
      const safeDate = escapeHtml(issueDate);
      const safeSigName = escapeHtml(signatoryName);
      const safeSigTitle = escapeHtml(signatoryTitle);

      return `
        <section class="letter-page" data-seq="${seqNum}">
          <!-- الإطار الهندسي الرسمي المحيط بالصفحة -->
          <div class="outer-frame">
            <div class="inner-frame">
              <!-- العلامة المائية الخفيفة بشعار شركة المصدر -->
              <img src="${origin}/brand/masdar-logo-mark.png" alt="" class="watermark" />

              <!-- 1. الترويسة الرسمية لشركة المصدر -->
              <header class="letterhead">
                <div class="lh-ar">
                  <div class="lh-country">جمهورية العراق</div>
                  <div class="lh-company">شركة المصدر</div>
                  <div class="lh-dept">لتكنولوجيا المعلومات وتطوير البرمجيات</div>
                  <div class="lh-office">مكتب الإدارة التنفيذية • المبادرات المجتمعية</div>
                </div>

                <div class="lh-logo-box">
                  <img src="${origin}/brand/masdar-logo-full-clean.png" alt="شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات" class="lh-logo" />
                </div>

                <div class="lh-en" dir="ltr">
                  <div class="lh-country-en">REPUBLIC OF IRAQ</div>
                  <div class="lh-company-en">AL-MASDAR CO.</div>
                  <div class="lh-dept-en">IT &amp; Software Development</div>
                  <div class="lh-office-en">Executive Management Office</div>
                </div>
              </header>

              <!-- 2. شريط العدد والتاريخ الرسمي -->
              <div class="meta-strip">
                <div class="meta-right">
                  <div class="meta-line">
                    <span class="meta-lbl">العدد :</span>
                    <span class="meta-val js-letter-no" contenteditable="true">${safeLetterNo}</span>
                  </div>
                  <div class="meta-line">
                    <span class="meta-lbl">التاريخ :</span>
                    <span class="meta-val js-letter-date" dir="ltr" contenteditable="true">${safeDate}</span>
                  </div>
                </div>
                <div class="meta-left">
                  <div class="doc-badge">وثيقة رسمية صادرة عن الإدارة التنفيذية</div>
                  <div class="vol-ref">الرقم التطوعي: <span dir="ltr">${safeVolCode}</span></div>
                </div>
              </div>

              <!-- 3. البسملة والعنوان الرسمي للكتاب -->
              <div class="title-area">
                <div class="bismillah">بسم الله الرحمن الرحيم</div>
                <div class="subject-wrap">
                  <span class="subject-rule"></span>
                  <h1 class="subject-title">م / كـتـاب شـكـر وتـقـديـر</h1>
                  <span class="subject-rule"></span>
                </div>
              </div>

              <!-- 4. المخاطَب الرسمي -->
              <div class="recipient-box" contenteditable="true">
                <div class="recipient-line">
                  <span class="recipient-prefix">إلى /</span>
                  <span class="recipient-name">${safeName}</span>
                  <span class="recipient-honorific">المحترم(ة)</span>
                </div>
                <div class="recipient-role">عضو ${safeComm} — فريق المتطوعين المعتمد</div>
              </div>

              <!-- 5. نص الكتاب الرسمي الرصين -->
              <div class="letter-body" contenteditable="true">
                <div class="greeting">تحية طيبة وبعد،،،</div>

                <p>
                  تثميناً للجهود الاستثنائية والعطاء التطوعي الصادق، تتقدم إدارة
                  <strong>شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات</strong>
                  بوافر الشكر وعظيم التقدير والامتنان لجنابكم الكريم، لما أبديتموه من تفانٍ ومهنيةٍ عاليةٍ
                  وروحٍ تنظيميةٍ رفيعة خلال مشاركتكم الفاعلة ضمن
                  <strong class="highlight-comm">«${safeComm}»</strong>
                  في تنظيم وإنجاح <strong>احتفالية تخرج الدفعة الأولى لمبادرة «1001 طفل رقمي»</strong>،
                  التي أُقيمت في قصر الثقافة بمحافظة النجف الأشرف بتاريخ <strong>27 تشرين الثاني 2026</strong>.
                </p>

                <p>
                  لقد كان لإخلاصكم وانضباطكم وحسن أدائكم الأثر البالغ في إظهار هذا المحفل العلمي والتربوي
                  بالصورة المشرفة التي تليق بأطفالنا المبدعين وبمحافظتنا العزيزة، وتفخر شركتنا بأن تكونوا
                  شركاءً حقيقيين في صناعة هذا الإنجاز المجتمعي الرائد.
                </p>

                <p>
                  سائلين المولى عزّ وجلّ أن يبارك في جهودكم المخلصة، وأن يمنّ عليكم بدوام التوفيق والسداد
                  والمزيد من التقدم والعطاء خدمةً للمجتمع وبناءً لجيلٍ رقميٍّ واعد.
                </p>

                <div class="closing">مع فائق التقدير والاحترام...</div>
              </div>

              <!-- 6. التوقيع التنفيذي والنسخ ورمز التحقق -->
              <div class="bottom-grid">
                <div class="copies-qr-col">
                  <div class="copies-box">
                    <div class="copies-head">نسخة منه إلى :</div>
                    <ul>
                      <li>الأستاذ(ة) المعني(ة) — مع التقدير.</li>
                      <li>قسم المبادرات والمسؤولية المجتمعية — للحفظ.</li>
                      <li>الإضبارة التطوعية المعتمدة.</li>
                    </ul>
                  </div>
                  <div class="qr-verify">
                    <img src="${qr}" alt="QR التوثيق الرسمي" />
                    <div class="qr-meta">
                      <div class="qr-title">توثيق إلكتروني رسمي</div>
                      <div class="qr-sub" dir="ltr">${safeLetterNo}</div>
                      <div class="qr-sub">شركة المصدر • 2026</div>
                    </div>
                  </div>
                </div>

                <div class="signatory-col">
                  <div class="stamp-space"></div>
                  <div class="sig-line"></div>
                  <div class="sig-name js-sig-name" contenteditable="true">${safeSigName}</div>
                  <div class="sig-title js-sig-title" contenteditable="true">${safeSigTitle}</div>
                  <div class="sig-org">شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات</div>
                </div>
              </div>

              <!-- 7. تذييل ورق شركة المصدر الرسمي -->
              <footer class="letter-footer">
                <div class="ft-right">
                  <strong>شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات</strong>
                  <span>• النجف الأشرف – جمهورية العراق</span>
                </div>
                <div class="ft-left" dir="ltr">
                  <span>www.masdar.company</span>
                  <span>•</span>
                  <span>@masdar.iq</span>
                </div>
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
  <title>كتاب شكر وتقدير رسمي — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (${list.length})</title>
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
      size: A4 portrait;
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

    /* شريط الأدوات والتحكم المباشر قبل الطباعة (لا يُطبع) */
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 16px;
      background: linear-gradient(135deg, #081c3a 0%, #0d2b57 100%);
      color: #ffffff;
      padding: 13px 18px;
      border-radius: 12px;
      border-bottom: 3px solid #229ed9;
      box-shadow: 0 10px 28px rgba(8, 28, 58, 0.28);
      display: flex;
      flex-direction: column;
      gap: 10px;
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
      padding: 9px 20px;
      font-family: inherit;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
    }
    .btn-print:hover { filter: brightness(1.08); }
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
      width: 106px;
    }
    .tb-field input.short-num { width: 52px; text-align: center; }

    /* صفحة A4 عمودية مستقلة لكل كتاب شكر */
    .letter-page {
      width: 210mm;
      height: 297mm;
      margin: 0 auto 18px;
      background: #ffffff;
      padding: 9mm;
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.18);
      page-break-after: always;
      break-after: page;
      overflow: hidden;
      position: relative;
    }
    .letter-page:last-child {
      page-break-after: auto;
      break-after: auto;
    }

    /* الإطار المزدوج الفاخر بهوية شركة المصدر (كحلي + سماوي المصدر + خط ذهبي رفيع) */
    .outer-frame {
      width: 100%;
      height: 100%;
      border: 2.2pt solid #0b1f3a;
      padding: 2.2mm;
      position: relative;
      background: #ffffff;
    }
    .outer-frame::before {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      height: 3.5mm;
      background: linear-gradient(90deg, #0b1f3a 0%, #229ed9 50%, #0b1f3a 100%);
    }
    .outer-frame::after {
      content: "";
      position: absolute;
      bottom: 0;
      right: 0;
      left: 0;
      height: 2.4mm;
      background: linear-gradient(90deg, #0b1f3a 0%, #229ed9 50%, #0b1f3a 100%);
    }
    .inner-frame {
      width: 100%;
      height: 100%;
      border: 0.9pt solid #c59b38;
      padding: 6.5mm 10mm 5.5mm;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .watermark {
      position: absolute;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 112mm;
      height: auto;
      opacity: 0.045;
      pointer-events: none;
      z-index: 0;
    }
    .inner-frame > *:not(.watermark) {
      position: relative;
      z-index: 1;
    }

    /* الترويسة الرسمية لشركة المصدر */
    .letterhead {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 5mm;
      padding-bottom: 3.2mm;
      border-bottom: 2pt solid #0b1f3a;
      position: relative;
    }
    .letterhead::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -4.2pt;
      height: 1.4pt;
      background: linear-gradient(90deg, #229ed9 0%, #c59b38 50%, #229ed9 100%);
    }
    .lh-ar { text-align: right; line-height: 1.38; }
    .lh-country { font-size: 8.8pt; font-weight: 700; color: #475569; }
    .lh-company { font-size: 13pt; font-weight: 700; color: #0b1f3a; }
    .lh-dept { font-size: 9pt; font-weight: 700; color: #0284c7; }
    .lh-office { font-size: 8pt; font-weight: 500; color: #64748b; margin-top: 1px; }

    .lh-logo-box {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1mm 2mm;
    }
    .lh-logo {
      height: 15.5mm;
      width: auto;
      object-fit: contain;
      display: block;
    }

    .lh-en { text-align: left; line-height: 1.38; }
    .lh-country-en { font-size: 7.6pt; font-weight: 700; color: #475569; letter-spacing: 0.6px; }
    .lh-company-en { font-size: 11.2pt; font-weight: 700; color: #0b1f3a; letter-spacing: 0.4px; }
    .lh-dept-en { font-size: 8.2pt; font-weight: 700; color: #0284c7; }
    .lh-office-en { font-size: 7.4pt; font-weight: 500; color: #64748b; margin-top: 1px; }

    /* شريط العدد والتاريخ */
    .meta-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 3.2mm;
      padding: 2mm 3.2mm;
      background: #f8fafc;
      border: 0.6pt solid #cbd5e1;
      border-right: 3pt solid #229ed9;
      border-radius: 2mm;
    }
    .meta-right { display: flex; flex-direction: column; gap: 1mm; }
    .meta-line { display: flex; align-items: center; gap: 6px; font-size: 9.6pt; }
    .meta-lbl { font-weight: 700; color: #0b1f3a; min-width: 44px; }
    .meta-val { font-family: "PNU", "Consolas", sans-serif; font-weight: 700; color: #0f172a; }
    .meta-left { text-align: left; }
    .doc-badge {
      display: inline-block;
      background: #0b1f3a;
      color: #f3d27a;
      font-size: 8pt;
      font-weight: 700;
      padding: 1mm 3mm;
      border-radius: 1.5mm;
      border: 0.5pt solid #c59b38;
    }
    .vol-ref {
      margin-top: 1mm;
      font-size: 8.2pt;
      font-weight: 700;
      color: #475569;
    }
    .vol-ref span { font-family: "Consolas", monospace; color: #0284c7; }

    /* البسملة والعنوان */
    .title-area {
      text-align: center;
      margin-top: 3.2mm;
    }
    .bismillah {
      font-size: 10.8pt;
      font-weight: 700;
      color: #334155;
      margin-bottom: 2mm;
    }
    .subject-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4mm;
      padding: 1.5mm 7mm;
      border-top: 1.4pt solid #0b1f3a;
      border-bottom: 1.4pt solid #0b1f3a;
      background: linear-gradient(90deg, transparent 0%, #f0f9ff 20%, #f0f9ff 80%, transparent 100%);
    }
    .subject-rule {
      width: 9mm;
      height: 1.5pt;
      background: #c59b38;
      display: inline-block;
    }
    .subject-title {
      margin: 0;
      font-size: 16pt;
      font-weight: 700;
      color: #0b1f3a;
      letter-spacing: 0.2px;
    }

    /* المخاطَب */
    .recipient-box {
      margin-top: 3.8mm;
      padding: 2.6mm 4.5mm;
      background: linear-gradient(270deg, #f0f9ff 0%, #ffffff 70%);
      border-right: 3.5pt solid #0b1f3a;
      border-top: 0.6pt solid #bae6fd;
      border-bottom: 0.6pt solid #bae6fd;
      border-left: 0.6pt solid #e2e8f0;
      border-radius: 1.8mm;
    }
    .recipient-line {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 6px;
      font-size: 13pt;
      font-weight: 700;
      color: #0b1f3a;
    }
    .recipient-prefix { color: #475569; font-size: 11.5pt; }
    .recipient-name {
      color: #0369a1;
      font-size: 14.5pt;
      border-bottom: 1.5pt solid #c59b38;
      padding-bottom: 1px;
    }
    .recipient-honorific { color: #0b1f3a; font-size: 12pt; }
    .recipient-role {
      margin-top: 1.2mm;
      font-size: 9.4pt;
      font-weight: 700;
      color: #475569;
    }

    /* متن الكتاب الرسمي */
    .letter-body {
      flex: 1;
      margin-top: 3.6mm;
      font-size: 11pt;
      line-height: 1.8;
      color: #0f172a;
      text-align: justify;
    }
    .greeting {
      font-size: 11.6pt;
      font-weight: 700;
      color: #0b1f3a;
      margin-bottom: 2.2mm;
    }
    .letter-body p {
      margin: 0 0 2.8mm;
      text-indent: 7mm;
    }
    .highlight-comm {
      color: #0369a1;
    }
    .closing {
      margin-top: 3.2mm;
      text-align: center;
      font-size: 11.6pt;
      font-weight: 700;
      color: #0b1f3a;
    }

    /* التوقيع والنسخ والـ QR */
    .bottom-grid {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 8mm;
      margin-top: 2mm;
      padding-bottom: 2.5mm;
    }
    .copies-qr-col {
      display: flex;
      flex-direction: column;
      gap: 2.4mm;
      max-width: 84mm;
    }
    .copies-box {
      font-size: 8.2pt;
      color: #334155;
      line-height: 1.52;
    }
    .copies-head {
      font-weight: 700;
      color: #0b1f3a;
      text-decoration: underline;
      margin-bottom: 0.8mm;
    }
    .copies-box ul {
      margin: 0;
      padding: 0 14px 0 0;
      list-style: disc;
    }
    .qr-verify {
      display: inline-flex;
      align-items: center;
      gap: 2.2mm;
      padding: 1.4mm 2.2mm;
      border: 0.6pt solid #cbd5e1;
      border-radius: 2mm;
      background: #f8fafc;
      width: fit-content;
    }
    .qr-verify img {
      width: 15.5mm;
      height: 15.5mm;
      display: block;
      background: #ffffff;
      padding: 0.5mm;
      border: 0.5pt solid #229ed9;
      border-radius: 1.2mm;
    }
    .qr-meta { line-height: 1.38; }
    .qr-title { font-size: 7.5pt; font-weight: 700; color: #0b1f3a; }
    .qr-sub { font-size: 7pt; font-family: "PNU", "Consolas", sans-serif; color: #475569; font-weight: 700; }

    .signatory-col {
      width: 78mm;
      text-align: center;
      padding-left: 2mm;
    }
    .stamp-space {
      height: 12mm;
    }
    .sig-line {
      width: 56mm;
      height: 0;
      border-top: 1.2pt solid #0b1f3a;
      margin: 0 auto 2mm;
    }
    .sig-name {
      font-size: 12.4pt;
      font-weight: 700;
      color: #0b1f3a;
    }
    .sig-title {
      font-size: 10pt;
      font-weight: 700;
      color: #0284c7;
      margin-top: 0.6mm;
    }
    .sig-org {
      font-size: 8.2pt;
      font-weight: 700;
      color: #475569;
      margin-top: 0.8mm;
    }

    /* تذييل شركة المصدر الرسمي */
    .letter-footer {
      border-top: 1.4pt solid #0b1f3a;
      padding-top: 2mm;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6mm;
      font-size: 8.2pt;
      color: #334155;
    }
    .ft-right strong { color: #0b1f3a; margin-left: 4px; }
    .ft-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: "Consolas", "PNU", sans-serif;
      font-weight: 700;
      color: #0284c7;
    }

    [contenteditable="true"]:focus {
      outline: 1.5px dashed #229ed9;
      background: #f0f9ff;
      border-radius: 3px;
    }

    @media print {
      body { background: #ffffff; padding: 0; margin: 0; }
      .toolbar { display: none !important; }
      .letter-page {
        margin: 0;
        box-shadow: none;
        width: 210mm;
        height: 297mm;
      }
      [contenteditable="true"]:focus { outline: none; background: transparent; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="tb-top">
      <div>
        <div class="tb-title">كتاب الشكر والتقدير الرسمي — شركة المصدر لتكنولوجيا المعلومات وتطوير البرمجيات (${list.length} ${list.length === 1 ? 'كتاب' : 'كتاباً'})</div>
        <div class="tb-sub">ورق A4 عمودي • يمكنك تعديل العدد والتاريخ والموقّع أدناه أو النقر على أي نص في الكتاب لتعديله قبل الطباعة أو الحفظ كـ PDF</div>
      </div>
      <div class="tb-actions">
        <button class="btn-print" onclick="window.print()">🖨️ طباعة / حفظ PDF (A4)</button>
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
        const pages = document.querySelectorAll('.letter-page');
        pages.forEach(function (pg, idx) {
          const code = prefix + String(start + idx).padStart(3, '0');
          const noEl = pg.querySelector('.js-letter-no');
          const dateEl = pg.querySelector('.js-letter-date');
          const qrSub = pg.querySelector('.qr-sub');
          const sigN = pg.querySelector('.js-sig-name');
          const sigT = pg.querySelector('.js-sig-title');
          if (noEl) noEl.textContent = code;
          if (qrSub) qrSub.textContent = code;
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
