# Folio – Cloudflare Pages

- `index.html`: Arabic PDF-to-EPUB interface.
- `functions/api/ocr.js`: Cloudflare Pages Function for optional Gemini OCR.

The blank-page removal option is opt-in. It conservatively scans each PDF page in original order before conversion and omits only pages detected as virtually blank. Remaining pages retain their original sequence. Text range fields remain user-entered.

Set `GEMINI_API_KEY` as an encrypted Cloudflare Pages secret. Gemini is called only when local OCR is unavailable or below the configured confidence threshold.
