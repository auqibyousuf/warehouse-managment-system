// Run every test in India time, the zone where a UTC-based date bug shows up between midnight and 5:30 am.
module.exports = async () => {
  process.env.TZ = 'Asia/Kolkata';
};
