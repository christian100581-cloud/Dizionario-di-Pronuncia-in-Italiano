export interface WordInfo {
  word: string;
  accented: string; // e.g. "pèsca"
  phonetic: string; // e.g. "/ˈpɛska/"
  type: string;
  gender?: string;
  definition: string;
  examples: string[];
  isVerb: boolean;
  synonyms: string[];
  antonyms: string[];
}

export interface VerbConjugation {
  tense: string;
  forms: {
    io: string;
    tu: string;
    lui_lei: string;
    noi: string;
    voi: string;
    loro: string;
  };
}

export interface VerbInfo extends WordInfo {
  infinitive: string;
  gerund: string;
  pastParticiple: string;
  conjugations: {
    indicativo: VerbConjugation[];
    congiuntivo: VerbConjugation[];
    condizionale: VerbConjugation[];
    imperativo: VerbConjugation[];
  };
}
