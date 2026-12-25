const summarizeBudget = (amountPaise, spentPaise) => {
  const utilizationPercentage = Math.round((spentPaise / amountPaise) * 10000) / 100;
  const status = spentPaise > amountPaise
    ? 'exceeded'
    : utilizationPercentage >= 80
      ? 'warning'
      : 'on_track';

  return {
    amountPaise,
    spentPaise,
    remainingPaise: amountPaise - spentPaise,
    utilizationPercentage,
    status
  };
};

module.exports = summarizeBudget;
