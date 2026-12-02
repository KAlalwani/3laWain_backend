function calculateAverage(ratings) {
  if (ratings.length === 0) return 0;

  const total = ratings.reduce((sum, rating) => sum + rating.stars, 0);
  return Math.round((total / ratings.length) * 10) / 10;
}

module.exports = calculateAverage;
