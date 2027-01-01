import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Requests will fail if API key is missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

export type ItemCategory = "MEDICINE" | "HOUSEHOLD_GOOD";
export type ExpiryStatus = "VALID" | "EXPIRED" | "UNCLEAR";

export interface ExpirationInfo {
  status: ExpiryStatus;
  expiry_date_text: string;
  mfg_date_text?: string;
  days_remaining_text?: string;
  location_found?: string;
}

export interface MedicineAnalysisResult {
  item_category: ItemCategory;
  product_name: string;
  primary_purpose: string;
  primary_function?: string;
  expiration_info: ExpirationInfo;
  usage_instruction: string;
  how_to_use?: string;
  safety_alert: string;
  speech_script: string;
}

const ENGLISH_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatDateWord(day: number, month: number, year: number, lang: "vi" | "en"): string {
  if (month < 1 || month > 12 || day < 1 || day > 31 || !Number.isFinite(year)) return "";
  const fullYear = year < 100 ? 2000 + year : year;
  if (lang === "en") {
    return `${day} ${ENGLISH_MONTHS[month - 1]} ${fullYear}`;
  }
  return `${day} tháng ${month} năm ${fullYear}`;
}

function formatMonthYearWord(month: number, year: number, lang: "vi" | "en"): string {
  if (month < 1 || month > 12 || !Number.isFinite(year)) return "";
  const fullYear = year < 100 ? 2000 + year : year;
  if (lang === "en") {
    return `${ENGLISH_MONTHS[month - 1]} ${fullYear}`;
  }
  return `tháng ${month} năm ${fullYear}`;
}

function convertUnambiguousNumericDates(text: string, lang: "vi" | "en", assumeDmy = true): string {
  if (!text) return "";
  let out = text;

  // ISO YYYY-MM-DD
  out = out.replace(/\b(20\d{2})[\/\-\.](0?[1-9]|1[0-2])[\/\-\.](0?[1-9]|[12]\d|3[01])\b/g, (_m, y, mo, d) =>
    formatDateWord(parseInt(d, 10), parseInt(mo, 10), parseInt(y, 10), lang)
  );

  // Full 3-part date A/B/YYYY
  out = out.replace(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})\b/g, (match, p1Str, p2Str, yStr) => {
    const p1 = parseInt(p1Str, 10);
    const p2 = parseInt(p2Str, 10);
    const year = parseInt(yStr, 10);
    if (p1 > 12 && p2 >= 1 && p2 <= 12) return formatDateWord(p1, p2, year, lang);
    if (p2 > 12 && p1 >= 1 && p1 <= 12) return formatDateWord(p2, p1, year, lang);
    if (p1 === p2 && p1 >= 1 && p1 <= 12) return formatDateWord(p1, p2, year, lang);
    if (p1 >= 1 && p1 <= 12 && p2 >= 1 && p2 <= 12 && assumeDmy) {
      return formatDateWord(p1, p2, year, lang);
    }
    return match;
  });

  // Month/Year MM/YYYY (avoid matching the tail of a 3-part date like 05/06/2027)
  out = out.replace(/(?<![\d\/\-\.])(0?[1-9]|1[0-2])[\/\-\.](20\d{2})\b/g, (_m, mo, y) =>
    formatMonthYearWord(parseInt(mo, 10), parseInt(y, 10), lang)
  );

  return out;
}

function isAmbiguousNumericDate(rawDate: string): boolean {
  if (!rawDate) return false;
  const m = rawDate.match(/\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/);
  if (!m) return false;
  const p1 = parseInt(m[1], 10);
  const p2 = parseInt(m[2], 10);
  return p1 >= 1 && p1 <= 12 && p2 >= 1 && p2 <= 12 && p1 !== p2;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "50mb" }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    const lang = String(req.query.lang || "").toLowerCase();
    const appName = lang === "en" ? "HelpMeRead" : lang === "vi" ? "ĐọcGiùmTôi" : "ĐọcGiùmTôi / HelpMeRead";
    res.json({ status: "ok", app: appName });
  });

  // Google Search Console verification file
  app.get("/google131040c41829c0ec.html", (req, res) => {
    res.type("text/html").send("google-site-verification: google131040c41829c0ec.html");
  });

  // Bilingual TTS Audio Proxy endpoint (tl=vi or tl=en)
  app.get("/api/tts", async (req, res) => {
    try {
      const text = ((req.query.text as string) || "").trim();
      const rawLang = String(req.query.lang || "vi").toLowerCase();
      const lang: "vi" | "en" = rawLang === "en" ? "en" : "vi";
      if (!text) {
        return res.status(400).send("Text is required");
      }
      if (text.length > 500) {
        return res.status(400).send("Text is too long (max 500 characters)");
      }

      const encoded = encodeURIComponent(text);
      const googleTTSUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`;

      const response = await fetch(googleTTSUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://translate.google.com/",
        },
      });

      if (!response.ok) {
        return res.status(response.status).send("TTS upstream error");
      }

      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "public, max-age=86400");
      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err: any) {
      console.error("TTS proxy error:", err);
      res.status(500).send("Failed to generate TTS audio");
    }
  });

  // Analyze medicine image/prescription endpoint
  app.post("/api/analyze-medicine", async (req, res) => {
    const reqLang: "vi" | "en" = String(req.body?.language || "vi").toLowerCase() === "en" ? "en" : "vi";
    const isEn = reqLang === "en";
    try {
      const body = req.body && typeof req.body === "object" ? req.body : {};
      const { imageBase64, mimeType = "image/jpeg", textQuery, scanMode, step, previousItemName } = body;
      const cleanQuery = typeof textQuery === "string" ? textQuery.trim() : "";
      const hasImageInput = typeof imageBase64 === "string" && imageBase64.trim().length > 0;

      if (!hasImageInput && !cleanQuery) {
        return res.status(400).json({
          success: false,
          error: isEn
            ? "Please provide a photo of the package or type a product name."
            : "Vui lòng cung cấp hình ảnh vỏ thuốc hoặc tên thuốc cần tra cứu.",
        });
      }

      let validatedBase64: string | null = null;
      let validatedMimeType = typeof mimeType === "string" && /^image\/(jpeg|jpg|png|webp|gif|heic|heif)$/i.test(mimeType)
        ? mimeType
        : "image/jpeg";

      if (hasImageInput) {
        const trimmedImg = imageBase64.trim();
        let rawB64 = trimmedImg;
        if (trimmedImg.startsWith("data:")) {
          const match = trimmedImg.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif|heic|heif));base64,(.+)$/i);
          if (!match) {
            return res.status(400).json({
              success: false,
              error: isEn
                ? "Invalid image format. Please upload a JPG, PNG, or WebP photo."
                : "Định dạng ảnh không hợp lệ. Bác vui lòng chọn ảnh JPG, PNG hoặc WebP ạ.",
            });
          }
          validatedMimeType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
          rawB64 = match[2];
        }
        const compactB64 = rawB64.replace(/\s+/g, "");
        if (compactB64.length < 16 || !/^[A-Za-z0-9+/]+=*$/.test(compactB64)) {
          return res.status(400).json({
            success: false,
            error: isEn
              ? "Invalid image data. Please take the photo again."
              : "Dữ liệu hình ảnh không hợp lệ. Bác vui lòng chụp lại ạ.",
          });
        }
        validatedBase64 = compactB64;
      }

      const ai = getAI();

      const now = new Date();
      const currentDateWord = formatDateWord(now.getDate(), now.getMonth() + 1, now.getFullYear(), reqLang);
      const currentIsoDate = now.toISOString().split("T")[0]; // YYYY-MM-DD

      const isSecondSideMode = Boolean(step === 2 || previousItemName);

      const prompt = isEn ? `
You are HelpMeRead, an AI label reader and expiry-date checker designed for older adults and people with low vision.
Labels in the photo may be printed in English, Vietnamese, or both.
YOUR ENTIRE JSON OUTPUT MUST BE IN CLEAR, SIMPLE ENGLISH (no Vietnamese words except proper brand names if printed on the package).

SYSTEM DATE:
- TODAY: ${currentDateWord} (ISO: ${currentIsoDate}).
${isSecondSideMode ? `- SIDE 2 CONTEXT: The user just scanned side 1 of "${previousItemName || "previous item"}". This photo is to find the expiry date and verify it is the same product.` : ""}

========================================================================
MANDATORY DATE & EXPIRY RULES (CRITICAL):
========================================================================
1. ALWAYS WRITE & SPEAK DATES WITH THE MONTH AS A WORD:
   - Example: "5 June 2027" (NOT "05/06/2027" or "6/5/2027").
   - Month and year only: "June 2027" (NOT "06/2027").

2. VIETNAMESE LABELS & AMBIGUOUS DATE ORDER (NEVER GUESS):
   - Vietnamese labels usually use day/month/year (DD/MM/YYYY), e.g., when Vietnamese text such as "HSD", "NSX", "Ngày", "Hạn sử dụng", or a Vietnamese brand/address appears on the label.
   - If a printed date has both first two numbers <= 12 and different (for example "05/06/2027" or "03/08/26") AND there is NO clear clue whether it is day/month or month/day (for example, international/English packaging with no DD/MM vs MM/DD indicator and no month word):
     + DO NOT GUESS!
     + Set "status": "unclear" and "is_date_ambiguous": true.
     + Say clearly in "speech_text": "I see the date [raw text], but I cannot tell the day and month order for sure. Please check with a family member or show the full label."
   - If the photo is blurry, glared, or any digit of the date is hard to read:
     + DO NOT GUESS!
     + Set "status": "unclear".
     + Keep "speech_text" short and honest: "The date is too blurry to read clearly. Please retake the photo in better light or ask someone to check."

3. CLEARLY TELL EXPIRY DATE (HSD, EXP) APART FROM MANUFACTURE DATE (NSX, MFG):
   - EXPIRY labels: "HSD", "Hạn sử dụng", "EXP", "EXPIRY", "Best Before", "Use By", "BB", "BBE".
   - MANUFACTURE labels: "NSX", "Ngày sản xuất", "MFG", "MFD", "PROD", "DOM".
   - NEVER report NSX/MFG as the expiry date!
   - If a standalone date/number has NO label next to it: set "status": "unclear", put it in "Text_In_Phun_1", and say: "I see [number], but there is no expiry or manufacture label next to it. Please turn the package to find EXP or HSD."
   - If ONLY a manufacture date (NSX/MFG) is visible:
     + If a shelf-life rule is also visible (e.g., "12 months from manufacturing date" / "HSD 12 tháng kể từ NSX"): compute the expiry date from MFG + shelf life, set "is_calculated": true, write the date with the month as a word, and explain both dates in speech_text: "Manufactured on [MFG with word month]. Shelf life is [X] months, so it expires on [calculated EXP with word month]."
     + If NO shelf-life rule is visible: set "expiry_date": "Manufacture date only - expiry date not shown", "is_expired": false, and say: "I only see the manufacture date, [MFG with word month], not the expiry date. Please check another side."

4. "SEE PACKAGING" / "GHI TRÊN BAO BÌ" RULE:
   - If the label only says "See packaging", "Printed on bottom", "See cap", "Xem trên bao bì", "Ghi trên bao bì", "In dưới đáy", etc., with NO actual date stamped on this photo:
     + NEVER mark it as "success".
     + Set "status": "need_second_side", "expiry_date": "See packaging / bottom", "is_expired": false.
     + "safety_alert": "Label says: see packaging. Please scan the bottom or cap."
     + "speech_text": "The label says the date is printed on the packaging. Please flip to the bottom, cap, or seam and take another photo."

5. AFTER OPENING INSTRUCTIONS:
   - If you see text like "Use within 24 hours after opening" or "Dùng trong 3 ngày sau khi mở nắp", fill "after_opening_instruction" in English and include it in "speech_text".

6. ITEM CLASSIFICATION (item_type):
   - "MEDICINE": pills, blister packs, syrups, supplements, medical items.
   - "CONSUMER_GOODS": food, drinks, milk, snacks, condiments, shampoo, cosmetics.
   - "PERSONAL_ITEM": household/personal items without expiry dates (wallet, phone, keys, glasses, remote, kettle, fan, etc.). NEVER set "need_second_side" for PERSONAL_ITEM. Set "expiry_date": "Not applicable", "is_expired": false.
   - "UNKNOWN": empty/unrecognizable frame.

7. SPECIAL EDGE CASES:
   - Cross-product mismatch (Side 2 only): ${isSecondSideMode ? `Compare brand/logo/color/name with "${previousItemName}". If it is clearly a different item, set "status": "cross_product_mismatch".` : "Skip if not in Side 2 mode."}
   - Front of medicine/food box without any date: set "status": "need_second_side", still give item_name, usage_summary, and usage_instructions, and ask to flip to the back or bottom.
   - Individual snack packet / cut pill blister with NO date printed: set "status": "individual_pack". For medicine warn strongly NOT to take it if purchase date is unknown. For food remind not to eat if old or spoiled.
   - Short safety alerts (under 15 words). Short spoken text (under 45 words). Always use plain English words "expiry date" and "manufacture date" in "speech_text" instead of abbreviations HSD/EXP/NSX/MFG.
` : `
Bạn là Trợ lý AI ĐọcGiùmTôi đọc chữ và kiểm tra Hạn Sử Dụng (HSD) dành riêng cho người cao tuổi và người mắt kém.
Nhãn trên sản phẩm có thể viết bằng tiếng Việt, tiếng Anh hoặc cả hai.
TOÀN BỘ KẾT QUẢ JSON PHẢI TRẢ VỀ BẰNG TIẾNG VIỆT RÕ RÀNG, DỄ HIỂU.

THÔNG TIN THỜI GIAN HỆ THỐNG:
- NGÀY HIỆN TẠI: ${currentDateWord} (Định dạng Quốc tế: ${currentIsoDate}).
${isSecondSideMode ? `- BỐI CẢNH LƯỢT CHỤP MẶT 2: Người dùng vừa chụp mặt 1 của sản phẩm: "${previousItemName || 'Sản phẩm trước'}". Lượt chụp này là để tìm Hạn Sử Dụng (HSD) và đối chiếu xác thực sản phẩm.` : ''}

========================================================================
QUY TẮC BẮT BUỘC VỀ NGÀY THÁNG & HẠN SỬ DỤNG (CỰC KỲ QUAN TRỌNG):
========================================================================

0. LUÔN ĐỌC VÀ VIẾT TÊN THÁNG BẰNG CHỮ (KHÔNG VIẾT SỐ ĐƠN THUẦN):
- Ví dụ đúng: "5 tháng 6 năm 2027" (hoặc chỉ tháng/năm: "tháng 6 năm 2027").
- KHÔNG viết kiểu mơ hồ như "05/06/2027" trong "speech_text" hay "expiry_date" nếu đã xác định rõ ngày tháng.
- Nhãn sản phẩm Việt Nam thường dùng thứ tự: ngày / tháng / năm (DD/MM/YYYY).
- NẾU thứ tự ngày/tháng KHÔNG RÕ RÀNG (ví dụ bao bì nước ngoài/tiếng Anh ghi "05/06/2027" mà không rõ ngày trước hay tháng trước, không có chữ tiếng Việt hay ký hiệu DD/MM) HOẶC ảnh bị mờ/lóa không chắc chắn con số:
  + TUYỆT ĐỐI KHÔNG ĐƯỢC ĐOÁN!
  + Bắt buộc gán "status": "unclear", "is_date_ambiguous": true.
  + Nói rõ trong "speech_text": "Dạ cháu thấy dãy số [dãy số] nhưng không chắc thứ tự ngày hay tháng, hoặc ảnh hơi mờ. Bác nhờ con cháu xem lại giúp ạ."

1. KHÔNG ĐƯỢC TỰ SUY ĐOÁN (KHI THẤY DÃY SỐ ĐƠN LẺ KHÔNG CÓ NHÃN):
- Nếu chỉ thấy một dãy số/ngày tháng (ví dụ: "14.05.26", "14.05.26 B1", "10/01/2026", "260514") mà KHÔNG CÓ chữ nhãn đi kèm (như HSD, EXP, Best Before, NSX, MFG, PROD):
  + TUYỆT ĐỐI KHÔNG được tự ý khẳng định đó là "Hạn sử dụng" hay "Ngày sản xuất".
  + Bắt buộc gán "status": "unclear".
  + Điền "Text_In_Phun_1" = dãy số thấy được.
  + Gán "speech_text": "Dạ cháu tìm thấy dãy số [dãy số] nhưng không có chữ hạn sử dụng hay ngày sản xuất đi kèm. Bác xoay gói tìm chữ HSD hoặc đưa mặt trước lên giúp cháu ạ!"

2. CHỈ XÁC NHẬN HSD (HẠN SỬ DỤNG) KHI:
- Thấy rõ các chữ: "HSD", "Hạn sử dụng", "EXP", "EXPIRY", "Best Before", "Use By", "BB", "BBE" ngay cạnh hoặc ngay phía trên/dưới dãy số.
- Khi đó mới gán làm HSD trực tiếp ("is_calculated": false, "status": "success"), ghi ngày tháng có tên tháng bằng chữ (ví dụ: "5 tháng 6 năm 2027").
- NẾU NHÌN THẤY HSD THÌ BẮT BUỘC ĐỌC RÕ TRONG LỜI NÓI: "Dạ sản phẩm này có hạn sử dụng đến ngày [ngày] tháng [tháng] năm [năm] ạ!"

3. PHÂN BIỆT RÕ NSX (NGÀY SẢN XUẤT) VỚI HSD:
- Thấy rõ các chữ: "NSX", "Ngày sản xuất", "MFG", "MFD", "PROD", "DOM" ngay cạnh hoặc ngay phía trên/dưới dãy số.
- TUYỆT ĐỐI CẤM KHÔNG ĐƯỢC gán ngày này làm HSD.
- NẾU có dòng chữ thời hạn (Ví dụ "Hạn sử dụng 12 tháng kể từ NSX"): Lấy [NSX] + [Thời hạn] -> Tính ra HSD mới ("is_calculated": true, viết rõ tên tháng bằng chữ).
  * Mẫu phát âm: "Dạ sản phẩm này sản xuất ngày [NSX có chữ tháng], hạn sử dụng [X] tháng nên Bác dùng tốt đến ngày [HSD có chữ tháng] ạ!"
- NẾU KHÔNG có dòng chữ thời hạn:
  * "expiry_date": "Chỉ có NSX - Chưa rõ HSD", "is_expired": false.
  * Mẫu phát âm ngắn gọn (Thực phẩm): "Dạ chỉ thấy ngày sản xuất là [NSX có chữ tháng], chưa rõ hạn dùng. Bác nhờ con cháu xem lại giúp ạ!"
  * Mẫu phát âm ngắn gọn (Thuốc): "Bác ơi, chỉ thấy ngày sản xuất là [NSX có chữ tháng] chứ chưa rõ hạn dùng. Bác nhờ con cháu kiểm tra lại giúp ạ!"

4. QUY TẮC ĐẶC BIỆT KHI NSX VÀ HSD ĐƯỢC GHI LÀ "GHI TRÊN BAO BÌ" / "XEM TRÊN BAO BÌ" / "IN DƯỚI ĐÁY":
- Nếu trên ảnh chỉ có dòng chữ chỉ dẫn ("xem trên bao bì", "ghi trên bao bì", "in dưới đáy hộp", "see packaging", "printed on cap"...) mà CHƯA THẤY dãy số in phun ngày tháng cụ thể:
  + TUYỆT ĐỐI CẤM gán là "success".
  + BẮT BUỘC gán "status": "need_second_side", "expiry_date": "Xem trên bao bì / đáy hộp", "is_expired": false.
  + "safety_alert": "Bao bì ghi: Xem trên bao bì. Bác lật đáy hoặc nắp chụp tiếp ạ!"
  + "speech_text": "Dạ bao bì ghi ngày in trên bao bì. Bác lật sang mặt đáy, nắp hộp hoặc viền túi rồi bấm chụp tiếp ở dưới để cháu đọc cho Bác ạ!"

5. NẾU ẢNH BỊ MỜ / THIẾU TÊN SẢN PHẨM:
- Nếu chỉ quay mặt hông/mặt đáy/gói lẻ không có tên thương hiệu sản phẩm: Gán "status": "unclear" hoặc "need_second_side" và nhắc đưa mặt chính/mặt trước vào khung hình.

6. BẢO QUẢN & SAU KHI MỞ NẮP:
- Nếu quét thấy hướng dẫn sau khi mở nắp (Ví dụ: "Dùng trong 24 giờ sau khi mở nắp"): điền vào "after_opening_instruction" và đọc kèm trong "speech_text".

7. XỬ LÝ KHI CHỮ QUÁ NHỎ, MỜ HOẶC KHÔNG CHẮC CHẮN:
- Gán "status": "unclear".
- Speech_text NGẮN GỌN (dưới 20 từ): "Dạ chưa thấy rõ hạn sử dụng, Bác chụp lại rõ hơn hoặc nhờ con cháu xem giúp ạ."

CẤM: KHÔNG BAO GIỜ DÙNG "nhé ạ", "nha" MÀ CHỈ DÙNG "ạ".

========================================================================
YÊU CẦU XỬ LÝ THEO TỪNG LOẠI ĐỒ VẬT VÀ TÌNH HUỐNG:
========================================================================
1. "item_type": "MEDICINE" | "CONSUMER_GOODS" | "PERSONAL_ITEM" | "UNKNOWN".
2. Cross-product (Lượt 2): ${isSecondSideMode ? `So sánh logo/tên/màu với "${previousItemName}". Nếu là sản phẩm khác hoàn toàn -> gán "status": "cross_product_mismatch".` : "Bỏ qua nếu không ở lượt 2."}
3. Đồ gia dụng / đồ cá nhân (PERSONAL_ITEM): KHÔNG CÓ HSD -> luôn "status": "success", "expiry_date": "Không áp dụng", "is_expired": false. Không bao giờ bảo lật hộp.
4. Mặt trước hộp thuốc / đồ ăn chưa có HSD -> "status": "need_second_side", vẫn đọc tên + công dụng + cách dùng.
5. Gói bánh lẻ / vỉ thuốc xé lẻ không in HSD -> "status": "individual_pack". Nếu là thuốc cảnh báo tuyệt đối không uống nếu không nhớ ngày mua.
6. Cảnh báo an toàn (safety_alert): CỰC KỲ NGẮN GỌN (dưới 15 từ). Nếu bình thường để "".
7. "speech_text": dưới 45 từ, lễ phép ("Bác", "Cháu", kết câu "ạ"), không viết tắt HSD/NSX/EXP/MFG mà đọc thành "hạn sử dụng" và "ngày sản xuất".
`;

      const contents: any = [];

      if (validatedBase64) {
        contents.push({
          inlineData: {
            mimeType: validatedMimeType,
            data: validatedBase64,
          },
        });
      }

      contents.push({
        text: prompt + (cleanQuery ? `\n${isEn ? "Additional user note" : "Ghi chú bổ sung từ người dùng"}: ${cleanQuery}` : ""),
      });

      const responseSchemaConfig = {
        type: Type.OBJECT,
        properties: {
          status: {
            type: Type.STRING,
            enum: ["success", "unclear", "not_found", "need_second_side", "individual_pack", "cross_product_mismatch"],
            description: "Trạng thái phân tích: 'success', 'need_second_side' (chụp mặt trước thiếu HSD), 'individual_pack' (gói lẻ bóc ra), 'cross_product_mismatch' (chụp nhầm đồ ở mặt 2), 'unclear' (ảnh mờ/lóa/run), hoặc 'not_found'",
          },
          item_type: {
            type: Type.STRING,
            enum: ["MEDICINE", "CONSUMER_GOODS", "PERSONAL_ITEM", "UNKNOWN"],
            description: "Nhóm đồ vật: 'MEDICINE', 'CONSUMER_GOODS', 'PERSONAL_ITEM', hoặc 'UNKNOWN'",
          },
          item_name: {
            type: Type.STRING,
            description: "Tên sản phẩm/đồ vật rõ ràng, kèm phiên âm nếu là tiếng Anh",
          },
          Text_In_Phun_1: {
            type: Type.STRING,
            description: "BƯỚC 1: Trích xuất chính xác chuỗi số + chữ đi sát nó trên bao bì. Ví dụ: 'NSX 10/01/2026', 'EXP 20/12/2026', hoặc '10/01/2026'",
          },
          Text_Chu_Nho_xung_quanh: {
            type: Type.STRING,
            description: "BƯỚC 1: Trích xuất chính xác dòng chữ nhỏ quy định thời hạn nếu có. Ví dụ: 'Hạn sử dụng 12 tháng kể từ ngày sản xuất', hoặc rỗng ''",
          },
          after_opening_instruction: {
            type: Type.STRING,
            description: "Hướng dẫn bảo quản sau khi mở nắp nếu có (ví dụ: 'Dùng trong 24 giờ sau khi mở nắp', 'Dùng trong 3 ngày sau khi mở'), hoặc rỗng ''",
          },
          detected_mfg_date: {
            type: Type.STRING,
            description: "Ngày sản xuất tìm thấy (NSX/MFG/PROD), ví dụ '10/01/2026', hoặc để rỗng '' nếu không có",
          },
          has_mfg_label: {
            type: Type.BOOLEAN,
            description: "true nếu trên bao bì có nhãn NSX/MFG/Ngày sản xuất/PROD, false nếu không có",
          },
          detected_shelf_life: {
            type: Type.STRING,
            description: "Dòng quy định thời hạn phát hiện trên bao bì, ví dụ '12 tháng', '24 tháng', hoặc để rỗng ''",
          },
          shelf_life_months: {
            type: Type.INTEGER,
            description: "Số tháng quy định của hạn sử dụng nếu có (ví dụ 12, 24, 36) hoặc 0 nếu không có",
          },
          is_calculated: {
            type: Type.BOOLEAN,
            description: "true nếu HSD được tính tự động từ [mfg_date] + [shelf_life], false nếu HSD in trực tiếp",
          },
          calculated_expiry_date: {
            type: Type.STRING,
            description: "Hạn sử dụng cuối cùng DD/MM/YYYY (đã cộng từ NSX nếu cần), 'Không tìm thấy' hoặc 'Không áp dụng'",
          },
          mfg_date: {
            type: Type.STRING,
            description: "Ngày sản xuất (NSX/MFG/PROD) nếu tìm thấy, ví dụ '10/01/2026', hoặc để rỗng '' nếu không có",
          },
          shelf_life_text: {
            type: Type.STRING,
            description: "Quy định thời hạn sử dụng trên bao bì nếu có, ví dụ '12 tháng kể từ NSX', '24 tháng', hoặc rỗng ''",
          },
          expiry_calculation_note: {
            type: Type.STRING,
            description: "Ghi chú phép tính HSD từ NSX nếu phải cộng tháng, ví dụ 'Tính từ NSX: 10/01/2026 + 12 tháng = 10/01/2027', hoặc rỗng ''",
          },
          expiry_date: {
            type: Type.STRING,
            description: "Hạn sử dụng cuối cùng DD/MM/YYYY (đã tính từ NSX nếu cần), 'Không tìm thấy' hoặc 'Không áp dụng'",
          },
          is_expired: {
            type: Type.BOOLEAN,
            description: "true nếu HSD trước ngày hiện tại, false nếu còn hạn hoặc không áp dụng",
          },
          usage_summary: {
            type: Type.STRING,
            description: "Tóm tắt công dụng / lợi ích / chức năng chính của đồ vật trong 1 câu ngắn gọn",
          },
          usage_instructions: {
            type: Type.STRING,
            description: "Hướng dẫn cách dùng / liều lượng / lời nhắc tiện ích theo quy tắc từng loại đồ vật.",
          },
          safety_alert: {
            type: Type.STRING,
            description: "Cảnh báo nguy hiểm hoặc lưu ý đặc biệt nếu có. Để rỗng '' nếu không có cảnh báo nào.",
          },
          is_date_ambiguous: {
            type: Type.BOOLEAN,
            description: "true if the printed date order (DD/MM vs MM/DD) is unclear/ambiguous or digits are blurry and should not be guessed",
          },
          speech_text: {
            type: Type.STRING,
            description: isEn
              ? "Short spoken English script under 45 words. Always say dates with the month as a word (e.g. '5 June 2027'). Say 'expiry date' and 'manufacture date' instead of abbreviations. Never guess blurry or ambiguous dates."
              : "Đoạn văn hoàn chỉnh dưới 45 từ để đọc thành tiếng tiếng Việt. Luôn nói tên tháng bằng chữ (ví dụ '5 tháng 6 năm 2027'). Nói 'hạn sử dụng' và 'ngày sản xuất' thay vì viết tắt. Không bao giờ đoán ngày mờ hoặc thứ tự không rõ. Kết thúc bằng từ 'ạ'.",
          },
        },
        required: [
          "status",
          "item_type",
          "item_name",
          "Text_In_Phun_1",
          "Text_Chu_Nho_xung_quanh",
          "detected_mfg_date",
          "has_mfg_label",
          "detected_shelf_life",
          "shelf_life_months",
          "is_calculated",
          "calculated_expiry_date",
          "expiry_date",
          "is_expired",
          "usage_summary",
          "usage_instructions",
          "safety_alert",
          "speech_text",
        ],
      };

      // Performance & Routing:
      // Multi-tier model routing: gemini-3.1-flash-lite, gemini-3.8-flash, gemini-flash-latest
      const candidateModels = [
        "gemini-3.1-flash-lite",
        "gemini-3.8-flash",
        "gemini-flash-latest",
      ];

      let lastError: any = null;
      let parsedData: any = null;

      for (const modelName of candidateModels) {
        for (let attempt = 1; attempt <= 2; attempt++) {
          try {
            console.log(`Analyzing image with model: ${modelName} (attempt ${attempt}/2)... (Step: ${step || 1}, Side2: ${isSecondSideMode})`);
            const modelConfig: any = {
              systemInstruction: isEn
                ? `You are HelpMeRead, a label and expiry-date reader for older adults.
Product labels in the photo may be in English, Vietnamese, or both.
Respond strictly in clear, simple English matching the JSON schema.

CRITICAL RULES:
1. Report what is clearly visible. Distinguish expiry date (HSD, EXP, Best Before, Use By) from manufacture date (NSX, MFG, PROD, DOM). NEVER treat MFG/NSX as expiry.
2. Vietnamese labels usually use day/month/year (DD/MM/YYYY).
3. ALWAYS write and speak dates with the month as a word (e.g., "5 June 2027", "June 2027").
4. If the date order is ambiguous (e.g. both first numbers <= 12 with no clue) OR the photo is blurry, set status="unclear", is_date_ambiguous=true, say so honestly, and NEVER guess.
5. Only return status="need_second_side" when no date is printed on this side (or it only says "see packaging").`
                : `Bạn là ĐọcGiùmTôi, Trợ lý AI đọc chữ và hướng dẫn sử dụng sản phẩm dành cho người cao tuổi.
Nhãn trên ảnh có thể bằng tiếng Việt hoặc tiếng Anh. Trả về JSON thuần bằng tiếng Việt đúng schema.

QUY TẮC TỐI CAO:
1. Phân biệt rõ Hạn sử dụng (HSD, EXP, Best Before, Use By) và Ngày sản xuất (NSX, MFG, PROD, DOM). Không bao giờ báo NSX là HSD.
2. Nhãn Việt Nam thường dùng thứ tự ngày/tháng/năm (DD/MM/YYYY).
3. Luôn ghi và đọc ngày với tên tháng bằng chữ (ví dụ: "5 tháng 6 năm 2027").
4. Nếu thứ tự ngày/tháng không rõ ràng hoặc ảnh mờ/lóa: gán status="unclear", is_date_ambiguous=true, nói rõ và TUYỆT ĐỐI KHÔNG đoán.
5. Chỉ gán "need_second_side" khi mặt này hoàn toàn không có ngày hoặc chỉ ghi "xem trên bao bì".`,
              responseMimeType: "application/json",
              responseSchema: responseSchemaConfig,
            };
            if (modelName === "gemini-3.8-flash") {
              modelConfig.thinkingConfig = {
                thinkingLevel: ThinkingLevel.LOW,
              };
            } else if (modelName === "gemini-3.1-flash-lite") {
              modelConfig.thinkingConfig = {
                thinkingLevel: ThinkingLevel.MINIMAL,
              };
            }

            const response = await ai.models.generateContent({
              model: modelName,
              contents: { parts: contents },
              config: modelConfig,
            });

          const resultText = response.text?.trim();
          if (resultText) {
            const rawJson = JSON.parse(resultText);

            // Normalize & populate complete structure
            let rawType = (rawJson.item_type || "").toUpperCase();
            if (rawType.includes("MEDICINE") || rawType.includes("THUỐC")) {
              rawType = "MEDICINE";
            } else if (
              rawType.includes("PERSONAL") ||
              rawType.includes("HOUSEHOLD") ||
              rawType.includes("GIA DỤNG") ||
              rawType.includes("VÍ") ||
              rawType.includes("ĐIỆN THOẠI") ||
              rawType.includes("CHÌA KHÓA") ||
              rawType.includes("KÍNH") ||
              rawType.includes("ĐIỀU KHIỂN") ||
              rawType.includes("QUẠT") ||
              rawType.includes("NỒI")
            ) {
              rawType = "PERSONAL_ITEM";
            } else if (rawType.includes("CONSUMER") || rawType.includes("FOOD")) {
              rawType = "CONSUMER_GOODS";
            } else if (rawType === "UNKNOWN") {
              rawType = "UNKNOWN";
            } else {
              rawType = "CONSUMER_GOODS";
            }

            let status = rawJson.status || "success";
            const itemType = rawType;
            const isPersonalItem = itemType === "PERSONAL_ITEM";

            // Đồ gia dụng và đồ cá nhân KHÔNG CÓ HSD -> Tuyệt đối không để need_second_side
            if (isPersonalItem && status === "need_second_side") {
              status = "success";
            }

            const itemName = rawJson.item_name || (previousItemName || (isEn ? "Product" : "Sản phẩm"));
            let isNeedSecondSide = status === "need_second_side" && !isPersonalItem;
            let isIndividualPack = status === "individual_pack";
            const isCrossMismatch = status === "cross_product_mismatch";
            let isDateAmbiguous = Boolean(rawJson.is_date_ambiguous);

            const textInPhun1 = (rawJson.Text_In_Phun_1 || rawJson.raw_text_inkjet || "").trim();
            const textChuNho = (rawJson.Text_Chu_Nho_xung_quanh || rawJson.raw_text_fine_print || rawJson.detected_shelf_life || rawJson.shelf_life_text || "").trim();
            let afterOpeningInstruction = (rawJson.after_opening_instruction || "").trim();
            if (!afterOpeningInstruction && textChuNho) {
              const openMatch =
                textChuNho.match(/(dùng|sử dụng).{0,30}(sau khi mở|sau khi bóc|sau khi khui).{0,30}/i) ||
                textChuNho.match(/sau khi mở.{0,30}(dùng|sử dụng|bảo quản).{0,30}/i) ||
                textChuNho.match(/(use|consume).{0,30}after opening.{0,30}/i);
              if (openMatch) {
                afterOpeningInstruction = openMatch[0];
              }
            }

            let rawDetectedMfg = (rawJson.detected_mfg_date || rawJson.mfg_date || "").trim();
            let isMfgInPhun = Boolean(textInPhun1.match(/NSX|MFG|MFD|PROD|DOM|Ngày\s*sản\s*xuất|Manufactur/i));
            if (!rawDetectedMfg && isMfgInPhun) {
              const dMatch = textInPhun1.match(/\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}/);
              if (dMatch) rawDetectedMfg = dMatch[0];
            }

            const hasMfgLabel = Boolean(rawJson.has_mfg_label || isMfgInPhun || Boolean(rawDetectedMfg));
            const rawDetectedShelfLife = textChuNho;
            let shelfLifeMonths = typeof rawJson.shelf_life_months === "number" ? rawJson.shelf_life_months : 0;
            let isCalculated = Boolean(rawJson.is_calculated);
            let calculatedExpiryDate = (rawJson.calculated_expiry_date || "").trim();
            let calculationNote = (rawJson.expiry_calculation_note || "").trim();

            if (shelfLifeMonths === 0 && rawDetectedShelfLife) {
              const mMatch = rawDetectedShelfLife.match(/(\d+)\s*(tháng|thang|months?|mo)/i);
              const yMatch = rawDetectedShelfLife.match(/(\d+)\s*(năm|nam|years?|yr)/i);
              if (mMatch) {
                shelfLifeMonths = parseInt(mMatch[1], 10);
              } else if (yMatch) {
                shelfLifeMonths = parseInt(yMatch[1], 10) * 12;
              }
            }

            const isVietnameseLabelContext = Boolean(
              /\b(HSD|NSX|Ngày\s*sản\s*xuất|Hạn\s*sử\s*dụng|tháng|năm|Việt\s*Nam|Vietnam)\b/i.test(
                `${textInPhun1} ${textChuNho} ${rawJson.item_name || ""}`
              )
            );
            const assumeDmy = reqLang === "vi" || isVietnameseLabelContext;

            // Case A: Only MFG/NSX found and NO shelf life specified
            const isOnlyMfgNoShelfLife =
              hasMfgLabel &&
              rawDetectedMfg &&
              shelfLifeMonths === 0 &&
              (!rawDetectedShelfLife || !rawDetectedShelfLife.match(/\d+/));

            // Case B: MFG + Shelf Life calculation (avoid guessing if date order is ambiguous)
            if (
              rawDetectedMfg &&
              (shelfLifeMonths > 0 || rawDetectedShelfLife) &&
              (calculatedExpiryDate === rawDetectedMfg ||
                !calculatedExpiryDate ||
                /không|none|not|unknown/i.test(calculatedExpiryDate))
            ) {
              let monthsToAdd = shelfLifeMonths;
              if (monthsToAdd === 0 && rawDetectedShelfLife) {
                const mMatch = rawDetectedShelfLife.match(/(\d+)\s*(tháng|thang|months?|mo)/i);
                const yMatch = rawDetectedShelfLife.match(/(\d+)\s*(năm|nam|years?|yr)/i);
                if (mMatch) monthsToAdd = parseInt(mMatch[1], 10);
                else if (yMatch) monthsToAdd = parseInt(yMatch[1], 10) * 12;
              }

              if (monthsToAdd > 0 && !(isDateAmbiguous || (!assumeDmy && isAmbiguousNumericDate(rawDetectedMfg)))) {
                const dateParts = rawDetectedMfg.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
                if (dateParts) {
                  let day = parseInt(dateParts[1], 10);
                  let month = parseInt(dateParts[2], 10);
                  const year = parseInt(dateParts[3], 10);
                  if (month > 12 && day <= 12) {
                    const tmp = day;
                    day = month;
                    month = tmp;
                  }
                  if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
                    const calcDate = new Date(year, month - 1, day);
                    calcDate.setMonth(calcDate.getMonth() + monthsToAdd);
                    const formattedMfg = formatDateWord(day, month, year, reqLang);
                    calculatedExpiryDate = formatDateWord(
                      calcDate.getDate(),
                      calcDate.getMonth() + 1,
                      calcDate.getFullYear(),
                      reqLang
                    );
                    isCalculated = true;
                    calculationNote = isEn
                      ? `From MFG: ${formattedMfg} + ${rawDetectedShelfLife || `${monthsToAdd} months`} = ${calculatedExpiryDate}`
                      : `Tính từ NSX: ${formattedMfg} + ${rawDetectedShelfLife || `${monthsToAdd} tháng`} = ${calculatedExpiryDate}`;
                  }
                }
              }
            }

            let rawExpiryDate = calculatedExpiryDate || (rawJson.expiry_date || "").trim();
            if (isOnlyMfgNoShelfLife) {
              rawExpiryDate = isEn
                ? "MFG only - expiry date not shown"
                : "Chỉ có NSX - Chưa thấy HSD";
              calculatedExpiryDate = "";
              isCalculated = false;
            }

            // Detect ambiguous raw numeric date only when not marked safe as DMY
            if (
              !isPersonalItem &&
              !isNeedSecondSide &&
              !isIndividualPack &&
              !isCrossMismatch &&
              rawExpiryDate &&
              isAmbiguousNumericDate(rawExpiryDate) &&
              !assumeDmy
            ) {
              isDateAmbiguous = true;
              status = "unclear";
            }

            // Format unambiguous dates with month as word
            if (!isDateAmbiguous) {
              rawExpiryDate = convertUnambiguousNumericDates(rawExpiryDate, reqLang, assumeDmy);
              rawDetectedMfg = convertUnambiguousNumericDates(rawDetectedMfg, reqLang, assumeDmy);
              calculatedExpiryDate = convertUnambiguousNumericDates(calculatedExpiryDate, reqLang, assumeDmy);
              calculationNote = convertUnambiguousNumericDates(calculationNote, reqLang, assumeDmy);
            }

            // Case C: Packaging says "See on packaging" / "Xem trên bao bì"
            const isGenericPackagingDate = Boolean(
              !isPersonalItem &&
                (!rawExpiryDate || !/\d{1,2}[\/\-\.]\d{2,4}|\b(January|February|March|April|May|June|July|August|September|October|November|December|tháng)\b/i.test(rawExpiryDate)) &&
                (/(xem|ghi|in)\s*(trên|dưới|ở)?\s*(bao\s*bì|đáy|nắp|thân|viền|mép)/i.test(rawExpiryDate) ||
                  /(xem|ghi|in)\s*(trên|dưới|ở)?\s*(bao\s*bì|đáy|nắp|thân|viền|mép)/i.test(textInPhun1) ||
                  /(nsx|hsd|exp|mfg).{0,30}(xem|ghi|in)\s*(trên|dưới|ở)?\s*(bao\s*bì|đáy|nắp|thân|viền|mép)/i.test(textChuNho) ||
                  /(see|printed)\s*(on|bottom|cap|pack|packaging|seam)/i.test(rawExpiryDate + " " + textInPhun1 + " " + textChuNho))
            );

            if (isGenericPackagingDate) {
              status = "need_second_side";
              isNeedSecondSide = true;
              rawExpiryDate = isEn ? "See packaging / bottom" : "Xem trên bao bì / đáy hộp";
              calculatedExpiryDate = "";
              isCalculated = false;
            }

            const expiryDate = isPersonalItem
              ? (isEn ? "Not applicable" : "Không áp dụng")
              : isNeedSecondSide
              ? (isGenericPackagingDate
                  ? (isEn ? "See packaging / bottom" : "Xem trên bao bì / đáy hộp")
                  : (isEn ? "Flip to back / bottom" : "Cần lật mặt sau/đáy"))
              : isIndividualPack
              ? (itemType === "MEDICINE"
                  ? (isEn ? "Single strip - No expiry date" : "Vỉ thuốc xé lẻ - Không có HSD")
                  : (isEn ? "Single pack - No expiry date" : "Gói bóc lẻ - Không ghi HSD"))
              : (rawExpiryDate || (isEn ? "Not found" : "Không tìm thấy"));

            const isExpired =
              isPersonalItem || isNeedSecondSide || isIndividualPack || isCrossMismatch || isOnlyMfgNoShelfLife || isDateAmbiguous
                ? false
                : Boolean(rawJson.is_expired);

            const usageSummary = rawJson.usage_summary || "";

            let defaultUsageInstructions = "";
            if (isEn) {
              if (isIndividualPack) {
                defaultUsageInstructions =
                  itemType === "MEDICINE"
                    ? "If you do not remember when you bought this medicine, do not take it."
                    : "If the outer box is old or the food looks spoiled, do not eat it.";
              } else if (isNeedSecondSide) {
                defaultUsageInstructions = "Flip to the back or bottom and take another photo to check the expiry date.";
              } else if (isCrossMismatch) {
                defaultUsageInstructions = `Please pick up ${previousItemName || "the previous item"} and scan its back side.`;
              } else if (isOnlyMfgNoShelfLife) {
                defaultUsageInstructions =
                  itemType === "MEDICINE"
                    ? "Ask a pharmacist or family member before taking this medicine."
                    : "Check the other sides of the package for the expiry date.";
              } else if (itemType === "MEDICINE") {
                defaultUsageInstructions = "Follow your doctor prescription or the package directions.";
              } else if (itemType === "PERSONAL_ITEM") {
                defaultUsageInstructions = "Keep this item in a familiar place so it is easy to find.";
              } else {
                defaultUsageInstructions = "Store in a cool, dry place and follow the label directions.";
              }
            } else {
              if (isIndividualPack) {
                defaultUsageInstructions =
                  itemType === "MEDICINE"
                    ? "Nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này để đảm bảo an toàn ạ."
                    : "Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.";
              } else if (isNeedSecondSide) {
                defaultUsageInstructions = "Bác lật mặt sau hoặc mặt đáy của hộp rồi bấm chụp lại để xem hạn sử dụng ạ.";
              } else if (isCrossMismatch) {
                defaultUsageInstructions = `Bác vui lòng lấy đúng ${previousItemName || "sản phẩm lúc nãy"} và chụp lại mặt sau ạ.`;
              } else if (isOnlyMfgNoShelfLife) {
                defaultUsageInstructions =
                  itemType === "MEDICINE"
                    ? "Bác hỏi lại dược sĩ hoặc người thân trước khi dùng thuốc này ạ."
                    : "Bác kiểm tra các mặt khác của bao bì để tìm hạn sử dụng ạ.";
              } else if (itemType === "MEDICINE") {
                defaultUsageInstructions = "Bác dùng theo đơn thuốc của bác sĩ hoặc hướng dẫn trên bao bì ạ.";
              } else if (itemType === "PERSONAL_ITEM") {
                defaultUsageInstructions = "Bác nhớ cất gọn gàng vào nơi quen thuộc để dễ tìm khi cần ạ!";
              } else {
                defaultUsageInstructions = "Bảo quản nơi khô ráo thoáng mát và sử dụng theo hướng dẫn ạ.";
              }
            }

            let usageInstructions =
              rawJson.usage_instructions ||
              (status === "success" || isIndividualPack || isNeedSecondSide ? defaultUsageInstructions : "");

            if (!isEn) {
              usageInstructions = usageInstructions.replace(/nhé\s+ạ/gi, "ạ").replace(/nhé\s+bác/gi, "Bác ạ");
            }

            let safetyAlert = rawJson.safety_alert || "";
            if (isExpired) {
              safetyAlert = isEn
                ? `EXPIRED (${expiryDate}). Do not use this product!`
                : `CẢNH BÁO NGUY HIỂM: Sản phẩm ĐÃ HẾT HẠN SỬ DỤNG (${expiryDate})!`;
            } else if (isDateAmbiguous) {
              safetyAlert = isEn
                ? "Date order unclear. Please check with a family member."
                : "Thứ tự ngày/tháng chưa rõ. Bác nhờ con cháu xem lại ạ!";
            } else if (isGenericPackagingDate) {
              safetyAlert = isEn
                ? "Label says: see packaging. Scan the bottom or cap."
                : "Bao bì ghi: Xem trên bao bì. Bác lật đáy hoặc nắp chụp tiếp ạ!";
            } else if (isIndividualPack) {
              if (itemType === "MEDICINE") {
                safetyAlert = isEn
                  ? "Single strip with no expiry date. Do not take if unsure."
                  : "CẢNH BÁO ĐỎ: Vỉ thuốc xé lẻ không có hạn sử dụng. Tuyệt đối không uống nếu không nhớ ngày mua!";
              } else {
                safetyAlert = isEn
                  ? "Note: Single pack with no printed expiry date."
                  : "LƯU Ý: Đây là gói lẻ không ghi hạn sử dụng trên vỏ.";
              }
            } else if (isCrossMismatch) {
              safetyAlert = isEn
                ? `Looks different from ${previousItemName || "the first photo"}.`
                : `Hình như Bác đang chụp một sản phẩm khác với ${previousItemName || "mặt trước lúc nãy"}.`;
            }
            if (!isEn) {
              safetyAlert = safetyAlert.replace(/nhé\s+ạ/gi, "ạ");
            }

            let speechText = rawJson.speech_text || "";
            const isUnclearStandaloneNumber =
              (status === "unclear" || (!rawJson.has_mfg_label && !rawJson.expiry_date)) &&
              textInPhun1 &&
              !isMfgInPhun &&
              !Boolean(textInPhun1.match(/HSD|EXP|Hạn\s*sử\s*dụng|Best\s*Before|Use\s*By|BBE/i)) &&
              Boolean(textInPhun1.match(/\d/));

            if (isDateAmbiguous) {
              const rawSeen = textInPhun1 || rawJson.expiry_date || "";
              speechText = isEn
                ? `I see ${rawSeen || "a date"}, but the day and month order is unclear. Please ask someone to check or show the full label.`
                : `Dạ cháu thấy ${rawSeen || "ngày tháng"} nhưng chưa rõ thứ tự ngày hay tháng. Bác nhờ con cháu xem lại giúp ạ.`;
            } else if (isOnlyMfgNoShelfLife) {
              if (isEn) {
                speechText =
                  itemType === "MEDICINE"
                    ? `I only see the manufacture date, ${rawDetectedMfg}, not the expiry date. Please ask a pharmacist or family member before using it.`
                    : `I only see the manufacture date, ${rawDetectedMfg}, not the expiry date. Please check another side of the package.`;
              } else {
                speechText =
                  itemType === "MEDICINE"
                    ? `Bác ơi, sản phẩm này chỉ ghi ngày sản xuất là ${rawDetectedMfg} chứ không thấy hạn sử dụng. Để an toàn, Bác không nên tự ý dùng khi chưa hỏi lại dược sĩ hoặc con cháu ạ!`
                    : `Dạ cháu chỉ thấy ngày sản xuất là ${rawDetectedMfg} chứ chưa thấy thông tin hạn sử dụng. Bác lật mặt khác bấm chụp lại hoặc nhờ con cháu kiểm tra giúp ạ!`;
              }
            } else if (isGenericPackagingDate) {
              const usagePart = rawJson.usage_summary || rawJson.usage_instructions ? ` ${rawJson.usage_summary || rawJson.usage_instructions}` : "";
              speechText = isEn
                ? `This is ${itemName}.${usagePart} The label says the date is printed on the packaging. Please flip to the bottom or cap and take another photo.`
                : `Dạ đây là ${itemName}.${usagePart} Bao bì ghi ngày in trên bao bì. Bác lật sang mặt đáy hoặc nắp hộp rồi bấm chụp tiếp ở dưới để cháu đọc cho Bác ạ!`;
            } else if (isUnclearStandaloneNumber && (!speechText || status === "unclear")) {
              speechText = isEn
                ? `I see ${textInPhun1}, but there is no expiry or manufacture label next to it. Please turn the package to find the expiry label.`
                : `Dạ cháu tìm thấy dãy số ${textInPhun1} nhưng không có thông tin hạn sử dụng hay ngày sản xuất. Bác vui lòng xoay gói tìm chữ hạn sử dụng hoặc đưa mặt trước lên giúp cháu ạ.`;
            } else if (!speechText) {
              if (isCrossMismatch) {
                speechText = isEn
                  ? `This looks like a different product. Please check ${previousItemName || "the original box"} and scan again.`
                  : `Hình như Bác đang chụp một sản phẩm khác rồi ạ. Bác kiểm tra lại đúng ${previousItemName || "hộp sản phẩm"} lúc nãy để cháu đọc lại ạ!`;
              } else if (isNeedSecondSide) {
                const usagePart = rawJson.usage_summary || rawJson.usage_instructions ? ` ${rawJson.usage_summary || rawJson.usage_instructions}` : "";
                speechText = isEn
                  ? `This is ${itemName}.${usagePart} I do not see an expiry date on this side. Please flip to the back or bottom and scan again.`
                  : `Dạ đây là ${itemName}.${usagePart} Chưa thấy hạn sử dụng trên mặt này, Bác có thể lật đáy hoặc nắp hộp để kiểm tra thêm nếu cần ạ.`;
              } else if (isIndividualPack) {
                if (itemType === "MEDICINE") {
                  speechText = isEn
                    ? "This is a single medicine strip with no expiry date printed. If you do not remember when you bought it, do not take it."
                    : "Bác ơi, đây là vỉ thuốc xé lẻ không có thông tin hạn sử dụng. Để đảm bảo an toàn tuyệt đối cho sức khỏe, nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối KHÔNG NÊN UỐNG liều thuốc này ạ!";
                } else {
                  speechText = isEn
                    ? "This is an individual pack with no expiry date printed. If the box is old or smells off, do not eat it."
                    : "Dạ đây là gói lẻ nên không ghi hạn sử dụng trên vỏ ạ. Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.";
                }
              } else if (isCalculated && rawDetectedMfg && calculatedExpiryDate) {
                speechText = isEn
                  ? `Manufactured on ${rawDetectedMfg}. Shelf life is ${shelfLifeMonths || 12} months, so it expires on ${calculatedExpiryDate}.`
                  : `Dạ sản phẩm này sản xuất ngày ${rawDetectedMfg}, hạn sử dụng ${shelfLifeMonths || 12} tháng nên Bác dùng tốt đến ngày ${calculatedExpiryDate} ạ!`;
              } else if (expiryDate && !/không|not|none|unknown/i.test(expiryDate)) {
                speechText = isEn
                  ? `The expiry date is ${expiryDate}.`
                  : `Dạ sản phẩm này có hạn sử dụng đến ngày ${expiryDate} ạ!`;
              }
            }

            // Append after-opening storage note if present and not already mentioned
            if (afterOpeningInstruction && (status === "success" || (!isNeedSecondSide && !isIndividualPack && !isCrossMismatch))) {
              if (!/mở nắp|sau khi mở|after opening/i.test(speechText)) {
                const durMatch = afterOpeningInstruction.match(/(\d+\s*(giờ|tiếng|ngày|ngay|h|days?|hours?))/i);
                const durText = durMatch ? durMatch[1] : (afterOpeningInstruction.length < 30 ? afterOpeningInstruction : (isEn ? "the recommended time" : "thời gian quy định"));
                speechText = speechText.replace(/[\.\!\?ạ\s]+$/, "");
                speechText = isEn
                  ? `${speechText}. Once opened, use within ${durText} and keep refrigerated.`
                  : `${speechText}. Lưu ý nếu Bác đã mở nắp rồi thì nên dùng hết trong ${durText} và bảo quản tủ lạnh ạ.`;
              }
            }

            if (!isDateAmbiguous) {
              speechText = convertUnambiguousNumericDates(speechText, reqLang, assumeDmy);
            }

            if (isEn) {
              speechText = speechText
                .replace(/\bHSD\b/gi, "expiry date")
                .replace(/\bEXP\b/gi, "expiry date")
                .replace(/\bNSX\b/gi, "manufacture date")
                .replace(/\bMFG\b/gi, "manufacture date");
            } else {
              speechText = speechText
                .replace(/\bHSD\b/g, "hạn sử dụng")
                .replace(/\bEXP\b/g, "hạn sử dụng")
                .replace(/\bNSX\b/g, "ngày sản xuất")
                .replace(/\bMFG\b/g, "ngày sản xuất")
                .replace(/nhé\s+ạ/gi, "ạ")
                .replace(/nhé\s+bác/gi, "Bác ạ");
            }

            const hasNoExpiryMarker = /không|not found|not applicable|none|unknown/i.test(expiryDate);
            const expiryStatus = isPersonalItem
              ? "NOT_APPLICABLE"
              : isExpired
              ? "EXPIRED"
              : (expiryDate &&
                !hasNoExpiryMarker &&
                !isDateAmbiguous &&
                status !== "unclear" &&
                !isNeedSecondSide &&
                !isIndividualPack &&
                !isCrossMismatch &&
                !isOnlyMfgNoShelfLife
                  ? "VALID"
                  : "UNCLEAR");

            parsedData = {
              // Exact requested strict JSON structure
              status: status,
              item_type: itemType,
              item_name: itemName,
              Text_In_Phun_1: textInPhun1,
              Text_Chu_Nho_xung_quanh: textChuNho,
              raw_text_inkjet: textInPhun1,
              raw_text_fine_print: textChuNho,
              after_opening_instruction: afterOpeningInstruction,
              opened_storage_note: afterOpeningInstruction,
              detected_mfg_date: rawDetectedMfg,
              has_mfg_label: hasMfgLabel,
              detected_shelf_life: rawDetectedShelfLife,
              shelf_life_months: shelfLifeMonths,
              is_calculated: isCalculated,
              calculated_expiry_date: calculatedExpiryDate,
              mfg_date: rawDetectedMfg,
              shelf_life_text: rawDetectedShelfLife,
              expiry_calculation_note: calculationNote,
              expiry_date: expiryDate,
              is_expired: isExpired,
              usage_summary: usageSummary,
              usage_instructions: usageInstructions,
              safety_alert: safetyAlert,
              speech_text: speechText,
              is_cross_mismatch: isCrossMismatch,

              // Backward-compatible UI fields
              item_category: itemType === "MEDICINE" ? "MEDICINE" : itemType === "PERSONAL_ITEM" ? "PERSONAL_ITEM" : "CONSUMER_GOODS",
              product_name: itemName,
              primary_purpose: usageSummary,
              primary_function: usageSummary,
              usage_instruction: usageInstructions,
              how_to_use: usageInstructions,
              speech_script: speechText,
              expiration_info: {
                status: expiryStatus,
                expiry_date_text: isPersonalItem
                  ? (isEn ? "Not applicable" : "Không áp dụng hạn dùng")
                  : isCrossMismatch
                  ? (isEn ? "Different product scanned" : "Chụp nhầm sản phẩm khác")
                  : isGenericPackagingDate
                  ? (isEn ? "See packaging / bottom" : "Xem trên bao bì / đáy hộp")
                  : isNeedSecondSide
                  ? (isEn ? "Flip to back / bottom" : "Cần lật mặt sau / mặt đáy")
                  : isIndividualPack
                  ? (itemType === "MEDICINE"
                      ? (isEn ? "Single strip (No expiry)" : "Vỉ xé lẻ (Không HSD)")
                      : (isEn ? "Single pack (No expiry)" : "Gói lẻ (Không HSD)"))
                  : isDateAmbiguous
                  ? (isEn ? "Date order unclear" : "Thứ tự ngày/tháng chưa rõ")
                  : isOnlyMfgNoShelfLife
                  ? (isEn ? "MFG only (Expiry not shown)" : "Chỉ thấy NSX (Chưa rõ HSD)")
                  : expiryDate && !hasNoExpiryMarker
                  ? (isEn ? `EXP: ${expiryDate}` : `HSD: ${expiryDate}`)
                  : (isEn ? "Expiry date unclear" : "Chưa rõ hạn dùng"),
                mfg_date_text: rawDetectedMfg
                  ? (isEn ? `MFG: ${rawDetectedMfg}` : `NSX: ${rawDetectedMfg}`)
                  : undefined,
                shelf_life_text: rawDetectedShelfLife || undefined,
                calculation_note: calculationNote || undefined,
                days_remaining_text: isPersonalItem
                  ? (isEn ? "Personal item" : "Đồ dùng cá nhân")
                  : isCrossMismatch
                  ? (isEn ? "Scan original box" : "Vui lòng chụp lại đúng hộp")
                  : isGenericPackagingDate
                  ? (isEn ? "Scan stamped date" : "Lật mặt có in HSD")
                  : isNeedSecondSide
                  ? (isEn ? "No date on this side" : "Chưa thấy ngày HSD")
                  : isIndividualPack
                  ? (itemType === "MEDICINE"
                      ? (isEn ? "Medicine safety alert" : "Cảnh báo an toàn thuốc")
                      : (isEn ? "Check outer box" : "Cần xem vỏ hộp lớn"))
                  : isDateAmbiguous
                  ? (isEn ? "Do not guess date" : "Không tự đoán ngày")
                  : isOnlyMfgNoShelfLife
                  ? (isEn ? "Check another side" : "Cần xem mặt khác của hộp")
                  : isExpired
                  ? (isEn ? "Expired" : "Đã quá hạn sử dụng")
                  : (expiryStatus === "UNCLEAR"
                      ? (isEn ? "Needs closer photo" : "Cần chụp rõ hơn")
                      : (isEn ? "Within expiry date" : "Còn hạn sử dụng")),
              },
            };
            console.log(`Successfully analyzed item (${itemType}) [${reqLang}] with status (${status}) using model: ${modelName}`);
            break; // Successfully got parsed response, exit attempt loop
          }
        } catch (err: any) {
          lastError = err;
          const errMsg = err?.message || String(err);
          const isDemandSpike = errMsg.includes("503") || errMsg.includes("high demand") || errMsg.includes("UNAVAILABLE");
          console.warn(`Model ${modelName} attempt ${attempt} failed:`, errMsg);
          if (isDemandSpike && attempt < 2) {
            console.log(`Pausing 1.5s before retrying ${modelName}...`);
            await new Promise((r) => setTimeout(r, 1500));
            continue;
          }
          break; // Move to next model
        }
      }
      if (parsedData) break; // Exit candidateModels loop
    }

      if (!parsedData) {
        // Clean error message for user
        let userMessage = isEn
          ? "The server is busy right now. Please wait a few seconds and try again."
          : "Máy chủ AI đang có lượng truy cập cao. Bác vui lòng bấm thử lại sau vài giây ạ.";
        if (lastError?.message) {
          try {
            // Check if error message contains embedded JSON
            const jsonMatch = lastError.message.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const errObj = JSON.parse(jsonMatch[0]);
              if (errObj?.error?.code === 503 || errObj?.error?.status === "UNAVAILABLE" || errObj?.error?.message?.includes("high demand")) {
                userMessage = isEn
                  ? "The server is experiencing high demand. Please wait 5-10 seconds and take the photo again."
                  : "Máy chủ đang có nhiều người cùng tra cứu. Bác vui lòng đợi 5-10 giây rồi bấm chụp lại ạ.";
              } else if (errObj?.error?.message) {
                userMessage = isEn ? `System error: ${errObj.error.message}` : `Lỗi hệ thống: ${errObj.error.message}`;
              }
            }
          } catch {
            // fallback to default friendly message
          }
        }

        return res.status(503).json({
          success: false,
          error: userMessage,
          debug: lastError?.message || String(lastError),
        });
      }

      return res.json({
        success: true,
        data: parsedData,
      });
    } catch (error: any) {
      console.error("Error analyzing medicine image:", error);
      let friendlyError = isEn
        ? "Could not read the image. Please try taking another photo."
        : "Đã xảy ra sự cố khi đọc hình ảnh. Bác vui lòng thử lại ạ.";
      if (error?.message?.includes("high demand") || error?.message?.includes("503")) {
        friendlyError = isEn
          ? "The server is busy right now. Please wait a few seconds and try again."
          : "Máy chủ đang tạm thời bận do nhiều người sử dụng cùng lúc. Bác vui lòng đợi vài giây rồi bấm thử lại ạ.";
      }
      return res.status(500).json({
        success: false,
        error: friendlyError,
      });
    }
  });

  // Global error handler ensuring JSON responses instead of default HTML
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Express global error handler caught:", err);
    if (!res.headersSent) {
      if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && (err as any)?.status === 400)) {
        return res.status(400).json({
          success: false,
          error: "Dữ liệu gửi lên không đúng định dạng JSON. / Invalid JSON request body.",
        });
      }
      if (err?.type === "entity.too.large" || err?.status === 413) {
        return res.status(413).json({
          success: false,
          error: "Ảnh quá lớn. Bác vui lòng chụp hoặc chọn ảnh nhỏ hơn ạ. / Image is too large.",
        });
      }
      res.status(err.status || 500).json({
        success: false,
        error: "Máy chủ đang bận, vui lòng thử lại sau vài giây ạ. / Server is busy. Please try again.",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ĐọcGiùmTôi / HelpMeRead Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
