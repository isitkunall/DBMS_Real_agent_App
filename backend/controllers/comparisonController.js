// comparisonController.js
const prisma = require('../config/db');

exports.createComparison = async (req, res) => {
  const { name, propertyIds = [] } = req.body;
  const userId = req.user.id;

  if (!name) {
    return res.status(400).json({ message: 'Comparison name is required' });
  }

  try {
    const comparison = await prisma.$transaction(async (tx) => {
      // 1. Create comparison record
      const comp = await tx.savedComparison.create({
        data: {
          userId,
          name
        }
      });

      // 2. Link properties if provided
      if (propertyIds.length > 0) {
        const itemData = propertyIds.map(pid => ({
          comparisonId: comp.id,
          propertyId: parseInt(pid)
        }));

        await tx.savedComparisonItem.createMany({
          data: itemData
        });
      }

      return comp;
    });

    res.status(201).json(comparison);
  } catch (err) {
    console.error('Error creating comparison:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getComparisons = async (req, res) => {
  const userId = req.user.id;

  try {
    const comparisons = await prisma.savedComparison.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            property: {
              include: {
                amenities: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format output
    const formatted = comparisons.map(c => {
      const properties = c.items.map(item => {
        const allAmenityStrings = item.property.amenities.map(a => a.amenity);
        const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
        const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));

        return {
          ...item.property,
          amenities,
          images
        };
      });

      return {
        id: c.id,
        name: c.name,
        createdAt: c.createdAt,
        properties
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching comparisons:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteComparison = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const comp = await prisma.savedComparison.findUnique({
      where: { id: parseInt(id) }
    });

    if (!comp) {
      return res.status(404).json({ message: 'Comparison not found' });
    }

    if (comp.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await prisma.savedComparison.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Comparison deleted' });
  } catch (err) {
    console.error('Error deleting comparison:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
