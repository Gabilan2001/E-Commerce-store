const delivery = (req, res, next) => {
  if (req.user && req.user.role === 'delivery') {
    next();
  } else {
    res.status(403);
    next(new Error('Not authorized as delivery person'));
  }
};

export default delivery;
