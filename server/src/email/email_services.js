
import transporter from "../config/mailer.js";

export const sendRegistrationConfirmation = async ({
  email,
  participantName,
  eventName,
  eventDate,
  eventVenue,
  ticketName,
  registrationId,
}) => {
  const formattedDate = new Date(eventDate).toLocaleString("en-IN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Registration Confirmed - ${eventName}`,

    text: `
Hello ${participantName},

Your registration for ${eventName} has been confirmed!

Registration ID: ${registrationId}
Event: ${eventName}
Date: ${formattedDate}
Venue: ${eventVenue || "Online"}
Ticket: ${ticketName}

Please keep your registration ID for future reference.

Thank you for registering with Gatherly!
    `,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #6D4AFF;">Gatherly</h1>
          <h2>Registration Confirmed!</h2>
        </div>

        <p>Hello ${escapeHtml(participantName)},</p>

        <p>
          Your registration for
          <strong>${escapeHtml(eventName)}</strong>
          has been successfully confirmed.
        </p>

        <div style="background: #f7f5ff; padding: 20px; border-radius: 10px;">
          <p><strong>Registration ID:</strong> ${escapeHtml(registrationId)}</p>
          <p><strong>Event:</strong> ${escapeHtml(eventName)}</p>
          <p><strong>Date:</strong> ${escapeHtml(formattedDate)}</p>
          <p><strong>Venue:</strong> ${escapeHtml(eventVenue || "Online")}</p>
          <p><strong>Ticket:</strong> ${escapeHtml(ticketName)}</p>
        </div>

        <p>Please keep your registration ID for future reference.</p>

        <p>Thank you for registering with Gatherly!</p>
        <p style="color: #777;">The Gatherly Team</p>
      </div>
    `,
  });

  return info.messageId;
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}
