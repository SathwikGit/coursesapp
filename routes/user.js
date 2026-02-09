const { Router } = require("express");
const userRouter = Router();

const { z } = require("zod");
const bcrypt = require("bcrypt");
const { userModel, courseModel } = require("../db");
const { purchaseModel } = require("../db.js");
const jwt = require("jsonwebtoken");
const { usermiddleware } = require("../middlewares/user");

require("dotenv").config();

userRouter.post("/signup", async (req, res) => {
  const reqbody = z.object({
    email: z.email(),
    password: z.string(),
    firstName: z.string(),
    lastName: z.string(),
  });

  const parsedwithsuccess = reqbody.safeParse(req.body);

  if (parsedwithsuccess.success) {
    //safe parse is done
    //now hash the password

    const { email, password, firstName, lastName } = req.body;
    //now has the password

    const hashpassword = await bcrypt.hash(password, 5);
    //it takes time to hash
    try {
      await userModel.create({
        email: email,
        password: hashpassword,
        firstName,
        lastName, //if both words exactly match we can write like this no problem
      });
    } catch (e) {
      res.json(e);
      return;
    }

    res.json({
      message: "user successfully created",
    });
  } else {
    res.json({
      message: "INcorrect format of the input",
      error: parsedwithsuccess.error,
    });
  }
});

userRouter.post("/signin", async (req, res) => {
  const reqbody = z.object({
    email: z.email(),
    password: z.string(),
  });

  const userdataparsedwithsuccess = reqbody.safeParse(req.body);

  if (userdataparsedwithsuccess.success) {
    const { email, password } = req.body;

    try {
      const user = await userModel.findOne({
        email: email,
      });

      if (user) {
        //now check the password
        const passwordsuccess = await bcrypt.compare(password, user.password);

        if (passwordsuccess) {
          const token = jwt.sign(
            {
              id: user._id,
            },
            process.env.JWT_SECRET_USER,
          );

          res.json({
            token: token,
          });
        } else {
          res.json({
            message: "provided with wrong password",
          });
          return;
        }
      } else {
        res.json({
          message: "No user as such exists",
          error: userdataparsedwithsuccess.error,
        });
      }
    } catch (e) {
      res.json(e);
    }
  } else {
    res.json({
      message: "incorrect format of credentials",
      error: userdataparsedwithsuccess.error,
    });
  }
});

userRouter.get("/purchases", usermiddleware, async (req, res) => {
  const userid = req.userid;

  const purchases = await purchaseModel.find({
    userId: userid,
  });

  //here only userid and courseid is stored
  //no details about courseid is stored
  //for that we need to learn relationship in MONGO
  //or else we can retrieve
  const coursesData = await courseModel.find({
    _id: { $in: purchases.map((x) => x.courseId) },
  });

  res.json({
    purchases,
    coursesData,
  });
});

module.exports = {
  userRouter,
};
