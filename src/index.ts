import "dotenv/config";
import { initPhoton, startWatching, sendMessage, shutdown } from "./transport/photon.js";
import { handleMessage } from "./agent/conversation-manager.js";

async function main() {
  console.log("🇫🇷 TEF Tutor starting...");

  // Initialize Photon iMessage SDK
  initPhoton({ debug: true });
  console.log("✅ Photon iMessage SDK initialized");

  // Start watching for incoming messages
  await startWatching(async (msg) => {
    console.log(`📩 Message from ${msg.from}: ${msg.text?.slice(0, 50) || "[non-text]"}`);

    try {
      const responses = await handleMessage(msg);

      for (const response of responses) {
        await sendMessage(response);
        // Small delay between messages so they arrive in order
        await new Promise((r) => setTimeout(r, 500));
      }
    } catch (error) {
      console.error("❌ Error handling message:", error);
      await sendMessage({
        type: "text",
        to: msg.from,
        body: "Désolé, something went wrong. Try again!",
      });
    }
  });

  console.log("👂 Watching for iMessages... Send a message to start!");
  console.log("   Press Ctrl+C to stop.\n");

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("\n🛑 Shutting down...");
    await shutdown();
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await shutdown();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
