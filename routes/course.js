const { Router } = require("express");
const { usermiddleware } = require("../middlewares/user");
const { purchaseModel, courseModel } = require("../db");
const courseRouter = Router();

courseRouter.get("/purchase", usermiddleware, async (req, res) => {
  const userId = req.userid;
  const courseId = req.body.courseId;

  const purchase = await purchaseModel.create({
    userId,
    courseId,
  });

  res.json({
    message: "U have successfully purchased the course",
  });
});

courseRouter.get("/preview", async (req, res) => {
  const courses = await courseModel.find({});

  res.json(courses);
});

module.exports = {
  courseRouter,
};
