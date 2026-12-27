import emailjs from '@emailjs/browser';

export async function sendEmailJsContact(data, config = {
  serviceId: import.meta.env?.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env?.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env?.VITE_EMAILJS_PUBLIC_KEY
}, send = emailjs.send) {
  if (!config.serviceId || !config.templateId || !config.publicKey) {
    throw new Error('Your message was saved, but email notifications are not configured.');
  }
  try {
    await send(config.serviceId, config.templateId, {
      from_name: data.name,
      reply_to: data.email,
      subject: data.subject,
      message: data.message
    }, {publicKey: config.publicKey});
  } catch {
    throw new Error('Your message was saved, but the email notification could not be sent. Please try again later.');
  }
}
