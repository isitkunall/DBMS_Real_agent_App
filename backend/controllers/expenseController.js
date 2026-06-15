// expenseController.js
const prisma = require('../config/db');

exports.addExpense = async (req, res) => {
  const { groupId, title, totalAmount } = req.body;
  const payerId = req.user.id;

  if (!groupId || !title || !totalAmount) {
    return res.status(400).json({ message: 'Group ID, title, and total amount are required' });
  }

  const amount = parseFloat(totalAmount);
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Valid total amount is required' });
  }

  try {
    // Verify group and membership
    const membership = await prisma.roommateGroupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: parseInt(groupId),
          userId: payerId
        }
      },
      include: {
        group: {
          include: {
            members: true
          }
        }
      }
    });

    if (!membership) {
      return res.status(403).json({ message: 'You are not a member of this roommate group' });
    }

    const members = membership.group.members;
    const memberCount = members.length;
    const shareAmount = parseFloat((amount / memberCount).toFixed(2));

    const expense = await prisma.$transaction(async (tx) => {
      // 1. Create SharedExpense
      const se = await tx.sharedExpense.create({
        data: {
          groupId: parseInt(groupId),
          title,
          totalAmount: amount,
          paidById: payerId
        }
      });

      // 2. Create splits for all members
      const splitPromises = members.map(m => {
        const isPayer = m.userId === payerId;
        return tx.expenseSplit.create({
          data: {
            expenseId: se.id,
            userId: m.userId,
            shareAmount,
            isPaid: isPayer,
            paidAt: isPayer ? new Date() : null
          }
        });
      });
      await Promise.all(splitPromises);

      // 3. Send notifications to other members
      const payerUser = await tx.user.findUnique({ where: { id: payerId } });
      const notificationPromises = members
        .filter(m => m.userId !== payerId)
        .map(m => tx.notification.create({
          data: {
            userId: m.userId,
            title: 'New Shared Expense',
            message: `${payerUser.name} logged an expense "${title}" of $${amount}. Your share: $${shareAmount}.`,
            isRead: false,
            link: `/expenses/group/${groupId}`
          }
        }));
      await Promise.all(notificationPromises);

      // 4. Log timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId: payerId,
          title: 'Shared Expense Added',
          description: `Logged expense "${title}" for $${amount} split with roommate group.`,
          eventType: 'expense'
        }
      });

      return se;
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error('Error adding expense:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.markSplitPaid = async (req, res) => {
  const { id } = req.params; // split ID
  const userId = req.user.id;

  try {
    const split = await prisma.expenseSplit.findUnique({
      where: { id: parseInt(id) },
      include: {
        expense: {
          include: { paidBy: true }
        }
      }
    });

    if (!split) {
      return res.status(404).json({ message: 'Expense split not found' });
    }

    if (split.userId !== userId) {
      return res.status(403).json({ message: 'You can only pay your own splits' });
    }

    if (split.isPaid) {
      return res.status(400).json({ message: 'Split is already paid' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const s = await tx.expenseSplit.update({
        where: { id: parseInt(id) },
        data: {
          isPaid: true,
          paidAt: new Date()
        }
      });

      // Send notification to the expense payer
      const debtor = await tx.user.findUnique({ where: { id: userId } });
      await tx.notification.create({
        data: {
          userId: split.expense.paidById,
          title: 'Expense Split Settled',
          message: `${debtor.name} paid $${parseFloat(split.shareAmount)} for "${split.expense.title}".`,
          isRead: false,
          link: `/expenses`
        }
      });

      // Log timeline event
      await tx.housingTimelineEvent.create({
        data: {
          userId,
          title: 'Expense Paid',
          description: `Paid $${parseFloat(split.shareAmount)} share for "${split.expense.title}".`,
          eventType: 'expense'
        }
      });

      return s;
    });

    res.json(updated);
  } catch (err) {
    console.error('Error settling split:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getGroupExpenses = async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.id;

  try {
    // Verify membership
    const membership = await prisma.roommateGroupMember.findUnique({
      where: {
        groupId_userId: {
          groupId: parseInt(groupId),
          userId
        }
      }
    });

    if (!membership) {
      return res.status(403).json({ message: 'Not authorized to view this group\'s expenses' });
    }

    const expenses = await prisma.sharedExpense.findMany({
      where: { groupId: parseInt(groupId) },
      include: {
        paidBy: { select: { name: true } },
        splits: {
          include: {
            user: { select: { name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(expenses);
  } catch (err) {
    console.error('Error fetching group expenses:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

exports.getExpenseSummary = async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Fetch splits the user owes to others
    const userOwes = await prisma.expenseSplit.findMany({
      where: {
        userId,
        isPaid: false,
        expense: {
          paidById: { not: userId }
        }
      },
      include: {
        expense: {
          include: {
            paidBy: { select: { id: true, name: true } }
          }
        }
      }
    });

    // 2. Fetch splits others owe to the user
    const userIsOwed = await prisma.expenseSplit.findMany({
      where: {
        userId: { not: userId },
        isPaid: false,
        expense: {
          paidById: userId
        }
      },
      include: {
        expense: {
          select: { title: true }
        },
        user: { select: { id: true, name: true } }
      }
    });

    // Calculate sum of what user owes
    const totalOwed = userOwes.reduce((acc, split) => acc + parseFloat(split.shareAmount), 0);
    // Calculate sum of what user is owed
    const totalOwedToUser = userIsOwed.reduce((acc, split) => acc + parseFloat(split.shareAmount), 0);

    const netBalance = parseFloat((totalOwedToUser - totalOwed).toFixed(2));

    res.json({
      netBalance,
      totalOwed: parseFloat(totalOwed.toFixed(2)),
      totalOwedToUser: parseFloat(totalOwedToUser.toFixed(2)),
      owesList: userOwes.map(split => ({
        splitId: split.id,
        expenseId: split.expenseId,
        title: split.expense.title,
        amount: parseFloat(split.shareAmount),
        owedTo: split.expense.paidBy.name,
        owedToId: split.expense.paidBy.id,
        createdAt: split.paidAt
      })),
      owedToList: userIsOwed.map(split => ({
        splitId: split.id,
        expenseId: split.expenseId,
        title: split.expense.title,
        amount: parseFloat(split.shareAmount),
        owedBy: split.user.name,
        owedById: split.user.id,
        createdAt: split.paidAt
      }))
    });
  } catch (err) {
    console.error('Error fetching expense summary:', err.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
