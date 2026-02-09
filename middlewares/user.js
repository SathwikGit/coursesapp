const jwt = require("jsonwebtoken");
require("dotenv").config();

function usermiddleware(req, res, next) {
  const token = req.headers.token;
  const user = jwt.verify(token, process.env.JWT_SECRET_USER);

  if (user) {
    req.userid = user.id;
    next();
  } else {
    res.status(403).json({
      message: "You ae not signed in",
    });
  }
}

module.exports = {
  usermiddleware: usermiddleware,
};
