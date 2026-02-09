const { Router } = require("express");
const { adminModel } = require("../db.js");
const { courseModel } = require("../db.js");
const adminRouter = Router();

const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const { adminmiddleware } = require("../middlewares/admin.js");

adminRouter.post("/signup", async (req, res) => {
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
      await adminModel.create({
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
      message: "admin successfully created",
    });
  } else {
    res.json({
      message: "INcorrect format of the input",
      error: parsedwithsuccess.error,
    });
  }
});

adminRouter.post("/signin", async (req, res) => {
  const reqbody = z.object({
    email: z.email(),
    password: z.string(),
  });

  const admindataparsedwithsuccess = reqbody.safeParse(req.body);

  if (admindataparsedwithsuccess.success) {
    const { email, password } = req.body;

    try {
      const admin = await adminModel.findOne({
        email: email,
      });

      if (admin) {
        //now check the password
        const passwordsuccess = await bcrypt.compare(password, admin.password);

        if (passwordsuccess) {
          const token = jwt.sign(
            {
              id: admin._id,
            },
            process.env.JWT_SECRET_ADMIN,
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
          message: "No admin as such exists",
          error: admindataparsedwithsuccess.error,
        });
      }
    } catch (e) {
      res.json(e);
    }
  } else {
    res.json({
      message: "incorrect format of credentials",
      error: admindataparsedwithsuccess.error,
    });
  }
});

adminRouter.post("/course", adminmiddleware, async (req, res) => {
  const adminId = req.userid;

  const { title, description, price, imageurl } = req.body;

  const course = await courseModel.create({
    title,
    description,
    price,
    imageurl,
    createrId: adminId,
  });

  res.json({
    message: "COURSE CREATED",
    courseId: course._id,
  });
});

adminRouter.put("/course", adminmiddleware, async (req, res) => {
  const adminId = req.userid;

  const { title, description, price, imageurl, courseId } = req.body;

  const course = await courseModel.updateOne(
    {
      //filter
      _id: courseId, //given the courseID
      //but everyone who gives the courseId should not be able to change the course details only the owner should be able to change it
      //so in the filters also send the createrid
      createrId: adminId,
      //if both matches only change it
    },
    {
      title: title,
      description: description,
      price: price,
      imageurl: imageurl,
    },
  );

  res.json({
    message: "COURSE Updated",
    courseId: course._id,
  });
});

adminRouter.get("/bulk", adminmiddleware, async (req, res) => {
  const adminId = req.userid;

  const courses = await courseModel.find({
    createrId: adminId,
  });

  res.json({
    courses,
  });
});

module.exports = {
  adminRouter,
};

// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ODkyMDg5ZjZhNjcwYmJmNGEwYThhNyIsImlhdCI6MTc3MDU5ODY0N30.IBFMEojAO6UisoWXq4QGr8FrTN_YbpX2AnHW56l-t-o

// eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ODkzMTE0MTk4NTlkM2YyYzkxOWRmNyIsImlhdCI6MTc3MDU5ODY4MH0.JMHiS6pBYv7uy7TsdMDMr552r7-ADtucszm5lV--zuQ

// 69893284ad6599cec02c549c
