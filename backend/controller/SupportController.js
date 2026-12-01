
const SupportQuery = require("../models/SupportQuery");
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const submitSupportQuery = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required."
      });
    }

    // Clean input values
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Save query in MongoDB
    const newQuery = await SupportQuery.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage
    });

    // Send email notification using Resend
    let emailSent = false;

    try {
      const { data, error } = await resend.emails.send({
        from: "FasalVistaar Support <onboarding@resend.dev>",
        to: [process.env.SUPPORT_EMAIL],
        replyTo: cleanEmail,
        subject: `New Support Query: ${cleanSubject}`,
        text: `
New Help & Support Query - FasalVistaar

Name: ${cleanName}
Email: ${cleanEmail}
Subject: ${cleanSubject}

Message:
${cleanMessage}

Query ID: ${newQuery._id}
        `
      });

      if (error) {
        console.error("Resend Email Error:", error);
      } else {
        emailSent = true;
        console.log("Support email sent successfully:", data?.id);
      }

    } catch (emailError) {
      // Email failure should not delete the saved support query
      console.error("Email Notification Error:", emailError);
    }

    return res.status(201).json({
      success: true,
      message: "Your query has been submitted successfully!",
      emailSent,
      query: {
        id: newQuery._id,
        name: newQuery.name,
        email: newQuery.email,
        subject: newQuery.subject,
        status: newQuery.status,
        createdAt: newQuery.createdAt
      }
    });

  } catch (error) {
    console.error("Support Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while submitting your query."
    });
  }
};

module.exports = {
  submitSupportQuery
};
