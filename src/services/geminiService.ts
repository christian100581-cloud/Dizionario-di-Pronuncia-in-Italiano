3import { GoogleGenAI, Type } from "@google/genai";
import { WordInfo, VerbInfo } from "../types";

const ai = new GoogleGenAI({ apiKey:import.meta.env.VITE_GEMINI_API_KEY || "" });

export async function getWordInfo(word: string): Promise<WordInfo | VerbInfo> {
  const prompt = `Analizza la parola italiana "${word}". 
  Fornisci la pronuncia esatta con gli accenti diacritici appropriati (distinguendo tra accento acuto e grave dove necessario per la corretta fonetica).
  Se è un verbo, includi tutte le coniugazioni per i modi Indicativo (tutti i tempi), Congiuntivo (tutti i tempi), Condizionale e Imperativo.
  La risposta deve essere in italiano.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          accented: { type: Type.STRING, description: "Correct accentuation, e.g. pèsca vs pésca" },
          phonetic: { type: Type.STRING, description: "IPA transcription" },
          type: { type: Type.STRING, description: "Grammatical category" },
          gender: { type: Type.STRING },
          definition: { type: Type.STRING },
          examples: { type: Type.ARRAY, items: { type: Type.STRING } },
          isVerb: { type: Type.BOOLEAN },
          synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
          antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
          // Verb specific fields (optional if isVerb is false)
          infinitive: { type: Type.STRING },
          gerund: { type: Type.STRING },
          pastParticiple: { type: Type.STRING },
          conjugations: {
            type: Type.OBJECT,
            properties: {
              indicativo: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    tense: { type: Type.STRING },
                    forms: {
                      type: Type.OBJECT,
                      properties: {
                        io: { type: Type.STRING },
                        tu: { type: Type.STRING },
                        lui_lei: { type: Type.STRING },
                        noi: { type: Type.STRING },
                        voi: { type: Type.STRING },
                        loro: { type: Type.STRING },
                      }
                    }
                  }
                }
              },
              congiuntivo: {
                type: Type.ARRAY,
                items: {
                   type: Type.OBJECT,
                   properties: {
                     tense: { type: Type.STRING },
                     forms: {
                       type: Type.OBJECT,
                       properties: {
                         io: { type: Type.STRING },
                         tu: { type: Type.STRING },
                         lui_lei: { type: Type.STRING },
                         noi: { type: Type.STRING },
                         voi: { type: Type.STRING },
                         loro: { type: Type.STRING },
                       }
                     }
                   }
                }
              },
              condizionale: {
                type: Type.ARRAY,
                items: {
                   type: Type.OBJECT,
                   properties: {
                      tense: { type: Type.STRING },
                      forms: {
                        type: Type.OBJECT,
                        properties: {
                          io: { type: Type.STRING },
                          tu: { type: Type.STRING },
                          noi: { type: Type.STRING },
                          voi: { type: Type.STRING },
                          loro: { type: Type.STRING },
                        }
                      }
                   }
                }
              },
              imperativo: {
                type: Type.ARRAY,
                items: {
                   type: Type.OBJECT,
                   properties: {
                      tense: { type: Type.STRING },
                      forms: {
                        type: Type.OBJECT,
                        properties: {
                          tu: { type: Type.STRING },
                          noi: { type: Type.STRING },
                          voi: { type: Type.STRING },
                        }
                      }
                   }
                }
              }
            }
          }
        },
        required: ["word", "accented", "phonetic", "type", "definition", "isVerb"]
      }
    }
  });

  return JSON.parse(response.text);
}
