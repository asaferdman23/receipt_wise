import type { ParsedReceipt } from "../types/receipts";

export async function uploadReceipt(file: File): Promise<ParsedReceipt> {
  console.log("uploadReceipt starting");
  const fd = new FormData();
  fd.append("file", file);
  console.log("Making request via Vite proxy to /api/receipts...");
  
  try {
    console.log("fd");
    console.log(fd);
    const resp = await fetch("/api/receipts", { 
      method: "POST", 
      body: fd,
    });
    
    if (!resp.ok) {
      const errorText = await resp.text();
      console.error("API Error:", errorText);
      throw new Error(`API ${resp.status}: ${errorText}`);
    }
    
    const result = await resp.json();
    console.log("JSON result:", result);
    return result;
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
}
