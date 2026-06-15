// watchlistController.js
const prisma = require('../config/db');

exports.getWatchlist = async (req, res) => {
  try {
    const watchlist = await prisma.watchlist.findMany({
      where: { userId: req.user.id },
      include: {
        property: {
          include: {
            amenities: true
          }
        }
      }
    });

    const formatted = watchlist.map(w => {
      const allAmenityStrings = w.property.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));
      return {
        ...w.property,
        amenities,
        images
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching watchlist:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addToWatchlist = async (req, res) => {
  const { propertyId } = req.body;

  if (!propertyId) {
    return res.status(400).json({ message: 'Property ID is required' });
  }

  try {
    const existing = await prisma.watchlist.findUnique({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId: parseInt(propertyId)
        }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'Property already in watchlist' });
    }

    await prisma.watchlist.create({
      data: {
        userId: req.user.id,
        propertyId: parseInt(propertyId)
      }
    });

    res.status(201).json({ message: 'Added to watchlist' });
  } catch (err) {
    console.error('Error adding to watchlist:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.removeFromWatchlist = async (req, res) => {
  const { propertyId } = req.params;

  try {
    await prisma.watchlist.delete({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId: parseInt(propertyId)
        }
      }
    });

    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    console.error('Error removing from watchlist:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
