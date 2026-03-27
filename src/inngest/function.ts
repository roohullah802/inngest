import { UserController } from "../controllers/user.controller.js";
import { sendEmail } from "../mailer/nodemailer.js";
import { User } from "../models/user.model.js";
import { inngest } from "./client.js";
import { RetryAfterError } from "inngest";

const helloWorld = inngest.createFunction(
  {
    id: "user-welcome-email",
    retries: 3,
    concurrency: 100,
    triggers: [{ event: "test/send-email" }],
  },
  async ({ event, step }) => {
    const { email, name } = event.data;
    await step.run("send-email", async () => {
      await sendEmail(
        email,
        "Welcome email",
        `Welcome to my site ${name || ""}`,
      );
    });

    await step.run("do-job", async () => {
      return "heyy";
    });
  },
);

const registerUser = inngest.createFunction(
  {
    id: "user-registration-flow",
    triggers: [{ event: "user.create" }],
  },
  async ({ event, step }) => {
    const { name, email, password } = event.data as {
      name: string;
      email: string;
      password: string;
    };
    await step.run("create-user", async () => {
      await UserController.register(name, email, password);
    });
  },
);

const deleteUser = inngest.createFunction(
  {
    id: "user-delete-cleanup",
    triggers: [{ event: "user.delete" }],
  },
  async ({ event, step }) => {
    await step.run("delete-user", async () => {
      const id = event.data;

      const user = await User.findByIdAndDelete(id);
      if (!user) {
        return "User already deleted or not found";
      }
      return "User deleted successfully";
    });
  },
);

const scheduleUser = inngest.createFunction(
  {
    id: "schedule-user",
    triggers: [{ cron: "*/3 * * * *" }],
  },
  async ({ event, step }) => {
    await step.run("schedule.user", async () => {
      console.log("Running automatically every 3 minutes!");
    });
  },
);

export const functions: ReturnType<typeof inngest.createFunction>[] = [
  helloWorld,
  registerUser,
  deleteUser,
  scheduleUser,
];
