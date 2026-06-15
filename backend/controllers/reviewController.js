// reviewController.js
const prisma = require('../config/db');

exports.getReviews = async (req, res) => {
  const { propertyId } = req.params;

  try {
    const reviews = await prisma.review.findMany({
      where: {
        booking: {
          propertyId: parseInt(propertyId)
        }
      },
      include: {
        user: {
          select: { name: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(reviews);
  } catch (err) {
    console.error('Error fetching reviews:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getLivingScore = async (req, res) => {
  const { propertyId } = req.params;

  try {
    const agg = await prisma.review.aggregate({
      where: {
        booking: {
          propertyId: parseInt(propertyId)
        }
      },
      _avg: {
        ratingFood: true,
        ratingWifi: true,
        ratingSafety: true,
        ratingStudyEnv: true,
        ratingWater: true,
        ratingCleanliness: true
      },
      _count: {
        id: true
      }
    });

    const count = agg._count.id;
    if (count === 0) {
      return res.json(null);
    }

    const averages = agg._avg;
    const sum = (averages.ratingFood || 0) + (averages.ratingWifi || 0) + (averages.ratingSafety || 0) + (averages.ratingStudyEnv || 0) + (averages.ratingWater || 0) + (averages.ratingCleanliness || 0);
    const livingScore = parseFloat((sum / 6.0).toFixed(2));

    res.json({
      propertyId: parseInt(propertyId),
      livingScore,
      avgFood: averages.ratingFood ? parseFloat(averages.ratingFood.toFixed(1)) : 0,
      avgWifi: averages.ratingWifi ? parseFloat(averages.ratingWifi.toFixed(1)) : 0,
      avgSafety: averages.ratingSafety ? parseFloat(averages.ratingSafety.toFixed(1)) : 0,
      avgStudyEnv: averages.ratingStudyEnv ? parseFloat(averages.ratingStudyEnv.toFixed(1)) : 0,
      avgWater: averages.ratingWater ? parseFloat(averages.ratingWater.toFixed(1)) : 0,
      avgCleanliness: averages.ratingCleanliness ? parseFloat(averages.ratingCleanliness.toFixed(1)) : 0,
      totalReviews: count
    });
  } catch (err) {
    console.error('Error fetching living score:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addReview = async (req, res) => {
  const bookingId = req.body.bookingId || req.body.booking_id;
  const ratingFood = req.body.ratingFood || req.body.rating_food;
  const ratingWifi = req.body.ratingWifi || req.body.rating_wifi;
  const ratingSafety = req.body.ratingSafety || req.body.rating_safety;
  const ratingStudyEnv = req.body.ratingStudyEnv || req.body.rating_study_env;
  const ratingWater = req.body.ratingWater || req.body.rating_water;
  const ratingCleanliness = req.body.ratingCleanliness || req.body.rating_cleanliness;
  const comment = req.body.comment;
  const userId = req.user.id;

  if (!bookingId || !ratingFood || !ratingWifi || !ratingSafety || !ratingStudyEnv || !ratingWater || !ratingCleanliness) {
    return res.status(400).json({ message: 'All ratings and booking ID are required' });
  }

  try {
    // Check-in verification: booking must belong to this user and be confirmed or completed
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) }
    });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ message: 'You can only review your own bookings' });
    }

    if (!['confirmed', 'completed'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking must be confirmed or completed to leave a review' });
    }

    const newReview = await prisma.review.create({
      data: {
        bookingId: parseInt(bookingId),
        userId,
        ratingFood: parseInt(ratingFood),
        ratingWifi: parseInt(ratingWifi),
        ratingSafety: parseInt(ratingSafety),
        ratingStudyEnv: parseInt(ratingStudyEnv),
        ratingWater: parseInt(ratingWater),
        ratingCleanliness: parseInt(ratingCleanliness),
        comment
      }
    });

    res.status(201).json(newReview);
  } catch (err) {
    console.error('Error adding review:', err.message);
    if (err.code === 'P2002') {
      return res.status(400).json({ message: 'You have already reviewed this booking' });
    }
    res.status(500).json({ message: 'Server Error' });
  }
};
