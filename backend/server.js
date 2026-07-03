require("dotenv").config();
const app = require("./src/app");
const connectToDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

connectToDB();

app.listen(PORT, () => {
  console.log(`Server is running on PORT: ${PORT}`);
});
