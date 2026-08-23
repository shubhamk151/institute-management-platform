import EmailTemplate from "../email.models/email_template.model.js";

const createEmailTemplate = async (req, res) => {
  const { name, type, subject, htmlContent, textContent, variables, status } =
    req.body;

  if (!name || !type || !subject) {
    return res.status(400).json({
      success: false,
      message: "name, type, and subject are required",
    });
  }
  console.log("working");

  try {
    const template = await EmailTemplate.create({
      name,
      type,
      subject,
      htmlContent,
      textContent,
      variables,
      status,
      createdBy: req.user?.id,
    });

    return res.status(201).json({ success: true, data: template });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "A template with this type already exists",
      });
    }

    return res.status(400).json({ success: false, message: error.message });
  }
};

const getAllEmailTemplates = async (req, res) => {
  try {
    const templates = await EmailTemplate.findAll();
    return res.status(200).json({ success: true, data: templates });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export { createEmailTemplate, getAllEmailTemplates };
