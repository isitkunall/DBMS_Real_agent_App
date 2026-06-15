// marketplaceController.js
const prisma = require('../config/db');

exports.createItem = async (req, res) => {
  const { title, description, price, category, imageUrl } = req.body;
  const sellerId = req.user.id;

  if (!title || !description || price === undefined || !category) {
    return res.status(400).json({ message: 'Title, description, price, and category are required' });
  }

  const validCategories = ['books', 'furniture', 'electronics', 'clothing', 'other'];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ message: 'Invalid category' });
  }

  try {
    const item = await prisma.marketplaceItem.create({
      data: {
        sellerId,
        title,
        description,
        price: parseFloat(price),
        category,
        status: 'available',
        imageUrl: imageUrl || null
      }
    });

    res.status(201).json(item);
  } catch (err) {
    console.error('Error listing marketplace item:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.updateItemStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const sellerId = req.user.id;

  if (!status || !['available', 'sold'].includes(status)) {
    return res.status(400).json({ message: 'Valid status (available or sold) is required' });
  }

  try {
    const item = await prisma.marketplaceItem.findUnique({
      where: { id: parseInt(id) }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.sellerId !== sellerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this item' });
    }

    const updated = await prisma.marketplaceItem.update({
      where: { id: parseInt(id) },
      data: { status }
    });

    res.json(updated);
  } catch (err) {
    console.error('Error updating item status:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getItems = async (req, res) => {
  const { category, search, status = 'available' } = req.query;

  try {
    const where = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const items = await prisma.marketplaceItem.findMany({
      where,
      include: {
        seller: {
          select: { name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format Decimal price as Float
    const formatted = items.map(item => ({
      ...item,
      price: parseFloat(item.price)
    }));

    res.json(formatted);
  } catch (err) {
    console.error('Error fetching marketplace items:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.deleteItem = async (req, res) => {
  const { id } = req.params;
  const sellerId = req.user.id;

  try {
    const item = await prisma.marketplaceItem.findUnique({
      where: { id: parseInt(id) }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.sellerId !== sellerId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await prisma.marketplaceItem.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    console.error('Error deleting item:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
