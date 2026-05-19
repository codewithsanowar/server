import TryCatch from "../middlewares/TryCatch.js";
import { ContactMessage } from "../models/ContactMessage.js";

export const submitContactMessage = TryCatch(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      message: "name, email, and message are required",
    });
  }

  const created = await ContactMessage.create({
    name,
    email,
    phone: phone || "",
    subject: subject || "",
    message,
  });

  return res.status(201).json({
    message: "Contact message submitted successfully",
    contact: created,
  });
});

export const getAllContactMessagesForAdmin = TryCatch(async (req, res) => {
  const contacts = await ContactMessage.find({})
    .sort({ createdAt: -1 })
    .select("name email phone subject message createdAt");

  return res.status(200).json({ contacts });
});

export const deleteContactMessageForAdmin = TryCatch(async (req, res) => {
  const { id } = req.params;

  const deleted = await ContactMessage.findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({ message: "Contact message not found" });
  }

  return res.status(200).json({ message: "Contact message deleted" });
});

