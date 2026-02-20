import { notifyOwner } from "./server/_core/notification.ts";

async function test() {
  console.log("Testing notification service...");
  const result = await notifyOwner({
    title: "Test Notification",
    content: "This is a test from the email debugging process"
  });
  console.log("Notification result:", result);
}

test().catch(console.error);
