const SupportQuery = require("../models/SupportQuery");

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

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Save query in MongoDB
    const newQuery = await SupportQuery.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject,
      message: message.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Your query has been submitted successfully!",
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