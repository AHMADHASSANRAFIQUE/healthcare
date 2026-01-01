const nodemailer = require('nodemailer');
const Notification = require('../models/Notification');

// Create transporter
const createTransporter = () => {
    if (process.env.EMAIL_HOST && process.env.EMAIL_PORT) {
        // Production: Use SMTP
        return nodemailer.createTransporter({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: process.env.EMAIL_PORT == 465,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    } else {
        // Development: Log to console
        return {
            sendMail: async (mailOptions) => {
                console.log('\n📧 EMAIL (Development Mode):');
                console.log('To:', mailOptions.to);
                console.log('Subject:', mailOptions.subject);
                console.log('Message:', mailOptions.text);
                console.log('---\n');
                return { messageId: 'dev-' + Date.now() };
            }
        };
    }
};

// Send appointment confirmation email
exports.sendAppointmentConfirmation = async (appointment, patient, doctor) => {
    try {
        const transporter = createTransporter();

        const subject = `Appointment Confirmation - ${appointment.appointmentNumber}`;
        const message = `
Dear ${patient.firstName} ${patient.lastName},

Your appointment has been confirmed!

Appointment Details:
- Appointment Number: ${appointment.appointmentNumber}
- Doctor: Dr. ${doctor.name}
- Specialization: ${doctor.specialization}
- Date: ${new Date(appointment.appointmentDate).toLocaleDateString()}
- Time: ${appointment.timeSlot.startTime} - ${appointment.timeSlot.endTime}
- Reason: ${appointment.reasonForVisit}
- Consultation Fee: $${appointment.payment.amount}

Please arrive 10 minutes before your scheduled time.

If you need to reschedule or cancel, please contact us at least 24 hours in advance.

Best regards,
Healthcare System Team
    `.trim();

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@healthcare.com',
            to: patient.email,
            subject,
            text: message,
            html: `<pre>${message}</pre>`
        };

        const info = await transporter.sendMail(mailOptions);

        // Log notification
        await Notification.create({
            recipient: patient.user,
            recipientEmail: patient.email,
            type: 'email',
            category: 'appointment-confirmation',
            subject,
            message,
            status: 'sent',
            sentAt: new Date(),
            relatedAppointment: appointment._id
        });

        return info;
    } catch (error) {
        console.error('Email send error:', error);

        // Log failed notification
        await Notification.create({
            recipient: patient.user,
            recipientEmail: patient.email,
            type: 'email',
            category: 'appointment-confirmation',
            subject: `Appointment Confirmation - ${appointment.appointmentNumber}`,
            message: 'Failed to send',
            status: 'failed',
            failureReason: error.message,
            relatedAppointment: appointment._id
        });

        throw error;
    }
};

// Send appointment reminder (24 hours before)
exports.sendAppointmentReminder = async (appointment, patient, doctor) => {
    try {
        const transporter = createTransporter();

        const subject = `Appointment Reminder - Tomorrow at ${appointment.timeSlot.startTime}`;
        const message = `
Dear ${patient.firstName} ${patient.lastName},

This is a reminder about your upcoming appointment tomorrow.

Appointment Details:
- Appointment Number: ${appointment.appointmentNumber}
- Doctor: Dr. ${doctor.name}
- Date: ${new Date(appointment.appointmentDate).toLocaleDateString()}
- Time: ${appointment.timeSlot.startTime} - ${appointment.timeSlot.endTime}

Please remember to:
- Arrive 10 minutes early
- Bring your insurance card and ID
- Bring any relevant medical records

If you need to cancel or reschedule, please contact us immediately.

Best regards,
Healthcare System Team
    `.trim();

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@healthcare.com',
            to: patient.email,
            subject,
            text: message,
            html: `<pre>${message}</pre>`
        };

        const info = await transporter.sendMail(mailOptions);

        // Log notification
        await Notification.create({
            recipient: patient.user,
            recipientEmail: patient.email,
            type: 'email',
            category: 'appointment-reminder',
            subject,
            message,
            status: 'sent',
            sentAt: new Date(),
            relatedAppointment: appointment._id
        });

        // Mark reminder as sent
        appointment.reminderSent = true;
        await appointment.save();

        return info;
    } catch (error) {
        console.error('Reminder send error:', error);
        throw error;
    }
};

// Send appointment cancellation email
exports.sendAppointmentCancellation = async (appointment, patient, doctor, reason) => {
    try {
        const transporter = createTransporter();

        const subject = `Appointment Cancelled - ${appointment.appointmentNumber}`;
        const message = `
Dear ${patient.firstName} ${patient.lastName},

Your appointment has been cancelled.

Cancelled Appointment Details:
- Appointment Number: ${appointment.appointmentNumber}
- Doctor: Dr. ${doctor.name}
- Date: ${new Date(appointment.appointmentDate).toLocaleDateString()}
- Time: ${appointment.timeSlot.startTime} - ${appointment.timeSlot.endTime}
${reason ? `\nReason: ${reason}` : ''}

If you would like to reschedule, please contact us or book a new appointment through our system.

Best regards,
Healthcare System Team
    `.trim();

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@healthcare.com',
            to: patient.email,
            subject,
            text: message,
            html: `<pre>${message}</pre>`
        };

        const info = await transporter.sendMail(mailOptions);

        // Log notification
        await Notification.create({
            recipient: patient.user,
            recipientEmail: patient.email,
            type: 'email',
            category: 'appointment-cancellation',
            subject,
            message,
            status: 'sent',
            sentAt: new Date(),
            relatedAppointment: appointment._id
        });

        return info;
    } catch (error) {
        console.error('Cancellation email error:', error);
        throw error;
    }
};

// Send prescription email
exports.sendPrescriptionEmail = async (prescription, patient, doctor) => {
    try {
        const transporter = createTransporter();

        const medicationList = prescription.medications.map((med, index) =>
            `${index + 1}. ${med.name} - ${med.dosage}
   Frequency: ${med.frequency}
   Duration: ${med.duration}
   Instructions: ${med.instructions || 'N/A'}`
        ).join('\n\n');

        const subject = `Prescription - ${prescription.prescriptionNumber}`;
        const message = `
Dear ${patient.firstName} ${patient.lastName},

Your prescription has been issued by Dr. ${doctor.name}.

Prescription Number: ${prescription.prescriptionNumber}
Issue Date: ${new Date(prescription.issueDate).toLocaleDateString()}
Valid Until: ${new Date(prescription.validUntil).toLocaleDateString()}

Diagnosis: ${prescription.diagnosis}

Medications:
${medicationList}

${prescription.generalInstructions ? `\nGeneral Instructions:\n${prescription.generalInstructions}` : ''}
${prescription.dietaryRestrictions ? `\nDietary Restrictions:\n${prescription.dietaryRestrictions}` : ''}

Please consult with your pharmacist if you have any questions about your medications.

Best regards,
Dr. ${doctor.name}
${doctor.specialization}
    `.trim();

        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@healthcare.com',
            to: patient.email,
            subject,
            text: message,
            html: `<pre>${message}</pre>`
        };

        const info = await transporter.sendMail(mailOptions);

        // Log notification and update prescription
        await Notification.create({
            recipient: patient.user,
            recipientEmail: patient.email,
            type: 'email',
            category: 'prescription-ready',
            subject,
            message,
            status: 'sent',
            sentAt: new Date(),
            relatedPrescription: prescription._id
        });

        prescription.emailSent = true;
        prescription.emailSentAt = new Date();
        await prescription.save();

        return info;
    } catch (error) {
        console.error('Prescription email error:', error);
        throw error;
    }
};
