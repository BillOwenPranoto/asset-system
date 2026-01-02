import { requestLoan } from "../services/loan.service.js";
import { approveLoan } from "../services/loan.service.js"; 
import { returnLoan } from "../services/loan.service.js";
import { denyLoan } from "../services/loan.service.js";

export async function requestLoanController(req, res) {
  try {
    const { borrowerId, assetId } = req.body;

    // Input validation check
    if (!borrowerId || !assetId) {
      return res.status(400).json({
        message: "borrowerId and assetId are required",
      });
    }

    const loan = await requestLoan(borrowerId, assetId);

    return res.status(201).json(loan);
  } catch (error) {
    // Handle errors from the service layer
    return res.status(400).json({
      message: error.message,
    });
  }
}

export async function approveLoanController(req, res) {
  try {
    const { loanId, approverId } = req.body;
    // Input validation check
    if (!loanId || !approverId) {
      return res.status(400).json({
        message: "loanId and approverId are required",
      });
    }

    const loan = await approveLoan(loanId, approverId);

    return res.status(200).json(loan);
  } catch (error) {
    // Handle errors from the service layer
    return res.status(400).json({
      message: error.message,
    });
  }
}

export async function returnLoanController(req, res) {
  try {
    const { loanId } = req.body;
    
    // Input validation check
    if (!loanId) {
      return res.status(400).json({
        message: "loanId is required",
      });
    }
    
    const loan = await returnLoan(loanId);

    return res.status(200).json(loan);
  } catch (error) {
    // Handle errors from the service layer
    return res.status(400).json({
      message: error.message,
    });
  }
}

export async function denyLoanController(req, res) {
  try {
    const { loanId, approverId } = req.body;
    // Input validation check
    if (!loanId || !approverId) {
      return res.status(400).json({
        message: "loanId and approverId are required",
      });
    }

    const loan = await denyLoan(loanId, approverId);

    return res.status(200).json(loan);
  } catch (error) {
    // Handle errors from the service layer
    return res.status(400).json({
      message: error.message,
    });
  }
}
