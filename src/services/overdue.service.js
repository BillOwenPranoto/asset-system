import prisma from "../prisma/client.js";

/**
 * Get all overdue loans (query-based detection).
 * This does NOT change loan status - it only queries and returns overdue loans.
 * 
 * @returns {Promise<Array>} - Array of overdue loans with borrower and asset details.
 */
export async function getOverdueLoans() {
  const now = new Date();
  
  const overdueLoans = await prisma.loan.findMany({
    where: {
      status: "ACTIVE",
      dateDue: {
        lt: now, // dateDue is less than current time
      },
    },
    include: {
      borrower: true,
      asset: true,
      approver: true,
    },
    orderBy: {
      dateDue: "asc", // Oldest overdue first
    },
  });

  // Calculate days overdue for each loan
  const loansWithOverdueDays = overdueLoans.map((loan) => {
    const daysOverdue = Math.floor(
      (now.getTime() - loan.dateDue.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    return {
      ...loan,
      daysOverdue,
      isOverdue: true, // Explicit flag for clarity
    };
  });

  return loansWithOverdueDays;
}

/**
 * Get overdue loan count (for dashboard statistics).
 * 
 * @returns {Promise<number>} - Count of overdue loans.
 */
export async function getOverdueLoansCount() {
  const now = new Date();
  
  const count = await prisma.loan.count({
    where: {
      status: "ACTIVE",
      dateDue: {
        lt: now,
      },
    },
  });

  return count;
}

/**
 * Get overdue loans by borrower (for user-specific queries).
 * 
 * @param {number} borrowerId - The ID of the borrower.
 * @returns {Promise<Array>} - Array of overdue loans for this borrower.
 */
export async function getOverdueLoansByBorrower(borrowerId) {
  const now = new Date();
  
  const overdueLoans = await prisma.loan.findMany({
    where: {
      borrowerId: borrowerId,
      status: "ACTIVE",
      dateDue: {
        lt: now,
      },
    },
    include: {
      asset: true,
      approver: true,
    },
    orderBy: {
      dateDue: "asc",
    },
  });

  const loansWithOverdueDays = overdueLoans.map((loan) => {
    const daysOverdue = Math.floor(
      (now.getTime() - loan.dateDue.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    return {
      ...loan,
      daysOverdue,
      isOverdue: true,
    };
  });

  return loansWithOverdueDays;
}

/**
 * Check if a specific loan is overdue (helper function).
 * 
 * @param {number} loanId - The ID of the loan to check.
 * @returns {Promise<Object>} - Object with overdue status and details.
 */
export async function checkLoanOverdue(loanId) {
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      borrower: true,
      asset: true,
    },
  });

  if (!loan) {
    throw new Error("Loan does not exist");
  }

  if (loan.status !== "ACTIVE") {
    return {
      isOverdue: false,
      message: `Loan is not active (status: ${loan.status})`,
      loan,
    };
  }

  if (!loan.dateDue) {
    return {
      isOverdue: false,
      message: "Loan has no due date",
      loan,
    };
  }

  const now = new Date();
  const isOverdue = now > loan.dateDue;
  
  if (isOverdue) {
    const daysOverdue = Math.floor(
      (now.getTime() - loan.dateDue.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    return {
      isOverdue: true,
      daysOverdue,
      message: `Loan is ${daysOverdue} day(s) overdue`,
      loan,
    };
  }

  const daysUntilDue = Math.ceil(
    (loan.dateDue.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    isOverdue: false,
    daysUntilDue,
    message: `Loan is due in ${daysUntilDue} day(s)`,
    loan,
  };
}
