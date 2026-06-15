// complaintController.js
const prisma = require('../config/db');
const { calculateTrustScore } = require('../services/trustScoreService');

exports.raiseComplaint = async (req, res) => {
  const { propertyId, category, description } = req.body;
  const userId = req.user.id;

  if (!propertyId || !category || !description) {
    return res.status(400).json({ message: 'Property ID, category, and description are required' });
  }

  const validCategories = ['wifi', 'plumbing', 'electrical', 'noise', 'cleanliness', 'other'];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  try {
    const property = await prisma.property.findUnique({
      where: { id: parseInt(propertyId) }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const complaint = await prisma.$transaction(async (tx) => {
      const c = await tx.complaint.create({
        data: {
          userId,
          propertyId: parseInt(propertyId),
          category,
          description,
          status: 'pending'
        }
      });

      // Log timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId,
          title: 'Complaint Raised',
          description: `Raised a ${category} complaint for ${property.title}.`,
          eventType: 'maintenance'
        }
      });

      return c;
    });

    // Recalculate trust score in the background
    calculateTrustScore(parseInt(propertyId));

    res.status(201).json(complaint);
  } catch (err) {
    console.error('Error raising complaint:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.resolveComplaint = async (req, res) => {
  const { id } = req.params;
  const { role, profileId } = req.user;

  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: parseInt(id) },
      include: { property: true }
    });

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Verify auth: Admin or property Agent
    if (role !== 'admin' && (role !== 'agent' || complaint.property.agentId !== profileId)) {
      return res.status(403).json({ message: 'Not authorized to resolve this complaint' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const c = await tx.complaint.update({
        where: { id: parseInt(id) },
        data: {
          status: 'resolved',
          resolvedAt: new Date()
        }
      });

      // Notification
      await tx.notification.create({
        data: {
          userId: complaint.userId,
          title: 'Complaint Resolved',
          message: `Your complaint regarding ${complaint.category} at ${complaint.property.title} has been resolved.`,
          isRead: false,
          link: '/complaints'
        }
      });

      return c;
    });

    // Recalculate trust score
    await calculateTrustScore(complaint.propertyId);

    res.json(updated);
  } catch (err) {
    console.error('Error resolving complaint:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyComplaints = async (req, res) => {
  const userId = req.user.id;
  const { role, profileId } = req.user;

  try {
    let complaints = [];

    if (role === 'student') {
      complaints = await prisma.complaint.findMany({
        where: { userId },
        include: { property: true },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'agent') {
      complaints = await prisma.complaint.findMany({
        where: {
          property: { agentId: profileId }
        },
        include: { property: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      });
    } else if (role === 'admin') {
      complaints = await prisma.complaint.findMany({
        include: { property: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json(complaints);
  } catch (err) {
    console.error('Error fetching complaints:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getComplaintAnalytics = async (req, res) => {
  const { role, profileId } = req.user;

  try {
    const where = {};
    if (role === 'agent') {
      where.property = { agentId: profileId };
    }

    const total = await prisma.complaint.count({ where });
    const resolved = await prisma.complaint.count({
      where: { ...where, status: 'resolved' }
    });

    const categories = ['wifi', 'plumbing', 'electrical', 'noise', 'cleanliness', 'other'];
    const categoryCounts = {};
    for (const cat of categories) {
      categoryCounts[cat] = await prisma.complaint.count({
        where: { ...where, category: cat }
      });
    }

    const resolutionRate = total > 0 ? parseFloat(((resolved / total) * 100).toFixed(2)) : 100;

    res.json({
      total,
      resolved,
      pending: total - resolved,
      resolutionRate,
      categoryCounts
    });
  } catch (err) {
    console.error('Error fetching complaint analytics:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
