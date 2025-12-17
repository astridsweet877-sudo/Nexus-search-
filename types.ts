export interface SearchSource {
  uri: string;
  title: string;
}

export interface GroundingMetadata {
  groundingChunks?: Array<{
    web?: {
      uri: string;
      title: string;
    };
  }>;
  groundingSupports?: Array<{
    segment: {
      startIndex: number;
      endIndex: number;
    };
    groundingChunkIndices: number[];
    confidenceScores: number[];
  }>;
  webSearchQueries?: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: SearchSource[];
  timestamp: number;
  isError?: boolean;
}

export type Theme = 'light' | 'dark';
export type BotIcon = 'bot' | 'brain' | 'sparkles' | 'zap';

export interface UserSettings {
  theme: Theme;
  botIcon: BotIcon;
  username: string;
}
