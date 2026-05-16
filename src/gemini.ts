import { GoogleGenAI } from '@google/genai';

export async function generateReadme(prompt: string, apiKey: string): Promise<string> {
    if (!apiKey) {
        throw new Error('API Key is missing.');
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.7
            }
        });

        if (response.text) {
            return response.text;
        } else {
            throw new Error('No content returned from Gemini API.');
        }
    } catch (error: any) {
        throw new Error(`Gemini API Error: ${error.message}`);
    }
}
