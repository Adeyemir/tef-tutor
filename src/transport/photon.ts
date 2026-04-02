import { IMessageSDK, MessageScheduler } from "@photon-ai/imessage-kit";
import type { IncomingMessage, OutgoingMessage } from "../types/whatsapp.js";

let sdk: IMessageSDK;
let scheduler: MessageScheduler;
let polling = false;

export function initPhoton(options?: { debug?: boolean }): IMessageSDK {
  sdk = new IMessageSDK({ debug: options?.debug ?? false });
  scheduler = new MessageScheduler(sdk, { debug: options?.debug ?? false });
  return sdk;
}

export function getSDK(): IMessageSDK {
  if (!sdk) throw new Error("Photon SDK not initialized. Call initPhoton() first.");
  return sdk;
}

export function getScheduler(): MessageScheduler {
  if (!scheduler) throw new Error("Scheduler not initialized. Call initPhoton() first.");
  return scheduler;
}

// Send a text message via iMessage
export async function sendText(to: string, text: string): Promise<void> {
  await sdk.send(to, text);
}

// Send an image via iMessage
export async function sendImage(
  to: string,
  imagePaths: string[],
  caption?: string
): Promise<void> {
  if (caption) {
    await sdk.send(to, { text: caption, images: imagePaths });
  } else {
    await sdk.send(to, { images: imagePaths });
  }
}

// Send a file via iMessage
export async function sendFile(to: string, filePath: string): Promise<void> {
  await sdk.sendFile(to, filePath);
}

// Send an OutgoingMessage
export async function sendMessage(msg: OutgoingMessage): Promise<void> {
  switch (msg.type) {
    case "text":
      await sendText(msg.to, msg.body!);
      break;
    case "image":
      await sendImage(msg.to, msg.imagePaths || []);
      break;
    case "audio":
    case "file":
      if (msg.filePath) await sendFile(msg.to, msg.filePath);
      break;
  }
}

// Custom polling watcher — the SDK's built-in watcher has issues,
// so we poll getMessages() directly
export async function startWatching(
  handler: (msg: IncomingMessage) => Promise<void>
): Promise<void> {
  polling = true;

  // Mark the start time — only process messages after this
  const startTime = new Date();
  const processedIds = new Set<string>();

  console.log(`[Watcher] Polling started at ${startTime.toISOString()}`);

  const poll = async () => {
    while (polling) {
      try {
        const result = await sdk.getMessages({
          limit: 10,
          since: startTime,
        });

        for (const msg of result.messages) {
          // Skip already processed, own messages, and reactions
          if (processedIds.has(msg.guid)) continue;
          if (msg.isFromMe) continue;
          if (msg.isReaction) continue;
          if (msg.isGroupChat) continue;

          processedIds.add(msg.guid);

          console.log(`[Watcher] 📩 "${msg.text?.slice(0, 50)}" from ${msg.sender}`);

          const incoming: IncomingMessage = {
            id: msg.guid,
            from: msg.sender,
            timestamp: msg.date.getTime(),
            type: msg.attachments?.some((a) => a.mimeType?.startsWith("audio/"))
              ? "audio"
              : "text",
            text: msg.text || undefined,
            chatId: msg.chatId,
            attachments: msg.attachments?.map((a) => ({
              path: a.path,
              mimeType: a.mimeType,
              isImage: a.isImage,
            })),
          };

          await handler(incoming);
        }
      } catch (err) {
        console.error("[Watcher] Poll error:", err);
      }

      // Wait 2 seconds between polls
      await new Promise((r) => setTimeout(r, 2000));
    }
  };

  poll();
}

// Schedule a recurring nudge message
export function scheduleNudge(
  to: string,
  message: string,
  sendAt: Date,
  interval: "daily" | "weekly" = "daily"
): string {
  return scheduler.scheduleRecurring({
    to,
    content: message,
    startAt: sendAt,
    interval,
  });
}

// Cleanup
export async function shutdown(): Promise<void> {
  polling = false;
  scheduler.destroy();
  await sdk.close();
}
