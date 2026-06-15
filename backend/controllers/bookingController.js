const prisma = require('../config/db');
const { logAction } = require('../services/auditLogService');

exports.createBooking = async (req, res) => {
  const propertyId = req.body.propertyId || req.body.property_id;
  const startDate = req.body.startDate || req.body.start_date;
  const endDate = req.body.endDate || req.body.end_date;
  const userId = req.user.id;

  if (!propertyId || !startDate || !endDate) {
    return res.status(400).json({ message: 'Property ID, start date, and end date are required' });
  }

  try {
    const sDate = new Date(startDate);
    const eDate = new Date(endDate);

    if (eDate <= sDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Check if property exists and is available
    const property = await prisma.property.findUnique({
      where: { id: parseInt(propertyId) }
    });

    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.status === 'maintenance') {
      return res.status(400).json({ message: 'Property is currently under maintenance' });
    }

    // Check if there is already an active booking for this property
    const activeBooking = await prisma.booking.findFirst({
      where: {
        propertyId: parseInt(propertyId),
        status: { in: ['pending', 'confirmed'] }
      }
    });

    if (activeBooking) {
      return res.status(400).json({ message: 'Property already has an active booking.' });
    }

    const newBooking = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.create({
        data: {
          userId,
          propertyId: parseInt(propertyId),
          startDate: sDate,
          endDate: eDate,
          status: 'pending'
        }
      });

      // Write timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId,
          bookingId: b.id,
          title: 'Booking Pending',
          description: `Requested booking for ${property.title}. Waiting for payment.`,
          eventType: 'booking'
        }
      });

      return b;
    });

    res.status(201).json(newBooking);
  } catch (err) {
    console.error('Error creating booking:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyBookings = async (req, res) => {
  const userId = req.user.id;
  const { role, profileId } = req.user;

  try {
    let bookings = [];

    if (role === 'student') {
      bookings = await prisma.booking.findMany({
        where: { userId },
        include: {
          property: true,
          payment: true,
          review: true
        },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'agent') {
      bookings = await prisma.booking.findMany({
        where: {
          property: {
            agentId: profileId
          }
        },
        include: {
          property: true,
          payment: true,
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'admin') {
      bookings = await prisma.booking.findMany({
        include: {
          property: true,
          payment: true,
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json(bookings);
  } catch (err) {
    console.error('Error fetching bookings:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  const bookingId = req.params.id;
  const { role, profileId } = req.user;

  if (!status || !['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Valid status is required' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
      include: { property: true }
    });

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Authorization checks
    if (role === 'student' && booking.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (role === 'agent' && booking.property.agentId !== profileId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedBooking = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id: parseInt(bookingId) },
        data: { status }
      });

      // Update property status based on new booking status
      if (status === 'confirmed') {
        await tx.property.update({
          where: { id: booking.propertyId },
          data: { status: 'booked' }
        });
      } else if (status === 'cancelled' || status === 'completed') {
        await tx.property.update({
          where: { id: booking.propertyId },
          data: { status: 'available' }
        });
      }

      // Record timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId: booking.userId,
          bookingId: booking.id,
          title: `Booking ${status.toUpperCase()}`,
          description: `Booking for property ${booking.property.title} was set to ${status}.`,
          eventType: status === 'cancelled' ? 'checkout' : 'booking'
        }
      });

      // Log audit action
      await logAction(booking.userId, `BOOKING_${status.toUpperCase()}`, `Booking status for property ${booking.property.title} (ID: ${booking.propertyId}) was set to ${status}.`, req.ip);

      // Send in-app notification
      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: `Booking Update: ${status.toUpperCase()}`,
          message: `Your booking for ${booking.property.title} has been ${status}.`,
          isRead: false,
          link: '/my-bookings'
        }
      });

      return b;
    });

    res.json(updatedBooking);
  } catch (err) {
    console.error('Error updating booking status:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
