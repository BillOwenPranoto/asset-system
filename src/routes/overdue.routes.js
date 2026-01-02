import express from "express";
import {
  getOverdueLoansController,
  getOverdueLoansCountController,
  getOverdueLoansByBorrowerController,
  checkLoanOverdueController,
} from "../controllers/overdue.controller.js";

const router = express.Router();

// Get all overdue loans
router.get("/", getOverdueLoansController);

// Get count of overdue loans (for dashboard)
router.get("/count", getOverdueLoansCountController);

// Check if a specific loan is overdue
router.get("/check/:loanId", checkLoanOverdueController);

// Get overdue loans by specific borrower
router.get("/borrower/:borrowerId", getOverdueLoansByBorrowerController);

export default router;
