
export interface FontSuggestion {
  fontName: string;
  category: string;
  reason: string;
  mood: string;
}

export interface AISuggestionResponse {
  suggestions: FontSuggestion[];
  sentiment: string;
  suggestedColor: string;
}

export interface FontOption {
  name: string;
  family: string;
  category: 'Serif' | 'Sans-Serif' | 'Monospace' | 'Display' | 'Handwriting';
}

export interface FancyTextVariant {
  name: string;
  text: string;
}
