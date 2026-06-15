// roommateController.js
const prisma = require('../config/db');

exports.getMatchingRoommates = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Fetch current student's profile
    const myProfile = await prisma.studentProfile.findUnique({
      where: { userId }
    });

    if (!myProfile) {
      return res.status(400).json({ message: 'Please complete your student profile first' });
    }

    // 2. Fetch all other student profiles
    const otherProfiles = await prisma.studentProfile.findMany({
      where: {
        userId: { not: userId }
      },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    // 3. Compute compatibility percentages
    const matches = otherProfiles.map(other => {
      let score = 0;

      // Clean habits (1 to 10 scale) - max weight: 15%
      const cleanDiff = Math.abs(myProfile.cleanHabit - other.cleanHabit);
      score += Math.max(0, 15 - (cleanDiff * 1.5));

      // Sleep schedule - max weight: 15%
      if (myProfile.sleepSchedule === other.sleepSchedule) {
        score += 15;
      } else if (myProfile.sleepSchedule === 'flexible' || other.sleepSchedule === 'flexible') {
        score += 8;
      }

      // Sleep light sensitivity - max weight: 10%
      if (myProfile.sleepLightSensitive === other.sleepLightSensitive) {
        score += 10;
      }

      // Guest frequency - max weight: 15%
      if (myProfile.guestFrequency === other.guestFrequency) {
        score += 15;
      } else if (
        (myProfile.guestFrequency === 'rarely' && other.guestFrequency === 'never') ||
        (myProfile.guestFrequency === 'never' && other.guestFrequency === 'rarely')
      ) {
        score += 10;
      }

      // Smoking compatibility - max weight: 15%
      if (myProfile.smoking === other.smoking) {
        score += 15; // Aligned habits
      }

      // Drinking compatibility - max weight: 10%
      if (myProfile.drinking === other.drinking) {
        score += 10; // Aligned habits
      }

      // Food preference - max weight: 10%
      if (myProfile.foodPreference === other.foodPreference || myProfile.foodPreference === 'any' || other.foodPreference === 'any') {
        score += 10;
      }

      // University bonus - max weight: 10%
      if (myProfile.university.toLowerCase() === other.university.toLowerCase()) {
        score += 10;
      }

      const compatibility = Math.min(100, Math.round(score));

      return {
        profile: {
          ...other,
          cleanHabit: other.cleanHabit,
          budgetMin: parseFloat(other.budgetMin),
          budgetMax: parseFloat(other.budgetMax)
        },
        compatibility
      };
    });

    // Sort by highest compatibility
    matches.sort((a, b) => b.compatibility - a.compatibility);

    res.json(matches);
  } catch (err) {
    console.error('Error matching roommates:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.createGroup = async (req, res) => {
  const { name } = req.body;
  const userId = req.user.id;

  if (!name) {
    return res.status(400).json({ message: 'Group name is required' });
  }

  try {
    const group = await prisma.$transaction(async (tx) => {
      // Create roommate group
      const newGroup = await tx.roommateGroup.create({
        data: {
          name,
          createdBy: userId
        }
      });

      // Automatically add creator to group members
      await tx.roommateGroupMember.create({
        data: {
          groupId: newGroup.id,
          userId
        }
      });

      return newGroup;
    });

    res.status(201).json(group);
  } catch (err) {
    console.error('Error creating group:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.addGroupMember = async (req, res) => {
  const { id } = req.params; // group ID
  const { userId } = req.body; // user ID to add
  const requesterId = req.user.id;

  if (!userId) {
    return res.status(400).json({ message: 'User ID is required' });
  }

  try {
    const group = await prisma.roommateGroup.findUnique({
      where: { id: parseInt(id) }
    });

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    // Verify creator is requesting
    if (group.createdBy !== requesterId) {
      return res.status(403).json({ message: 'Only the group creator can add members' });
    }

    // Check if user is already a member
    const existing = await prisma.roommateGroupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: parseInt(id),
          userId: parseInt(userId)
        }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'User is already a member of this group' });
    }

    const member = await prisma.roommateGroupMember.create({
      data: {
        groupId: parseInt(id),
        userId: parseInt(userId)
      }
    });

    res.status(201).json({ message: 'Member added successfully', member });
  } catch (err) {
    console.error('Error adding group member:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getGroupDetails = async (req, res) => {
  const { id } = req.params;

  try {
    const group = await prisma.roommateGroup.findUnique({
      where: { id: parseInt(id) },
      include: {
        creator: {
          select: { name: true, email: true }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                studentProfile: true
              }
            }
          }
        }
      }
    });

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    res.json(group);
  } catch (err) {
    console.error('Error fetching group details:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getMyGroups = async (req, res) => {
  const userId = req.user.id;

  try {
    const memberships = await prisma.roommateGroupMember.findMany({
      where: { userId },
      include: {
        group: {
          include: {
            creator: {
              select: { name: true }
            },
            members: {
              select: { userId: true }
            }
          }
        }
      }
    });

    const groups = memberships.map(m => m.group);
    res.json(groups);
  } catch (err) {
    console.error('Error fetching my groups:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
