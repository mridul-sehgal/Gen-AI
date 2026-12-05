import express from "express";
import "dotenv/config";
import router from "./routes.js";

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

app.use("/api",router);

app.listen(PORT, () => {
  console.log(`Server running at port number: ${PORT}`);
});
