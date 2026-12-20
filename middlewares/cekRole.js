function cekRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        message: 'Akses ditolak. Hanya admin yang diizinkan.'
      });
    }

    next();
  };
}

module.exports = cekRole;
