export interface DataRecord {
  [key: string]: string | number | boolean | null;
}

export interface ExtractedDataResponse {
  summary: string;
  dataset: DataRecord[];
  notes?: string;
  // Google Search Grounding Metadata
  groundingMetadata?: {
    searchEntryPoint?: { renderedContent: string };
    groundingChunks?: Array<{
      web?: { uri: string; title: string };
    }>;
  };
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface VisualizationConfig {
  xAxisKey: string;
  dataKeys: string[];
}

export interface Attachment {
  mimeType: string;
  data: string; // Base64 string
  name: string;
}
