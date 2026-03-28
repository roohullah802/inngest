import { sendEmail } from "../mailer/nodemailer.js";
import { User } from "../models/user.model.js";
import { inngest } from "./client.js";

const verifyEmail = inngest.createFunction(
  {
    id: "send-verify-email",
    triggers: [{ event: "email/verify.email" }],
  },
  async ({ event, step }) => {
    await step.run("verify.email", async () => {
      const { to, subject, text } = event.data;
      await sendEmail(to, subject, text);
    });
  },
);

const scheduleUser = inngest.createFunction(
  {
    id: "reminder.user",
    triggers: [{ cron: "*/15 * * * *" }],
  },
  async ({ event, step }) => {
    await step.run("reminder.user", async () => {
      console.log("Running automatically every 15 minutes!");
    });
  },
);

const checkVerificationCode = inngest.createFunction(
  {
    id: "check-verifiy-code",
    triggers: [{ event: "event/user.register" }],
  },
  async ({ event, step }) => {
    await step.sleep("wait-for-expiry-verification-code", "5m");
    await step.run("delete-code-from-db", async () => {
      const { id } = event.data;
      await User.findByIdAndUpdate(id, { $unset: { verificationCode: 1 } });
    });
  },
);
export const functions: ReturnType<typeof inngest.createFunction>[] = [
  scheduleUser,
  verifyEmail,
  checkVerificationCode,
];
