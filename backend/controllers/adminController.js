// adminController.js
const prisma = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Total Revenue
    const paymentAgg = await prisma.payment.aggregate({
      _sum: { amount: true }
    });
    const totalRevenue = paymentAgg._sum.amount ? parseFloat(paymentAgg._sum.amount) : 0;

    // 2. Active Bookings count (pending & confirmed)
    const activeBookingsCount = await prisma.booking.count({
      where: {
        status: { in: ['pending', 'confirmed'] }
      }
    });

    // 3. Pending Complaints count
    const pendingComplaintsCount = await prisma.complaint.count({
      where: { status: 'pending' }
    });

    // 4. Average Trust Score
    const propertyAgg = await prisma.property.aggregate({
      _avg: { trustScore: true },
      _count: { id: true }
    });
    const avgTrustScore = propertyAgg._avg.trustScore ? parseFloat(propertyAgg._avg.trustScore.toFixed(2)) : 5.00;
    const totalProperties = propertyAgg._count.id;

    // 5. Average Student Living Score
    const reviewAgg = await prisma.review.aggregate({
      _avg: {
        ratingFood: true,
        ratingWifi: true,
        ratingSafety: true,
        ratingStudyEnv: true,
        ratingWater: true,
        ratingCleanliness: true
      }
    });
    let avgLivingScore = 0;
    if (reviewAgg._avg.ratingFood) {
      const sum = (reviewAgg._avg.ratingFood + reviewAgg._avg.ratingWifi + reviewAgg._avg.ratingSafety + reviewAgg._avg.ratingStudyEnv + reviewAgg._avg.ratingWater + reviewAgg._avg.ratingCleanliness);
      avgLivingScore = parseFloat((sum / 6.0).toFixed(2));
    }

    // 6. Most booked city (calculated dynamically)
    const citiesCount = await prisma.booking.groupBy({
      by: ['propertyId'],
      _count: { id: true }
    });

    let mostBookedCity = 'N/A';
    if (citiesCount.length > 0) {
      // Find property with highest bookings count
      citiesCount.sort((a, b) => b._count.id - a._count.id);
      const topProp = await prisma.property.findUnique({
        where: { id: citiesCount[0].propertyId },
        select: { city: true }
      });
      if (topProp) mostBookedCity = topProp.city;
    }

    // 7. Recent activity (last 5 audit logs)
    const recentActivity = await prisma.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true } }
      }
    });

    res.json({
      totalRevenue,
      activeBookingsCount,
      pendingComplaintsCount,
      avgTrustScore,
      avgLivingScore,
      mostBookedCity,
      totalProperties,
      recentActivity: recentActivity.map(act => ({
        id: act.id,
        action: act.action,
        details: act.details,
        createdAt: act.createdAt,
        userName: act.user ? act.user.name : 'System'
      }))
    });
  } catch (err) {
    console.error('Error generating dashboard stats:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        property: { select: { id: true, title: true, city: true } },
        user: { select: { id: true, name: true, email: true } },
        payment: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(bookings);
  } catch (err) {
    console.error('Error fetching all bookings:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: { select: { name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(logs);
  } catch (err) {
    console.error('Error fetching audit logs:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getAnalyticsStats = async (req, res) => {
  try {
    // 1. Complaint Category Distribution
    const complaintGroups = await prisma.complaint.groupBy({
      by: ['category'],
      _count: { id: true }
    });

    // 2. Roommate Group Size Distribution (members per group)
    const groups = await prisma.roommateGroup.findMany({
      include: {
        members: true
      }
    });
    const groupSizes = groups.map(g => ({
      groupId: g.id,
      name: g.name,
      size: g.members.length
    }));

    // 3. Property Occupancy Rate (Booked vs Available/Maintenance)
    const totalProperties = await prisma.property.count();
    const bookedProperties = await prisma.property.count({
      where: { status: 'booked' }
    });
    const occupancyRate = totalProperties > 0 ? parseFloat(((bookedProperties / totalProperties) * 100).toFixed(2)) : 0;

    // 4. Monthly Revenue Trends
    const payments = await prisma.payment.findMany({
      select: { amount: true, paidAt: true }
    });

    const revenueTrends = {};
    payments.forEach(p => {
      const month = p.paidAt.toLocaleString('default', { month: 'short', year: 'numeric' });
      revenueTrends[month] = (revenueTrends[month] || 0) + parseFloat(p.amount);
    });

    const formattedRevenue = Object.keys(revenueTrends).map(key => ({
      month: key,
      revenue: parseFloat(revenueTrends[key].toFixed(2))
    }));

    res.json({
      complaintDistribution: complaintGroups.map(cg => ({
        category: cg.category,
        count: cg._count.id
      })),
      groupSizes,
      occupancy: {
        total: totalProperties,
        booked: bookedProperties,
        occupancyRate
      },
      monthlyRevenue: formattedRevenue
    });
  } catch (err) {
    console.error('Error generating analytics stats:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
