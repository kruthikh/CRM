const mongoose = require("mongoose");

mongoose
  .connect(
    "mongodb+srv://kruthikh1234_db_user:YOUR_PASSWORD@cluster0.yibbmgf.mongodb.net/consultancy_crm?retryWrites=true&w=majority&appName=Cluster0"
  )
  .then(() => {
    console.log("CONNECTED SUCCESSFULLY");
    process.exit(0);
  })
  .catch((err) => {
    console.log(err);
    process.exit(1);
  });