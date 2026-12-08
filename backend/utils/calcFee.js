// Compute payable consultation fee on the server (20% discount for video)
const calcFee = (consultationFee, visitType) => {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
};

module.exports = calcFee;
