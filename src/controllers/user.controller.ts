import { inngest } from "../inngest/client.js";
import { User, type IUser } from "../models/user.model.js";

export class UserController {
  public static async register(name: string, email: string, password: string) {
    try {
      await inngest.send({
        name: "user.create",
        data: { name, email, password },
      });
    } catch (error) {
      console.log(error);
    }
  }
}
