import { 
  getOverdueLoans, 
  getOverdueLoansCount,
  getOverdueLoansByBorrower,
  checkLoanOverdue 
} from "../services/overdue.service.js";

/**
 * Get all overdue loans (admin dashboard view).
 */
export async function getOverdueLoansController(req, res) {
  try {
    const overdueLoans = await getOverdueLoans();

    return res.status(200).json({
      count: overdueLoans.length,
      loans: overdueLoans,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

/**
 * Get overdue loans count (for dashboard statistics).
 */
export async function getOverdueLoansCountController(req, res) {
  try {
    const count = await getOverdueLoansCount();

    return res.status(200).json({
      overdueCount: count,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

/**
 * Get overdue loans by borrower.
 */
export async function getOverdueLoansByBorrowerController(req, res) {
  try {
    const { borrowerId } = req.params;

    if (!borrowerId) {
      return res.status(400).json({
        message: "borrowerId is required",
      });
    }

    const overdueLoans = await getOverdueLoansByBorrower(parseInt(borrowerId));

    return res.status(200).json({
      count: overdueLoans.length,
      loans: overdueLoans,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

/**
 * Check if a specific loan is overdue.
 */
export async function checkLoanOverdueController(req, res) {
  try {
    const { loanId } = req.params;

    if (!loanId) {
      return res.status(400).json({
        message: "loanId is required",
      });
    }

    const result = await checkLoanOverdue(parseInt(loanId));

    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }

  // DEBUGGING LOGS
  // try {
  //   console.log("=== CHECK LOAN OVERDUE CALLED ==="); 
  //   console.log("Params:", req.params);
  //   console.log("LoanId:", req.params.loanId);
    
  //   const { loanId } = req.params;

  //   if (!loanId) {
  //     return res.status(400).json({
  //       message: "loanId is required",
  //     });
  //   }

  //   const result = await checkLoanOverdue(parseInt(loanId));

  //   return res.status(200).json(result);
  // } catch (error) {
  //   return res.status(400).json({
  //     message: error.message,
  //   });
  // }
}
