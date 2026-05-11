const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function json(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  };
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i.exec(dataUrl || "");
  if (!match) {
    throw new Error("PNG, JPG, WEBP 이미지만 사용할 수 있습니다.");
  }

  const mimeType = match[1].replace("image/jpg", "image/jpeg");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new Error("이미지 용량을 4MB 이하로 줄여주세요.");
  }

  return {
    blob: new Blob([bytes], { type: mimeType }),
    filename: `character-reference.${mimeType.split("/")[1]}`,
  };
}

function buildPrompt(style, note) {
  return [
    "Transform the uploaded character reference into an original 2D pixel RPG character sprite.",
    `Style direction: ${style || "cute 2D pixel RPG character"}.`,
    "Preserve the character's identity, hairstyle, clothing colors, mood, and key accessories from the reference image.",
    "Use crisp pixel-art edges, a clean dark outline, limited color palette, readable small-sprite proportions, and a transparent background.",
    "Do not copy any specific existing game's proprietary style, characters, UI, logos, or copyrighted artwork.",
    note ? `Additional user request: ${note}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "POST 요청만 사용할 수 있습니다." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return json(500, { error: "Netlify 환경변수 OPENAI_API_KEY가 아직 설정되지 않았습니다." });
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const { blob, filename } = dataUrlToBlob(payload.image);

    const form = new FormData();
    form.append("model", "gpt-image-1.5");
    form.append("image", blob, filename);
    form.append("prompt", buildPrompt(payload.style, payload.note));
    form.append("size", "1024x1024");
    form.append("quality", "medium");
    form.append("background", "transparent");
    form.append("output_format", "png");

    const response = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: form,
    });

    const result = await response.json();
    if (!response.ok) {
      return json(response.status, {
        error: result?.error?.message || "AI 이미지 생성에 실패했습니다.",
      });
    }

    const image = result?.data?.[0]?.b64_json;
    if (!image) {
      return json(502, { error: "API 응답에 이미지 데이터가 없습니다." });
    }

    return json(200, { image: `data:image/png;base64,${image}` });
  } catch (error) {
    return json(400, { error: error.message || "요청을 처리하지 못했습니다." });
  }
};
