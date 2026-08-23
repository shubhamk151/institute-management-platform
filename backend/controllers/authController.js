import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Student } from "../models/studentsModel.js";
import { Admin } from "../models/adminModel.js";
import { redis } from "../config/redis.js";
import emailQueue from "../email_service/email.queue.js";
import emailJob from "../email_service/email.models/email_job.model.js";
import EmailTemplate from "../email_service/email.models/email_template.model.js";

const cookieName = "token";
const OTP_TTL_SECONDS = Number(process.env.OTP_TTL_SECONDS) || 300;

const buildToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || "nits-secret", {
    expiresIn: "7d",
  });
};

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const setAuthCookie = (res, token) => {
  res.cookie(cookieName, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  res.clearCookie(cookieName, getCookieOptions());
};

const getRegisterOtpKey = (email) => {
  return `otp:student:register:${email.toLowerCase().trim()}`;
};

const studentRegister = async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    // gender,
    // DOB,
    // education,
    // college,
    // domain,
  } = req.body;

  if (!name || !email || !phone || !password) {
    return res.status(400).json({
      message: "name, email, phone and password are required",
    });
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();
    const existingStudent = await Student.findOne({
      where: { email: normalizedEmail },
    });

    if (existingStudent) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpKey = getRegisterOtpKey(normalizedEmail);

    // await redis.set(
    //   otpKey,
    //   JSON.stringify({
    //     otp,
    //     studentData: {
    //       name,
    //       email: normalizedEmail,
    //       phone,
    //       password: hashedPassword,
    //       // gender,
    //       // DOB,
    //       // education,
    //       // college,
    //       // domain,
    //     },
    //   }),
    //   "EX",
    //   OTP_TTL_SECONDS,
    // );

    const student = await Student.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      // gender,
      // DOB,
      // education,
      // college,
      // domain,
    });
    const template = await EmailTemplate.findOne({
      where: { name: "Student Welcome Email" },
    });

    if (!template) {
      throw new Error("Email template not found");
    }

    const templateData = {
      name,
      otp,
      email: normalizedEmail,
    };


    function renderTemplate(template, data) {
      return template.replace(
        /{{\s*([^}]+)\s*}}/g,
        (_, key) => data[key.trim()] ?? "",
      );
    }

    const subject = renderTemplate(template.subject, templateData);

    const htmlContent = renderTemplate(template.htmlContent, templateData);

    const textContent = renderTemplate(template.textContent, templateData);

    const newEmailJob = await emailJob.create({
      userId: student.dataValues.uuid,
      templateId: template.id,
      toEmail: normalizedEmail,
      fromEmail: "shubhamkakade151@gmail.com",
      subject,
      htmlContent,
      textContent,
      templateData,
      status: "QUEUED",
    });
    console.log(newEmailJob);

    await emailQueue.add(
      "sendOTP",
      {
        emailJobId: newEmailJob.dataValues.id,
      },
      {
        attempts: 5,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: true,
      },
    );

    return res.status(200).json({
      message: "OTP sent to your email. Verify OTP to complete registration.",
      email: normalizedEmail,
      expiresInSeconds: OTP_TTL_SECONDS,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Email already registered" });
    }
    res.status(400).json({ message: error.message });
  }
};

const verifyStudentRegisterOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "email and otp are required" });
  }

  try {
    const normalizedEmail = email.toLowerCase().trim();
    const otpKey = getRegisterOtpKey(normalizedEmail);
    const pendingRegistration = await redis.get(otpKey);

    if (!pendingRegistration) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    const parsed = JSON.parse(pendingRegistration);

    if (parsed.otp !== String(otp)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const existingStudent = await Student.findOne({
      where: { email: normalizedEmail },
    });
    if (existingStudent) {
      await redis.del(otpKey);
      return res.status(409).json({ message: "Email already registered" });
    }

    const student = await Student.create(parsed.studentData);
    await redis.del(otpKey);

    setAuthCookie(res, buildToken({ id: student.id, role: "student" }));
    return res.status(201).json({
      message: "Student registered successfully",
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const studentLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  try {
    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    setAuthCookie(res, buildToken({ id: student.id, role: "student" }));
    res.status(200).json({
      message: "Student login successful",
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// const studentForgotPassword = async (req, res) => {
//   const { email } = req.body;

//   try {
//     const student = await Student.findOne({ where: { email } });
//     if (!student) {
//       return res.status(404).json({ message: "Student not found" });
//     }

//     // Here you would typically send an email with a password reset link
//     res.status(200).json({ message: "Password reset link sent to your email" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

const adminRegister = async (req, res) => {
  const { name, email, password, setupKey } = req.body;

  if (!name || !email || !password || !setupKey) {
    return res.status(400).json({
      message: "name, email, password and setupKey are required",
    });
  }

  if (setupKey !== process.env.ADMIN_SETUP_KEY) {
    return res.status(403).json({ message: "Invalid admin setup key" });
  }

  try {
    const existingAdmin = await Admin.findOne({ where: { email } });
    if (existingAdmin) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
    });

    setAuthCookie(res, buildToken({ id: admin.id, role: "admin" }));
    res.status(201).json({
      message: "Admin registered successfully",
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  try {
    const admin = await Admin.findOne({ where: { email } });
    if (!admin) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    setAuthCookie(res, buildToken({ id: admin.id, role: "admin" }));
    res.status(200).json({
      message: "Admin login successful",
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const me = async (req, res) => {
  try {
    if (req.user.role === "student") {
      const student = await Student.findByPk(req.user.id, {
        attributes: { exclude: ["password"] },
      });

      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      return res.status(200).json({ role: "student", user: student });
    }

    const admin = await Admin.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res.status(200).json({ role: "admin", user: admin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const logout = async (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({ message: "Logged out successfully" });
};

export {
  studentRegister,
  verifyStudentRegisterOtp,
  studentLogin,
  //   studentForgotPassword,
  adminRegister,
  adminLogin,
  me,
  logout,
};
