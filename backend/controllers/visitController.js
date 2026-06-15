// visitController.js
const prisma = require('../config/db');

exports.getMyVisits = async (req, res) => {
  const userId = req.user.id;
  const { role, profileId } = req.user;

  try {
    let visits = [];

    if (role === 'student') {
      visits = await prisma.visitSchedule.findMany({
        where: { userId },
        include: {
          property: true
        },
        orderBy: { visitDate: 'asc' }
      });
    } else if (role === 'agent') {
      visits = await prisma.visitSchedule.findMany({
        where: {
          property: {
            agentId: profileId
          }
        },
        include: {
          property: true,
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { visitDate: 'asc' }
      });
    } else if (role === 'admin') {
      visits = await prisma.visitSchedule.findMany({
        include: {
          property: true,
          user: {
            select: { name: true, email: true }
          }
        },
        orderBy: { visitDate: 'asc' }
      });
    }

    res.json(visits);
  } catch (err) {
    console.error('Error fetching visits:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.requestVisit = async (req, res) => {
  const { propertyId, visitDate, visitTime } = req.body;
  const userId = req.user.id;

  if (!propertyId || !visitDate || !visitTime) {
    return res.status(400).json({ message: 'Property ID, visit date, and visit time are required' });
  }

  try {
    const property = await prisma.property.findUnique({
      where: { id: parseInt(propertyId) }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const newVisit = await prisma.visitSchedule.create({
      data: {
        userId,
        propertyId: parseInt(propertyId),
        visitDate: new Date(visitDate),
        visitTime,
        status: 'scheduled'
      }
    });

    res.status(201).json(newVisit);
  } catch (err) {
    console.error('Error scheduling visit:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateVisitStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;
  const { role, profileId } = req.user;

  if (!status || !['scheduled', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Valid status is required' });
  }

  try {
    const visit = await prisma.visitSchedule.findUnique({
      where: { id: parseInt(id) },
      include: { property: true }
    });

    if (!visit) {
      return res.status(404).json({ message: 'Visit schedule not found' });
    }

    // Permission check
    // 1. Students can only cancel their own visit requests
    if (role === 'student') {
      if (visit.userId !== userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (status !== 'cancelled') {
        return res.status(400).json({ message: 'Students can only cancel schedules' });
      }
    }
    // 2. Agents can cancel or complete schedules for their own properties
    else if (role === 'agent') {
      if (visit.property.agentId !== profileId) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    const updatedVisit = await prisma.visitSchedule.update({
      where: { id: parseInt(id) },
      data: { status }
    });

    res.json(updatedVisit);
  } catch (err) {
    console.error('Error updating visit status:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
