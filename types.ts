export interface SearchSource {
  uri: string;
  title: string;
}

export interface Attachment {
  mimeType: string;
  data: string; // base64
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: SearchSource[];
  mapSources?: SearchSource[]; // Specific for Google Maps results
  image?: string; // Generated or edited image
  video?: string; // Generated video URI
  attachment?: Attachment; // User uploaded attachment
  timestamp: number;
  isError?: boolean;
  feedback?: 'up' | 'down';
}

export type Theme = 'light' | 'dark';
export type BotIcon = 'bot' | 'brain' | 'sparkles' | 'zap';

export interface UserSettings {
  theme: Theme;
  botIcon: BotIcon;
  username: string;
  fastMode: boolean;
}
