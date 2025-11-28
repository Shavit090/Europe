import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Order, Client, Carrier } from '../types';

// Initialize the Gemini Client
const apiKey = process.env.API_KEY || ''; 
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey: apiKey });
}

export interface AssistantResponse {
  text: string;
  groundingChunks?: any[];
}

export const generateLogisticsInsight = async (
  orders: Order[],
  clients: Client[],
  carriers: Carrier[],
  query: string
): Promise<AssistantResponse> => {
  if (!ai) {
    return { text: "Липсва API ключ. Моля, конфигурирайте Google Gemini API ключ, за да използвате AI асистента." };
  }

  // Context preparation
  const dataContext = `
    Ти си експертен логистичен асистент за "ProTMS".
    Ето текущите данни в системата:
    
    Обобщение на заявките: ${orders.length} общо.
    Клиенти: ${clients.map(c => c.name).join(', ')}.
    Превозвачи: ${carriers.map(c => c.name).join(', ')}.
    
    Детайли за заявките (JSON):
    ${JSON.stringify(orders.slice(0, 10))} 
    (Показани са само последните 10)
    
    Изчислени метрики:
    Общ Оборот: ${orders.reduce((sum, o) => sum + o.sellPrice, 0)} EUR
    Обща Печалба: ${orders.reduce((sum, o) => sum + o.profit, 0)} EUR
  `;

  try {
    const model = 'gemini-2.5-flash';
    const systemInstruction = "Ти си полезен, професионален логистичен асистент, който говори на Български език. Имаш достъп до Google Maps и можеш да даваш точна информация за разстояния, локации и маршрути. Отговорите ти трябва да са кратки, точни и бизнес ориентирани.";
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: dataContext }] },
        { role: 'user', parts: [{ text: query }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleMaps: {} }],
      }
    });

    return {
      text: response.text || "Не успях да генерирам отговор.",
      groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return { text: "Съжалявам, възникна грешка при анализа на данните." };
  }
};