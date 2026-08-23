import { BrevoClient } from "@getbrevo/brevo";

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!to) {
      throw new Error("Recipient email (to) is required");
    }

    if (!subject) {
      throw new Error("Email subject is required");
    }

    console.log("Sending email:");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("HTML Content:", html);
    console.log("Text Content:", text);

    const result = await brevo.transactionalEmails.sendTransacEmail({
      subject,
      htmlContent: html,
      textContent: text,

      sender: {
        name: process.env.BREVO_SENDER_NAME,
        email: process.env.BREVO_SENDER_EMAIL,
      },

      to: [
        {
          email: to,
          name: to,
        },
      ],
    });

    console.log("Brevo response:", result);

    return result;
  } catch (error) {
    console.error("Brevo error:", error);
    throw error;
  }
};

export { sendEmail };
