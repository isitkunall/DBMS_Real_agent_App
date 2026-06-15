// propertyController.js
const prisma = require('../config/db');

exports.getProperties = async (req, res) => {
  const { city, type, status, minPrice, maxPrice, page = 1, limit = 10 } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (type) where.type = type;
  if (status) where.status = status;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = parseFloat(minPrice);
    if (maxPrice) where.price.lte = parseFloat(maxPrice);
  }

  try {
    const total = await prisma.property.count({ where });
    const properties = await prisma.property.findMany({
      where,
      skip,
      take,
      include: {
        amenities: true,
        agent: {
          include: {
            user: {
              select: { name: true, email: true }
            }
          }
        },
        bookings: {
          select: {
            review: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedProperties = properties.map(prop => {
      const allAmenityStrings = prop.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));

      const reviews = prop.bookings.map(b => b.review).filter(Boolean);
      let livingScore = 0;
      if (reviews.length > 0) {
        const sum = reviews.reduce((acc, r) => {
          const avg = (r.ratingFood + r.ratingWifi + r.ratingSafety + r.ratingStudyEnv + r.ratingWater + r.ratingCleanliness) / 6.0;
          return acc + avg;
        }, 0);
        livingScore = parseFloat((sum / reviews.length).toFixed(2));
      }

      return {
        ...prop,
        amenities,
        images,
        livingScore,
        totalReviews: reviews.length
      };
    });

    res.json({
      properties: formattedProperties,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error('Error fetching properties:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getPropertyById = async (req, res) => {
  const { id } = req.params;

  try {
    const property = await prisma.property.findUnique({
      where: { id: parseInt(id) },
      include: {
        amenities: true,
        agent: {
          include: {
            user: {
              select: { name: true, email: true }
            }
          }
        },
        bookings: {
          select: {
            review: true
          }
        }
      }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const allAmenityStrings = property.amenities.map(a => a.amenity);
    const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
    const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));

    const reviews = property.bookings.map(b => b.review).filter(Boolean);
    let livingScore = 0;
    let scoreBreakdown = { food: 0, wifi: 0, safety: 0, studyEnv: 0, water: 0, cleanliness: 0 };

    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => {
        scoreBreakdown.food += r.ratingFood;
        scoreBreakdown.wifi += r.ratingWifi;
        scoreBreakdown.safety += r.ratingSafety;
        scoreBreakdown.studyEnv += r.ratingStudyEnv;
        scoreBreakdown.water += r.ratingWater;
        scoreBreakdown.cleanliness += r.ratingCleanliness;

        const avg = (r.ratingFood + r.ratingWifi + r.ratingSafety + r.ratingStudyEnv + r.ratingWater + r.ratingCleanliness) / 6.0;
        return acc + avg;
      }, 0);
      livingScore = parseFloat((sum / reviews.length).toFixed(2));

      for (const key in scoreBreakdown) {
        scoreBreakdown[key] = parseFloat((scoreBreakdown[key] / reviews.length).toFixed(1));
      }
    }

    res.json({
      ...property,
      amenities,
      images,
      livingScore,
      scoreBreakdown,
      totalReviews: reviews.length
    });
  } catch (err) {
    console.error('Error fetching property details:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.createProperty = async (req, res) => {
  const { title, description, address, city, price, type, status, amenities = [], images = [], latitude, longitude } = req.body;
  const agentId = req.user.profileId;

  if (!agentId || req.user.role !== 'agent') {
    return res.status(403).json({ message: 'Only registered agents can add properties/rooms' });
  }

  try {
    const newProperty = await prisma.$transaction(async (tx) => {
      const prop = await tx.property.create({
        data: {
          agentId,
          title,
          description,
          address: address || '',
          city,
          price: parseFloat(price),
          type,
          status: status || 'available',
          verificationStatus: 'pending',
          trustScore: 5.00,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null
        }
      });

      const amenityData = [
        ...amenities.map(a => ({ propertyId: prop.id, amenity: a })),
        ...images.map(img => ({ propertyId: prop.id, amenity: `img:${img}` }))
      ];

      if (amenityData.length > 0) {
        await tx.propertyAmenity.createMany({
          data: amenityData
        });
      }

      return prop;
    });

    res.status(201).json(newProperty);
  } catch (err) {
    console.error('Error creating property:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateProperty = async (req, res) => {
  const { id } = req.params;
  const { title, description, address, city, price, type, status, amenities, images, latitude, longitude } = req.body;
  const agentId = req.user.profileId;

  try {
    const property = await prisma.property.findUnique({
      where: { id: parseInt(id) }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.agentId !== agentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this property' });
    }

    const updatedProp = await prisma.$transaction(async (tx) => {
      const prop = await tx.property.update({
        where: { id: parseInt(id) },
        data: {
          title: title || undefined,
          description: description || undefined,
          address: address || undefined,
          city: city || undefined,
          price: price ? parseFloat(price) : undefined,
          type: type || undefined,
          status: status || undefined,
          latitude: latitude ? parseFloat(latitude) : undefined,
          longitude: longitude ? parseFloat(longitude) : undefined
        }
      });

      if (amenities !== undefined || images !== undefined) {
        await tx.propertyAmenity.deleteMany({
          where: { propertyId: prop.id }
        });

        const updatedAmenities = amenities || [];
        const updatedImages = images || [];

        const amenityData = [
          ...updatedAmenities.map(a => ({ propertyId: prop.id, amenity: a })),
          ...updatedImages.map(img => ({ propertyId: prop.id, amenity: `img:${img}` }))
        ];

        if (amenityData.length > 0) {
          await tx.propertyAmenity.createMany({
            data: amenityData
          });
        }
      }

      return prop;
    });

    res.json(updatedProp);
  } catch (err) {
    console.error('Error updating property:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteProperty = async (req, res) => {
  const { id } = req.params;
  const agentId = req.user.profileId;

  try {
    const property = await prisma.property.findUnique({
      where: { id: parseInt(id) }
    });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.agentId !== agentId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    await prisma.property.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Property and associated records deleted' });
  } catch (err) {
    console.error('Error deleting property:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyProperties = async (req, res) => {
  const agentId = req.user.profileId;

  if (!agentId || req.user.role !== 'agent') {
    return res.status(403).json({ message: 'Only agents can access their listed properties' });
  }

  try {
    const properties = await prisma.property.findMany({
      where: { agentId },
      include: { amenities: true },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = properties.map(prop => {
      const allAmenityStrings = prop.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));
      return { ...prop, amenities, images };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching agent properties:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

const { calculateTrustScore } = require('../services/trustScoreService');

exports.compareProperties = async (req, res) => {
  const { ids } = req.query;

  if (!ids) {
    return res.status(400).json({ message: 'Property IDs (ids parameter) are required' });
  }

  try {
    const idArray = ids.split(',').map(id => parseInt(id)).filter(Boolean);
    if (idArray.length === 0) {
      return res.status(400).json({ message: 'Invalid property IDs list' });
    }

    const properties = await prisma.property.findMany({
      where: { id: { in: idArray } },
      include: {
        amenities: true,
        bookings: {
          select: { review: true }
        }
      }
    });

    const formatted = properties.map(prop => {
      const allAmenityStrings = prop.amenities.map(a => a.amenity);
      const images = allAmenityStrings.filter(str => str.startsWith('img:')).map(str => str.replace(/^img:/, ''));
      const amenities = allAmenityStrings.filter(str => !str.startsWith('img:'));

      const reviews = prop.bookings.map(b => b.review).filter(Boolean);
      let livingScore = 0;
      if (reviews.length > 0) {
        const sum = reviews.reduce((acc, r) => {
          const avg = (r.ratingFood + r.ratingWifi + r.ratingSafety + r.ratingStudyEnv + r.ratingWater + r.ratingCleanliness) / 6.0;
          return acc + avg;
        }, 0);
        livingScore = parseFloat((sum / reviews.length).toFixed(2));
      }

      return {
        ...prop,
        amenities,
        images,
        livingScore,
        totalReviews: reviews.length
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error('Error comparing properties:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getPropertyTrustScore = async (req, res) => {
  const { id } = req.params;
  try {
    const updatedScore = await calculateTrustScore(parseInt(id));
    res.json({ propertyId: parseInt(id), trustScore: updatedScore });
  } catch (err) {
    console.error('Error fetching property trust score:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};



