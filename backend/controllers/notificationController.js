// notificationController.js
const prisma = require('../config/db');

exports.getMyNotifications = async (req, res) => {
  const userId = req.user.id;

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(notifications);
  } catch (err) {
    console.error('Error fetching notifications:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.markAsRead = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(id) }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (notification.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await prisma.notification.update({
      where: { id: parseInt(id) },
      data: { isRead: true }
    });

    res.json(updated);
  } catch (err) {
    console.error('Error marking notification as read:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getTimeline = async (req, res) => {
  const userId = req.user.id;

  try {
    const events = await prisma.housingTimelineEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(events);
  } catch (err) {
    console.error('Error fetching timeline events:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
