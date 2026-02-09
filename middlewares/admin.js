const jwt = require("jsonwebtoken");
require("dotenv").config();

function adminmiddleware(req, res, next) {
  const token = req.headers.token;
  const admin = jwt.verify(token, process.env.JWT_SECRET_ADMIN);

  if (admin) {
    req.userid = admin.id;
    next();
  } else {
    res.status(403).json({
      message: "You ae not signed in",
    });
  }
}

module.exports = {
  adminmiddleware: adminmiddleware,
};
