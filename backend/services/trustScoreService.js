// trustScoreService.js
const prisma = require('../config/db');

/**
 * Calculates a property's Trust Score dynamically and updates the database record.
 * The score ranges from 1.00 to 5.00.
 * @param {number} propertyId 
 * @returns {Promise<number>} Updated trust score
 */
async function calculateTrustScore(propertyId) {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        agent: true,
        complaints: true,
        bookings: {
          include: { review: true }
        }
      }
    });

    if (!property) return 5.00;

    let score = 3.5; // Start with a default base score

    // 1. Agent Verification and Rating Factor
    if (property.agent) {
      // Scale agent rating (0-5) into a minor bonus/penalty
      const agentRatingBonus = (parseFloat(property.agent.rating || 0) - 3.0) * 0.2; // -0.6 to +0.4
      score += agentRatingBonus;
    }

    // 2. Property Verification Status
    if (property.verificationStatus === 'verified') {
      score += 1.0;
    } else if (property.verificationStatus === 'rejected') {
      score -= 1.0;
    } else {
      score += 0.2; // Minor bump for pending verification compared to rejected
    }

    // 3. Complaint Penalty
    const complaints = property.complaints || [];
    const unresolvedComplaints = complaints.filter(c => c.status !== 'resolved').length;
    if (unresolvedComplaints > 0) {
      // Deduct 0.25 points for every active complaint, capped at -1.50
      const complaintDeduction = Math.min(unresolvedComplaints * 0.25, 1.50);
      score -= complaintDeduction;
    }

    // 4. Booking Cancellation Rate Penalty
    const bookings = property.bookings || [];
    const totalEndedBookings = bookings.filter(b => ['completed', 'cancelled'].includes(b.status));
    if (totalEndedBookings.length > 0) {
      const cancelledCount = totalEndedBookings.filter(b => b.status === 'cancelled').length;
      const cancellationRate = cancelledCount / totalEndedBookings.length;
      if (cancellationRate > 0.3) {
        // High cancellation rate reduces trust
        score -= (cancellationRate * 0.5);
      }
    }

    // 5. Review score average adjustment
    const reviews = bookings.map(b => b.review).filter(Boolean);
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, r) => {
        const avg = (r.ratingFood + r.ratingWifi + r.ratingSafety + r.ratingStudyEnv + r.ratingWater + r.ratingCleanliness) / 6.0;
        return acc + avg;
      }, 0);
      const avgLivingScore = sum / reviews.length; // Range: 1 to 10
      // Scale factor: above 7 adds bonus, below 5 deducts
      const reviewImpact = (avgLivingScore - 6.0) * 0.15; // Range: -0.75 to +0.6
      score += reviewImpact;
    }

    // Bound the final score strictly between 1.00 and 5.00
    const finalScore = Math.max(1.00, Math.min(5.00, score));
    const roundedScore = parseFloat(finalScore.toFixed(2));

    // Persist the updated trust score to the database
    await prisma.property.update({
      where: { id: propertyId },
      data: { trustScore: roundedScore }
    });

    return roundedScore;
  } catch (err) {
    console.error(`Error calculating trust score for property ${propertyId}:`, err.message);
    return 5.00;
  }
}

module.exports = {
  calculateTrustScore
};
