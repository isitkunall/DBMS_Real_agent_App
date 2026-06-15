// paymentController.js
const prisma = require('../config/db');

exports.processPayment = async (req, res) => {
  const bookingId = req.body.bookingId || req.body.booking_id;
  const amount = req.body.amount;
  const method = req.body.method;

  if (!bookingId || !amount || !method) {
    return res.status(400).json({ message: 'Booking ID, amount, and method are required' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
      include: { property: true }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status === 'confirmed') {
      return res.status(400).json({ message: 'Booking already paid and confirmed' });
    }

    // Call Prisma transaction to wrap updates and payments insert
    await prisma.$transaction(async (tx) => {
      // 1. Create Payment
      await tx.payment.create({
        data: {
          bookingId: parseInt(bookingId),
          amount: parseFloat(amount),
          method
        }
      });

      // 2. Update Booking Status
      await tx.booking.update({
        where: { id: parseInt(bookingId) },
        data: { status: 'confirmed' }
      });

      // 3. Update Property Status
      await tx.property.update({
        where: { id: booking.propertyId },
        data: { status: 'booked' }
      });

      // 4. Create timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId: booking.userId,
          bookingId: booking.id,
          title: 'Payment Confirmed',
          description: `Payment of $${amount} received via ${method}. Booking for ${booking.property.title} confirmed.`,
          eventType: 'booking'
        }
      });

      // 5. Create notification
      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: 'Payment Successful',
          message: `Your payment for ${booking.property.title} was processed successfully.`,
          isRead: false,
          link: '/my-bookings'
        }
      });
    });

    res.json({ message: 'Payment successful, booking confirmed' });
  } catch (err) {
    console.error('Error processing payment:', err.message);
    if (err.code === 'P2002') {
      return res.status(400).json({ message: 'Payment already exists for this booking' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};
