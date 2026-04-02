// Unified message types — works for iMessage (current) and WhatsApp (future via Spectrum)

export interface IncomingMessage {
  id: string;
  from: string; // phone number or email
  timestamp: number;
  type: "text" | "audio";
  text?: string;
  attachments?: Array<{
    path: string;
    mimeType: string;
    isImage: boolean;
  }>;
  chatId?: string;
}

export interface OutgoingMessage {
  type: "text" | "audio" | "image" | "file";
  to: string;
  body?: string;
  filePath?: string;
  imagePaths?: string[];
}
