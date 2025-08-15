import vision from '@google-cloud/vision';

console.log("=== INITIALIZING GOOGLE VISION CLIENT ===");

const client = new vision.ImageAnnotatorClient({
  projectId: process.env.GOOGLE_PROJECT_ID,
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
});

export async function ocrReceiptToText(buffer: Buffer) {
  console.log("=== OCR RECEIPT TO TEXT START ===");
  console.log("Buffer received - size:", buffer.length, "bytes");
  console.log("Buffer type:", typeof buffer);
  console.log("Is Buffer?", Buffer.isBuffer(buffer));
  
  try {
    console.log("🔍 Calling Google Vision textDetection API...");
    const [result] = await client.textDetection({ image: { content: buffer } });
    console.log("✅ Google Vision API call completed");
    console.log("Result object keys:", Object.keys(result || {}));
    
    const detections = result.textAnnotations;
    
    if (!detections || detections.length === 0) {
      console.log("❌ No text detections found");
      return { text: '' };
    }
    
    // detections[0].description = the full text
    const fullText = detections[0].description;
    
    return { text: fullText };
  } catch (error) {
    console.log("❌ OCR ERROR OCCURRED:");
    console.error("Error type:", (error as Error).constructor.name);
    console.error("Error message:", (error as Error).message);
    console.error("Full error:", error);
    console.log("=== OCR RECEIPT TO TEXT FAILED ===");
    throw error;
  }
}