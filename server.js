import dotenv from "dotenv";

dotenv.config({ override: true });

const { default: app } = await import("./src/app.js");

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
