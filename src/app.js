import express from "express";
import loanRoutes from "./routes/loan.routes.js";
import overdueRoutes from "./routes/overdue.routes.js";

const app = express();

app.use(express.json());

// Loan management routes
app.use("/loans", loanRoutes);

// Overdue detection routes (query-based, read-only)
app.use("/overdue", overdueRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
