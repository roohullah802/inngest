import type { Request, Response } from "express";
import { User } from "../models/user.model.js";
import { inngest } from "../inngest/client.js";
import crypto from "crypto";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Please provide required fields",
      });
      return;
    }

    const existUser = await User.findOne({ email });

    if (existUser) {
      res.status(400).json({
        success: false,
        message: "user already exist",
      });
      return;
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    if (!user) {
      res.status(400).json({
        success: false,
        message: "user creation failed!",
      });
      return;
    }

    const code = crypto.randomInt(100000, 999999).toString();

    user.verificationCode = code;
    await user.save();

    const emailPayload = {
      name: "email/verify.email",
      data: {
        to: user.email,
        subject: `Welcome to our site, ${user.name}!`,
        body: `Please verify your account for the give OTP: ${code}`,
        user: {
          id: user._id,
          name: user.name,
        },
      },
    };

    await inngest.send([
      emailPayload,
      {
        name: "event/user.register",
        data: {
          id: user._id,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: "user register successfully",
    });
  } catch (error) {
    console.log(error);
  }
}

export async function verifyEml(req: Request, res: Response): Promise<void> {
  try {
    const { code, email } = req.body;
    if (!code || !email) {
      res.status(400).json({
        success: false,
        message: "Please provide required fields",
      });
      return;
    }

    const checkUserInDB = await User.findOne({ email });

    if (!checkUserInDB) {
      res.status(401).json({
        success: false,
        message: "User not found!",
      });
      return;
    }

    if (code !== checkUserInDB.verificationCode) {
      res.status(400).json({
        success: false,
        message: "invalid verification code",
      });
      return;
    }

    checkUserInDB.verificationCode = "";
    checkUserInDB.isVerified = true;
    await checkUserInDB.save();
    res
      .status(200)
      .json({ success: true, message: "User successfully verified" });
  } catch (error) {
    console.log(error);
  }
}
