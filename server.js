// imports
const dns = require("node:dns");
const express = require("express"); //importing express package
const app = express(); // creates a express application
const dotenv = require("dotenv").config(); //this allows me to use my .env values in this file
const morgan = require("morgan");
const cors = require("cors");
const connectToDB = require("./config/db.js");
const EventSave = require("./models/EventSave");
const EventStars = require("./models/EventStars");
const PlanSave = require("./models/PlanSave");
const PlanStars = require("./models/PlanStars");
const Plan = require("./models/Plan");
const Comment = require("./models/Comment");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Routes Import
const authRoutes = require('./routes/auth.routes')
const eventRoutes = require('./routes/event.routes.js')
const activityRoutes = require('./routes/activity.routes.js')


const authRoutes = require("./routes/auth.routes");
const eventRoutes = require("./routes/event.routes.js");
const planRoutes = require("./routes/plan.routes.js");

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use('/auth',authRoutes)
app.use('/events',eventRoutes)
app.use('/activities',activityRoutes)




app.use("/auth", authRoutes);
app.use("/events", eventRoutes);
app.use("/plans", planRoutes);

// connect to database and listen on Port 3000
async function startServer() {
  try {
    const PORT = process.env.PORT || 3000;

    await connectToDB();
    console.log("MongoDB connected");

    await EventSave.syncIndexes();
    await EventStars.syncIndexes();
    await PlanSave.syncIndexes();
    await PlanStars.syncIndexes();
    await Plan.syncIndexes();
    await Comment.syncIndexes();

    console.log("All indexes synchronized successfully");

    app.listen(PORT, () => {
      console.log(`App is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
