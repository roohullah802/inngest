import express from "express";
import "dotenv/config";
import { inngest } from "./inngest/client.js";
import { serve } from "inngest/express";
import { functions } from "./inngest/function.js";
import { connectDB } from "./db/connectDB.js";
import userRoute from "./routes/user.route.js";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions,
  }),
);

app.use("/api/user", userRoute);

app.listen(PORT, () => {
  console.log("Server started at ", PORT);
  connectDB();
});
