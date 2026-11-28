export interface WaPayload {
  phone: string;
  message: string;
}

export async function sendWhatsAppBackground(payload: WaPayload): Promise<{ success: boolean; fallbackUrl: string }> {
  // Always prepare the fallback URL
  const fallbackUrl = `https://wa.me/${payload.phone}?text=${encodeURIComponent(payload.message)}`;
  
  // Do not block if no token is available, just return fallback
  const token = process.env.FONNTE_API_TOKEN;
  if (!token) {
    console.warn("FONNTE_API_TOKEN is not defined in .env");
    return { success: false, fallbackUrl };
  }

  try {
    // Send to Fonnte API
    const response = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        "Authorization": token,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        target: payload.phone,
        message: payload.message,
        countryCode: "62", // Default to ID if not specified
      }).toString(),
    });

    const data = await response.json();

    if (!response.ok || !data.status) {
      console.error("Fonnte Gateway Error:", data);
      return { success: false, fallbackUrl };
    }

    console.log("WhatsApp message sent successfully via Fonnte:", data);
    return { success: true, fallbackUrl };
  } catch (error) {
    console.error("Fonnte Network Error:", error);
    return { success: false, fallbackUrl };
  }
}
