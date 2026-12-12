const nodemailer = require('nodemailer');
const axios = require('axios');

const sendWithBrevo = async (email, title, body) => {
    if (!process.env.BREVO_API_KEY) {
        throw new Error('BREVO_API_KEY is not configured');
    }
    if (!process.env.BREVO_SENDER_EMAIL) {
        throw new Error('BREVO_SENDER_EMAIL is not configured');
    }

    const response = await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
            sender: {
                name: process.env.BREVO_SENDER_NAME || 'Notes App',
                email: process.env.BREVO_SENDER_EMAIL,
            },
            to: [{ email }],
            subject: title,
            htmlContent: body,
        },
        {
            headers: {
                'api-key': process.env.BREVO_API_KEY,
                'Content-Type': 'application/json',
            },
            timeout: 15000,
        }
    );

    return response.data;
};

const mailSender = async (email, title, body) => {
    try {
        if (process.env.EMAIL_PROVIDER === 'brevo') {
            const info = await sendWithBrevo(email, title, body);
            console.log('email sent successfully', info.messageId);
            return info;
        }

        const port = Number(process.env.MAIL_PORT || 587);
        const transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST || 'smtp.gmail.com',
            port,
            secure: port === 465,
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS,
            }
        });

        let info = await transporter.sendMail({
            from: 'Notes App',
            to: `${email}`,
            subject: `${title}`,
            html: `${body}`
        });
        console.log(info.response);
        return info;

    } catch (err) {
        console.log('mail error', err);
        throw err;
    }
}

module.exports = mailSender;