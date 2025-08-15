import vision from "@google-cloud/vision";

function getClient() {
  const { GOOGLE_PROJECT_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env;
  if (!GOOGLE_PROJECT_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY)
    throw new Error("Missing Google Vision credentials env vars");
  console.log("getClient");
  console.log(GOOGLE_PROJECT_ID);
  console.log(GOOGLE_CLIENT_EMAIL);
  console.log(GOOGLE_PRIVATE_KEY);
  return new vision.ImageAnnotatorClient({
    projectId: GOOGLE_PROJECT_ID,
    credentials: {
      client_email: GOOGLE_CLIENT_EMAIL,
      private_key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    },
  });
}

export async function ocrReceiptToText(imageBuffer) {
  console.log("ocrReceiptToText");
  console.log(imageBuffer);
  const client = getClient();
  console.log("client");
  console.log(client);
  const [result] = await client.documentTextDetection({ image: { content: imageBuffer } });
  const text = result.fullTextAnnotation?.text?.trim() ?? "";
  return { text, raw: result };
}
