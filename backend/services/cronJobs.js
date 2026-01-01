const cron = require('node-cron');
const Appointment = require('../models/Appointment');
const { sendAppointmentReminder } = require('./emailService');

// Send appointment reminders daily at 9 AM
exports.scheduleAppointmentReminders = () => {
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        try {
            console.log('🔔 Running appointment reminder cron job...');

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);

            const dayAfterTomorrow = new Date(tomorrow);
            dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

            // Find appointments for tomorrow that haven't had reminders sent
            const appointments = await Appointment.find({
                appointmentDate: {
                    $gte: tomorrow,
                    $lt: dayAfterTomorrow
                },
                status: { $in: ['pending', 'confirmed'] },
                reminderSent: false
            })
                .populate('patient')
                .populate('doctor', 'name specialization');

            console.log(`Found ${appointments.length} appointments needing reminders`);

            // Send reminders
            for (const appointment of appointments) {
                try {
                    await sendAppointmentReminder(
                        appointment,
                        appointment.patient,
                        appointment.doctor
                    );
                    console.log(`✅ Reminder sent for appointment ${appointment.appointmentNumber}`);
                } catch (error) {
                    console.error(`❌ Failed to send reminder for ${appointment.appointmentNumber}:`, error.message);
                }
            }

            console.log('✅ Appointment reminder cron job completed');
        } catch (error) {
            console.error('❌ Appointment reminder cron job error:', error);
        }
    });

    console.log('📅 Appointment reminder cron job scheduled (daily at 9:00 AM)');
};

// Auto-update expired prescriptions
exports.scheduleExpiredPrescriptionCheck = () => {
    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        try {
            console.log('💊 Checking for expired prescriptions...');

            const Prescription = require('../models/Prescription');

            const result = await Prescription.updateMany(
                {
                    validUntil: { $lt: new Date() },
                    status: 'active'
                },
                {
                    $set: { status: 'expired' }
                }
            );

            console.log(`✅ Updated ${result.modifiedCount} expired prescriptions`);
        } catch (error) {
            console.error('❌ Expired prescription check error:', error);
        }
    });

    console.log('💊 Expired prescription check scheduled (daily at midnight)');
};

// Auto-mark no-show appointments
exports.scheduleNoShowCheck = () => {
    // Run every hour
    cron.schedule('0 * * * *', async () => {
        try {
            const now = new Date();
            const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

            const result = await Appointment.updateMany(
                {
                    appointmentDate: { $lt: twoHoursAgo },
                    status: { $in: ['pending', 'confirmed'] }
                },
                {
                    $set: { status: 'no-show' }
                }
            );

            if (result.modifiedCount > 0) {
                console.log(`⏰ Marked ${result.modifiedCount} appointments as no-show`);
            }
        } catch (error) {
            console.error('❌ No-show check error:', error);
        }
    });

    console.log('⏰ No-show check scheduled (every hour)');
};

// Initialize all cron jobs
exports.initializeCronJobs = () => {
    console.log('\n🚀 Initializing cron jobs...');
    this.scheduleAppointmentReminders();
    this.scheduleExpiredPrescriptionCheck();
    this.scheduleNoShowCheck();
    console.log('✅ All cron jobs initialized\n');
};
