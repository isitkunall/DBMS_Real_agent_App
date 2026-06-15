// announcementController.js
const prisma = require('../config/db');

exports.createAnnouncement = async (req, res) => {
  const { title, message, targetPropertyId } = req.body;
  const { role, profileId, id: userId } = req.user;

  if (!title || !message) {
    return res.status(400).json({ message: 'Title and message are required' });
  }

  try {
    let targetUserIds = [];

    // If targetPropertyId is provided, notify all students with active bookings on that property
    if (targetPropertyId) {
      const property = await prisma.property.findUnique({
        where: { id: parseInt(targetPropertyId) }
      });

      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      // Agents can only post to their own properties
      if (role === 'agent' && property.agentId !== profileId) {
        return res.status(403).json({ message: 'Not authorized to post announcements for this property' });
      }

      const activeBookings = await prisma.booking.findMany({
        where: {
          propertyId: parseInt(targetPropertyId),
          status: 'confirmed'
        },
        select: { userId: true }
      });

      targetUserIds = activeBookings.map(b => b.userId);
    } 
    // System-wide announcement (Admin only)
    else {
      if (role !== 'admin') {
        return res.status(403).json({ message: 'Only admins can make system-wide announcements' });
      }

      const students = await prisma.user.findMany({
        where: { role: 'student' },
        select: { id: true }
      });

      targetUserIds = students.map(s => s.id);
    }

    if (targetUserIds.length === 0) {
      return res.status(200).json({ message: 'No recipients found for this announcement', count: 0 });
    }

    // Create notifications for all target users
    const announcementTitle = `[ANNOUNCEMENT] ${title}`;
    const notificationData = targetUserIds.map(uid => ({
      userId: uid,
      title: announcementTitle,
      message,
      isRead: false,
      link: targetPropertyId ? `/properties/${targetPropertyId}` : '/dashboard'
    }));

    await prisma.notification.createMany({
      data: notificationData
    });

    res.status(201).json({
      message: 'Announcement broadcast successfully',
      recipientsCount: targetUserIds.length
    });
  } catch (err) {
    console.error('Error creating announcement:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAnnouncements = async (req, res) => {
  const userId = req.user.id;

  try {
    const announcements = await prisma.notification.findMany({
      where: {
        userId,
        title: {
          startsWith: '[ANNOUNCEMENT]'
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Clean up titles for clean display
    const cleaned = announcements.map(a => ({
      ...a,
      title: a.title.replace(/^\[ANNOUNCEMENT\]\s*/, '')
    }));

    res.json(cleaned);
  } catch (err) {
    console.error('Error fetching announcements:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
