// buddyController.js
const prisma = require('../config/db');

exports.sendBuddyRequest = async (req, res) => {
  const { receiverId } = req.body;
  const senderId = req.user.id;

  if (!receiverId) {
    return res.status(400).json({ message: 'Receiver ID is required' });
  }

  if (senderId === parseInt(receiverId)) {
    return res.status(400).json({ message: 'You cannot add yourself as a buddy' });
  }

  try {
    const receiver = await prisma.user.findUnique({
      where: { id: parseInt(receiverId) }
    });

    if (!receiver || receiver.role !== 'student') {
      return res.status(404).json({ message: 'Target student not found' });
    }

    // Check if any buddy connection already exists
    const existing = await prisma.studentBuddy.findFirst({
      where: {
        OR: [
          { senderId, receiverId: parseInt(receiverId) },
          { senderId: parseInt(receiverId), receiverId: senderId }
        ]
      }
    });

    if (existing) {
      return res.status(400).json({
        message: existing.status === 'connected'
          ? 'You are already buddies'
          : 'A buddy request is already pending or existing'
      });
    }

    const request = await prisma.$transaction(async (tx) => {
      const b = await tx.studentBuddy.create({
        data: {
          senderId,
          receiverId: parseInt(receiverId),
          status: 'pending'
        }
      });

      // Send notification
      const senderUser = await tx.user.findUnique({ where: { id: senderId } });
      await tx.notification.create({
        data: {
          userId: parseInt(receiverId),
          title: 'Buddy Request Received',
          message: `${senderUser.name} sent you a buddy connection request.`,
          isRead: false,
          link: '/buddies'
        }
      });

      return b;
    });

    res.status(201).json(request);
  } catch (err) {
    console.error('Error sending buddy request:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.acceptBuddyRequest = async (req, res) => {
  const { requestId } = req.body;
  const userId = req.user.id;

  if (!requestId) {
    return res.status(400).json({ message: 'Request ID is required' });
  }

  try {
    const request = await prisma.studentBuddy.findUnique({
      where: { id: parseInt(requestId) }
    });

    if (!request || request.status !== 'pending') {
      return res.status(404).json({ message: 'Pending buddy request not found' });
    }

    if (request.receiverId !== userId) {
      return res.status(403).json({ message: 'You can only accept requests sent to you' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.studentBuddy.update({
        where: { id: parseInt(requestId) },
        data: { status: 'connected' }
      });

      // Send notification back to sender
      const receiverUser = await tx.user.findUnique({ where: { id: userId } });
      await tx.notification.create({
        data: {
          userId: request.senderId,
          title: 'Buddy Request Accepted',
          message: `${receiverUser.name} accepted your buddy connection request.`,
          isRead: false,
          link: '/buddies'
        }
      });

      return b;
    });

    res.json({ message: 'Buddy request accepted', connection: updated });
  } catch (err) {
    console.error('Error accepting buddy request:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getBuddies = async (req, res) => {
  const userId = req.user.id;

  try {
    // Fetch all connected relations
    const connections = await prisma.studentBuddy.findMany({
      where: {
        status: 'connected',
        OR: [
          { senderId: userId },
          { receiverId: userId }
        ]
      },
      include: {
        sender: {
          select: {
            id: true, name: true, email: true, studentProfile: true
          }
        },
        receiver: {
          select: {
            id: true, name: true, email: true, studentProfile: true
          }
        }
      }
    });

    // Map to list of buddy user details (excluding ourselves)
    const buddies = connections.map(c => {
      const buddyUser = c.senderId === userId ? c.receiver : c.sender;
      return buddyUser;
    });

    res.json(buddies);
  } catch (err) {
    console.error('Error fetching buddies:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getPendingRequests = async (req, res) => {
  const userId = req.user.id;

  try {
    const requests = await prisma.studentBuddy.findMany({
      where: {
        receiverId: userId,
        status: 'pending'
      },
      include: {
        sender: {
          select: {
            id: true, name: true, email: true, studentProfile: true
          }
        }
      }
    });

    res.json(requests);
  } catch (err) {
    console.error('Error fetching pending buddy requests:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
