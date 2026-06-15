// authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { logAction } = require('../services/auditLogService');

exports.register = async (req, res) => {
  const { name, email, password, role, studentDetails, agentDetails } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const normalizedRole = role || 'student';
    if (!['student', 'agent'].includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role. Choose student or agent.' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User and Profile in a transaction to guarantee 3NF integrity
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: normalizedRole
        }
      });

      if (normalizedRole === 'student') {
        const sDetails = studentDetails || {};
        await tx.studentProfile.create({
          data: {
            userId: user.id,
            age: sDetails.age || 18,
            gender: sDetails.gender || 'unspecified',
            budgetMin: sDetails.budgetMin || 0,
            budgetMax: sDetails.budgetMax || 100000,
            cleanHabit: sDetails.cleanHabit || 5,
            sleepSchedule: sDetails.sleepSchedule || 'flexible',
            sleepLightSensitive: sDetails.sleepLightSensitive || false,
            guestFrequency: sDetails.guestFrequency || 'never',
            smoking: sDetails.smoking || false,
            drinking: sDetails.drinking || false,
            foodPreference: sDetails.foodPreference || 'any',
            bio: sDetails.bio || '',
            programOfStudy: sDetails.programOfStudy || 'General',
            university: sDetails.university || 'General'
          }
        });
      } else if (normalizedRole === 'agent') {
        const aDetails = agentDetails || {};
        await tx.agent.create({
          data: {
            userId: user.id,
            bio: aDetails.bio || '',
            rating: 5.00
          }
        });
      }

      return user;
    });

    await logAction(newUser.id, 'USER_REGISTER', `User registered with email: ${newUser.email} and role: ${newUser.role}`, req.ip);

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({ message: 'User registered successfully', user: userWithoutPassword });
  } catch (err) {
    console.error('Registration error:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        studentProfile: true,
        agentProfile: true
      }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    let profileId = null;
    if (user.role === 'student' && user.studentProfile) {
      profileId = user.studentProfile.id;
    } else if (user.role === 'agent' && user.agentProfile) {
      profileId = user.agentProfile.id;
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      profileId
    };

    const accessToken = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'supersecretjwtkey12345',
      { expiresIn: '1d' }
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET || 'supersecretrefreshjwtkey12345',
      { expiresIn: '7d' }
    );

    await logAction(user.id, 'USER_LOGIN', `User logged in with email: ${user.email}`, req.ip);

    res.json({
      token: accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileId
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'supersecretrefreshjwtkey12345');
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        studentProfile: true,
        agentProfile: true
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    let profileId = null;
    if (user.role === 'student' && user.studentProfile) {
      profileId = user.studentProfile.id;
    } else if (user.role === 'agent' && user.agentProfile) {
      profileId = user.agentProfile.id;
    }

    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      profileId
    };

    const accessToken = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'supersecretjwtkey12345',
      { expiresIn: '1d' }
    );

    res.json({ token: accessToken });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        studentProfile: true,
        agentProfile: true
      }
    });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    console.error('Get profile error:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
