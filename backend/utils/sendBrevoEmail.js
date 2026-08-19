import SibApiV3Sdk from "sib-api-v3-sdk";
import dotenv from "dotenv";

dotenv.config();

const logToFile = (msg) => {
  console.log(`[Brevo] ${msg}`);
};

const sendBrevoEmail = async (to, subject, htmlContent, attachments = []) => {
  logToFile(`sendBrevoEmail called for ${to}`);
  logToFile(`Subject: ${subject}`);
  logToFile(`Attachments: ${attachments.length}`);
  
  SibApiV3Sdk.ApiClient.instance.authentications["api-key"].apiKey =
    process.env.BREVO_API_KEY;
  const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

  const sendSmtpEmail = {
    to: [{ email: to }],
    sender: {
      email: process.env.BREVO_SENDER_EMAIL || "your_verified_sender@email.com",
      name: process.env.BREVO_SENDER_NAME || "NITS Dashboard",
    },
    subject,
    htmlContent,
  };

  // Add attachments if provided - Brevo format
  // Brevo expects `attachment` (singular), not `attachments`.
  if (attachments && attachments.length > 0) {
    sendSmtpEmail.attachment = attachments.map((att) => {
      logToFile(`\n📎 Attachment Details:`);
      logToFile(`   Name: ${att.name}`);
      logToFile(`   Content length (base64): ${att.content.length} chars`);
      logToFile(`   First 100 chars: ${att.content.substring(0, 100)}`);
      
      return {
        name: att.name,
        content: att.content,
      };
    });
    logToFile(`\nSending ${attachments.length} attachment(s)...`);
    logToFile(`Full payload: ${JSON.stringify(sendSmtpEmail, null, 2).substring(0, 500)}...`);
  }

  try {
    logToFile(`\n>>> Calling Brevo API...`);
    const response = await apiInstance.sendTransacEmail(sendSmtpEmail);
    logToFile(`<<< Brevo Response: ${JSON.stringify(response)}`);
    logToFile(`✅ Email sent successfully`);
    console.log("✅ Brevo email sent successfully");
    return true;
  } catch (error) {
    logToFile(`\n!!! ERROR from Brevo API !!!`);
    logToFile(`Error Message: ${error.message}`);
    logToFile(`Error Code: ${error.code}`);
    logToFile(`Error Status: ${error.status}`);
    
    if (error.response) {
      logToFile(`Response Status: ${error.response.status}`);
      logToFile(`Response Headers: ${JSON.stringify(error.response.headers)}`);
      logToFile(`Response Body: ${JSON.stringify(error.response.body || error.response.text || error.response)}`);
    }
    
    logToFile(`Full Error: ${JSON.stringify(error, null, 2)}`);
    
    console.error("❌ Brevo email sending failed:", error.message);
    throw error;
  }
};

export default sendBrevoEmail;
