export type NotificationPayload = {
  to: string;
  subject: string;
  message: string;
};

export async function sendNotification(payload: NotificationPayload) {
  const provider = process.env.NOTIFICATION_PROVIDER ?? "stub";

  if (provider === "stub") {
    // TODO: Replace with email/SMS/push provider integration.
    return { ok: true };
  }

  throw new Error("Notification provider not configured");
}
