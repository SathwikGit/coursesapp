const express = require("express");
const mongoose = require("mongoose");
const { userRouter } = require("./routes/user.js");
const { courseRouter } = require("./routes/course.js");
const { adminRouter } = require("./routes/admin.js");
const app = express();
require("dotenv").config();

app.use(express.json());

app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/course", courseRouter);

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  //only start ur backend if the database connects successfully
  app.listen(process.env.PORT);
}
main();
