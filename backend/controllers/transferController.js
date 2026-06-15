const prisma = require('../config/db');
const { logAction } = require('../services/auditLogService');

exports.listTransfer = async (req, res) => {
  const bookingId = req.body.bookingId || req.body.booking_id;
  const reason = req.body.reason;
  const userId = req.user.id;

  if (!bookingId) {
    return res.status(400).json({ message: 'Booking ID is required' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ message: 'You can only transfer your own bookings' });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Only confirmed bookings can be transferred' });
    }

    const existingTransfer = await prisma.roomTransfer.findFirst({
      where: {
        bookingId: parseInt(bookingId),
        status: 'open'
      }
    });

    if (existingTransfer) {
      return res.status(400).json({ message: 'Booking is already listed for transfer' });
    }

    const newTransfer = await prisma.roomTransfer.create({
      data: {
        bookingId: parseInt(bookingId),
        reason: reason || '',
        status: 'open'
      }
    });

    res.status(201).json(newTransfer);
  } catch (err) {
    console.error('Error listing transfer:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMarketplace = async (req, res) => {
  try {
    const transfers = await prisma.roomTransfer.findMany({
      where: { status: 'open' },
      include: {
        booking: {
          include: {
            property: {
              include: { amenities: true }
            },
            user: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = transfers.map(t => {
      const allAmenityStrings = t.booking.property.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));

      return {
        id: t.id,
        bookingId: t.bookingId,
        reason: t.reason,
        status: t.status,
        createdAt: t.createdAt,
        startDate: t.booking.startDate,
        endDate: t.booking.endDate,
        propertyTitle: t.booking.property.title,
        city: t.booking.property.city,
        price: parseFloat(t.booking.property.price),
        currentTenant: t.booking.user.name,
        amenities,
        images
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching marketplace:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.requestTransfer = async (req, res) => {
  const transferId = req.body.transferId || req.body.transfer_id;
  const requesterId = req.user.id;

  if (!transferId) {
    return res.status(400).json({ message: 'Transfer ID is required' });
  }

  try {
    const transfer = await prisma.roomTransfer.findUnique({
      where: { id: parseInt(transferId) },
      include: { booking: true }
    });

    if (!transfer || transfer.status !== 'open') {
      return res.status(404).json({ message: 'Transfer listing not found or not open' });
    }

    if (transfer.booking.userId === requesterId) {
      return res.status(400).json({ message: 'You cannot request your own transfer' });
    }

    const existingRequest = await prisma.transferRequest.findFirst({
      where: {
        transferId: parseInt(transferId),
        requesterId
      }
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You have already requested this transfer' });
    }

    const newRequest = await prisma.transferRequest.create({
      data: {
        transferId: parseInt(transferId),
        requesterId,
        status: 'pending'
      }
    });

    res.status(201).json(newRequest);
  } catch (err) {
    console.error('Error requesting transfer:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getPendingRequests = async (req, res) => {
  const { role, profileId } = req.user;

  try {
    let requests = [];

    if (role === 'admin') {
      requests = await prisma.transferRequest.findMany({
        where: { status: 'pending' },
        include: {
          requester: { select: { name: true, email: true } },
          transfer: {
            include: {
              booking: {
                include: {
                  property: true,
                  user: { select: { name: true } }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'asc' }
      });
    } else if (role === 'agent') {
      requests = await prisma.transferRequest.findMany({
        where: {
          status: 'pending',
          transfer: {
            booking: {
              property: { agentId: profileId }
            }
          }
        },
        include: {
          requester: { select: { name: true, email: true } },
          transfer: {
            include: {
              booking: {
                include: {
                  property: true,
                  user: { select: { name: true } }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'asc' }
      });
    } else {
      return res.status(403).json({ message: 'Only agents or admins can fetch pending transfer requests' });
    }

    const formatted = requests.map(r => ({
      id: r.id,
      transferId: r.transferId,
      requesterId: r.requesterId,
      status: r.status,
      createdAt: r.createdAt,
      transferReason: r.transfer.reason,
      requesterName: r.requester.name,
      requesterEmail: r.requester.email,
      propertyTitle: r.transfer.booking.property.title,
      propertyId: r.transfer.booking.propertyId,
      originalTenant: r.transfer.booking.user.name
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching pending requests:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.approveTransfer = async (req, res) => {
  const requestId = req.body.requestId || req.body.request_id;
  const approvedBy = req.user.id;
  const { role, profileId } = req.user;

  if (!requestId) {
    return res.status(400).json({ message: 'Request ID is required' });
  }

  try {
    const request = await prisma.transferRequest.findUnique({
      where: { id: parseInt(requestId) },
      include: {
        transfer: {
          include: {
            booking: {
              include: { property: true }
            }
          }
        }
      }
    });

    if (!request || request.status !== 'pending') {
      return res.status(404).json({ message: 'Transfer request not found or not pending' });
    }

    // Verify authorization: must be either Admin or the owning Agent of the property
    if (role !== 'admin' && (role !== 'agent' || request.transfer.booking.property.agentId !== profileId)) {
      return res.status(403).json({ message: 'Not authorized to approve this transfer' });
    }

    const transfer = request.transfer;
    const booking = transfer.booking;

    await prisma.$transaction(async (tx) => {
      // 1. Create approval entry
      await tx.transferApproval.create({
        data: {
          requestId: request.id,
          approvedBy,
          status: 'approved'
        }
      });

      // 2. Accept this request
      await tx.transferRequest.update({
        where: { id: request.id },
        data: { status: 'accepted' }
      });

      // 3. Reject other requests for the same transfer
      await tx.transferRequest.updateMany({
        where: {
          transferId: transfer.id,
          id: { not: request.id }
        },
        data: { status: 'rejected' }
      });

      // 4. Update room transfer status
      await tx.roomTransfer.update({
        where: { id: transfer.id },
        data: { status: 'completed' }
      });

      // 5. Update user assignment on the booking (Swap Tenant)
      await tx.booking.update({
        where: { id: booking.id },
        data: { userId: request.requesterId }
      });

      // 6. Record timeline events for both users
      await tx.housingTimelineEvent.create({
        data: {
          userId: booking.userId, // Old tenant
          bookingId: booking.id,
          title: 'Booking Transferred Out',
          description: `Your booking for ${booking.property.title} was transferred to another student.`,
          eventType: 'checkout'
        }
      });

      await tx.housingTimelineEvent.create({
        data: {
          userId: request.requesterId, // New tenant
          bookingId: booking.id,
          title: 'Booking Transferred In',
          description: `You successfully took over the booking for ${booking.property.title}.`,
          eventType: 'booking'
        }
      });

      // 7. Send notifications to both users
      await tx.notification.create({
        data: {
          userId: booking.userId,
          title: 'Transfer Completed',
          message: `Your room transfer request for ${booking.property.title} has been completed.`,
          isRead: false,
          link: '/my-bookings'
        }
      });

      await tx.notification.create({
        data: {
          userId: request.requesterId,
          title: 'Transfer Approved',
          message: `Your takeover request for property ${booking.property.title} was approved.`,
          isRead: false,
          link: '/my-bookings'
        }
      });

      // Log audit action
      await logAction(approvedBy, 'TRANSFER_APPROVED', `Approved room transfer for booking ID ${booking.id}. Old tenant ID: ${booking.userId}, New tenant ID: ${request.requesterId}`, req.ip);
    });

    res.json({ message: 'Transfer approved successfully' });
  } catch (err) {
    console.error('Error approving transfer:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
