import express from "express";
import { requestLoanController } from "../controllers/loan.controller.js";
import { approveLoanController } from "../controllers/loan.controller.js";
import { returnLoanController } from "../controllers/loan.controller.js";
import { denyLoanController } from "../controllers/loan.controller.js";

const router = express.Router();

router.post("/request", requestLoanController);
router.post("/approve", approveLoanController);
router.post("/return", returnLoanController);
router.post("/deny", denyLoanController);

export default router;
