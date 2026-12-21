
const PROMPT = `انسخ النص العربي الظاهر في صورة الصفحة كما هو حرفياً.
- لا تعِد الصياغة ولا تلخّص ولا تضف شيئاً من عندك.
- لا تعدّل الآيات والأحاديث والأشعار.
- افصل الفقرات بسطر فارغ.
- اكتب العناوين في سطر مستقل يبدأ بعلامة "# ".
- رتّب الأعمدة بترتيب القراءة الصحيح.
- أخرج النص فقط دون أي شرح.`;

const MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",").map(s => s.trim()).filter(Boolean);

  if (allowed.length && !allowed.includes(origin)) {
    return new Response("Forbidden", { status: 403 });
  }

  if (!env.GEMINI_API_KEY) {
    return json({ error: "OCR service not configured" }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Bad JSON" }, 400);
  }

  const image = body?.image;
  const mime = MIMES.has(body?.mime)
    ? body.mime : "image/jpeg";

  if (
    typeof image !== "string" ||
    !image ||
    image.length > 6000000 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(image)
  ) {
    return json({ error: "Bad image" }, 400);
  }

  const model = env.GEMINI_MODEL || "gemini-3.5-flash";

  const generationConfig =
    /^gemini-3/.test(model) ? {} : { temperature: 0 };

  let res;

  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: PROMPT },
              {
                inline_data: {
                  mime_type: mime,
                  data: image
                }
              }
            ]
          }],
          generationConfig
        })
      }
    );
  } catch (e) {
    console.error("Gemini request failed:", e?.message);
    return json({ error: "Upstream unreachable" }, 502);
  }

  if (!res.ok) {
    console.error("Gemini error:", res.status);
    return json(
      { error: "Upstream error" },
      res.status === 429 ? 429 : 502
    );
  }

  const data = await res.json();

  let text = (data.candidates?.[0]?.content?.parts || [])
    .map(p => p.text || "")
    .join("")
    .trim();

  text = text
    .replace(/^```[a-z]*\n?/i, "")
    .replace(/\n?```$/, "")
    .trim();

  return json({ text });
}
