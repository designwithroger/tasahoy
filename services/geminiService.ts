import { GoogleGenAI } from "@google/genai";
import { ExchangeRates, SearchResult } from "../types";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

export const fetchRatesWithGemini = async (): Promise<SearchResult> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Actúa como un analista financiero experto en el mercado cambiario de Venezuela.
      Tu misión es encontrar las tasas de cambio en Bolívares (VES) vigentes para el día de hoy.
      
      Necesito obtener con precisión los siguientes tres valores:

      1. **Dólar Oficial BCV ("usd_bcv")**: Tasa oficial del Banco Central de Venezuela (USD a VES).
      2. **Euro Oficial BCV ("eur_bcv")**: Tasa oficial del Banco Central de Venezuela (EUR a VES).
      3. **USDT Binance P2P ("usdt_binance")**:
         - **OBJETIVO CRÍTICO**: Encontrar la tasa de cambio **USDT a VES** en el mercado P2P de Binance. Debes buscar el precio de **VENTA** (lo que cuesta comprar 1 USDT en Bolívares).
         - Busca específicamente: "Precio USDT Binance P2P venta Venezuela hoy", "Tasa Monitor Dolar Venezuela", "Dolar Paralelo Venezuela hoy".
         - **Selección de valor**: 
           - Identifica el precio más alto o el promedio de venta que se esté manejando actualmente en Binance P2P.
           - Este valor debe ser casi siempre SUPERIOR a la tasa BCV.
           - Si no hay datos exactos de Binance en los resultados de búsqueda, utiliza la tasa de "Monitor Dolar" o "EnParaleloVzla" que suele reflejar este mercado.
           - **NO** devuelvas 0. 
           - **NO** copies la tasa del BCV. Debe ser la tasa del mercado paralelo/P2P.

      Instrucciones de respuesta:
      - Devuelve SOLAMENTE un objeto JSON válido con la estructura indicada abajo.
      - No incluyas bloques de código markdown, solo el texto JSON puro.
      
      Estructura JSON:
      {
        "usd_bcv": number,
        "eur_bcv": number,
        "usdt_binance": number
      }
      
      Nota: Usa punto (.) para decimales.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    // Extract JSON from potential markdown blocks
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No se pudo analizar la respuesta JSON de Gemini.");
    }

    const parsedData = JSON.parse(jsonMatch[0]);

    // Extract sources for transparency
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .map((chunk) => chunk.web)
      .filter((web) => web !== undefined && web !== null)
      .map((web) => ({
        title: web.title || "Fuente Web",
        uri: web.uri || "#"
      }));

    return {
      rates: {
        usd_bcv: Number(parsedData.usd_bcv) || 0,
        eur_bcv: Number(parsedData.eur_bcv) || 0,
        usdt_binance: Number(parsedData.usdt_binance) || 0,
        last_updated: new Date().toISOString()
      },
      sources: sources
    };

  } catch (error) {
    console.error("Error fetching rates with Gemini:", error);
    throw error;
  }
};
