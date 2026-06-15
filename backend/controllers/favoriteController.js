// favoriteController.js
const prisma = require('../config/db');

exports.getFavorites = async (req, res) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        property: {
          include: {
            amenities: true
          }
        }
      }
    });

    const formatted = favorites.map(f => {
      const allAmenityStrings = f.property.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));
      return {
        ...f.property,
        amenities,
        images
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching favorites:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addFavorite = async (req, res) => {
  const propertyId = req.body.propertyId || req.body.property_id;

  if (!propertyId) {
    return res.status(400).json({ message: 'Property ID is required' });
  }

  try {
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId: parseInt(propertyId)
        }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'Already in favorites' });
    }

    await prisma.favorite.create({
      data: {
        userId: req.user.id,
        propertyId: parseInt(propertyId)
      }
    });

    res.status(201).json({ message: 'Added to favorites' });
  } catch (err) {
    console.error('Error adding favorite:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.removeFavorite = async (req, res) => {
  const { propertyId } = req.params;

  try {
    await prisma.favorite.delete({
      where: {
        userId_propertyId: {
          userId: req.user.id,
          propertyId: parseInt(propertyId)
        }
      }
    });

    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('Error removing favorite:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
