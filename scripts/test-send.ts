import { IMessageSDK } from "@photon-ai/imessage-kit";

async function main() {
  const sdk = new IMessageSDK();
  await sdk.send("adeyemir215@gmail.com", "Bonjour! 🇫🇷 Your French tutor is online. Reply to start learning!");
  console.log("✅ Test message sent");
  await sdk.close();
}

main().catch(console.error);
