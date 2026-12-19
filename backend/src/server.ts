import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";


async function startServer(): Promise<void> {
  try {
    await connectDB();
    app.listen(process.env.PORT || 3000, () => {
      console.log("Server is running on ", process.env.PORT || 3000);
    });
  } catch (err) {
    if (err instanceof Error) {
      console.log(err.message);
    }
  }
}
startServer();
