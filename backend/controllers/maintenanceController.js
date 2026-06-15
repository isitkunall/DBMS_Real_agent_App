// maintenanceController.js
const prisma = require('../config/db');

exports.requestMaintenance = async (req, res) => {
  const bookingId = req.body.bookingId || req.body.booking_id;
  const issueType = req.body.issueType || req.body.issue_type;
  const description = req.body.description;
  const userId = req.user.id;

  if (!bookingId || !issueType || !description) {
    return res.status(400).json({ message: 'Booking ID, issue type, and description are required' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ message: 'You can only request maintenance for your own booking' });
    }

    const request = await prisma.$transaction(async (tx) => {
      const mr = await tx.maintenanceRequest.create({
        data: {
          userId,
          bookingId: parseInt(bookingId),
          propertyId: booking.propertyId,
          issueType,
          description,
          status: 'pending'
        }
      });

      // Write timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId,
          bookingId: booking.id,
          title: 'Maintenance Requested',
          description: `Filed a repair request for issue: ${issueType}.`,
          eventType: 'maintenance'
        }
      });

      return mr;
    });

    res.status(201).json(request);
  } catch (err) {
    console.error('Error raising maintenance request:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateMaintenanceStatus = async (req, res) => {
  const { id } = req.params;
  const { status, visitDate } = req.body;
  const { role, profileId } = req.user;

  if (!status || !['pending', 'scheduled', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Valid status is required' });
  }

  try {
    const request = await prisma.maintenanceRequest.findUnique({
      where: { id: parseInt(id) },
      include: { property: true }
    });

    if (!request) {
      return res.status(404).json({ message: 'Maintenance request not found' });
    }

    // Verify auth: Admin or property Agent
    if (role !== 'admin' && (role !== 'agent' || request.property.agentId !== profileId)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const mr = await tx.maintenanceRequest.update({
        where: { id: parseInt(id) },
        data: {
          status,
          visitDate: visitDate ? new Date(visitDate) : undefined
        }
      });

      // Send notification to tenant
      await tx.notification.create({
        data: {
          userId: request.userId,
          title: 'Maintenance Request Update',
          message: `Your repair request for ${request.issueType} was set to ${status}.`,
          isRead: false,
          link: '/maintenance'
        }
      });

      // Log timeline event if completed
      if (status === 'completed') {
        await tx.housingTimelineEvent.create({
          data: {
            userId: request.userId,
            bookingId: request.bookingId,
            title: 'Maintenance Resolved',
            description: `Repair for ${request.issueType} was completed successfully.`,
            eventType: 'maintenance'
          }
        });
      }

      return mr;
    });

    res.json(updated);
  } catch (err) {
    console.error('Error updating maintenance status:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyMaintenance = async (req, res) => {
  const userId = req.user.id;
  const { role, profileId } = req.user;

  try {
    let requests = [];

    if (role === 'student') {
      requests = await prisma.maintenanceRequest.findMany({
        where: { userId },
        include: { property: true },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'agent') {
      requests = await prisma.maintenanceRequest.findMany({
        where: {
          property: { agentId: profileId }
        },
        include: { property: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'admin') {
      requests = await prisma.maintenanceRequest.findMany({
        include: { property: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json(requests);
  } catch (err) {
    console.error('Error fetching maintenance requests:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
