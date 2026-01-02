import prisma from "../prisma/client.js";

/**
 * Request a loan for an asset.
 * @param {string} borrowerId - The ID of the borrower requesting the loan.
 * @param {string} assetId - The ID of the asset to be loaned.
 * @returns {Promise<Object>} - The created loan object.
 * @throws {Error} - If the borrower or asset does not exist, or if the asset is not requestable.
 **/
export async function requestLoan(borrowerId, assetId) {
  // 1. Verify borrower exists
  const borrower = await prisma.user.findUnique({
    where: { id: borrowerId },
  });

  if (!borrower) {
    throw new Error("Borrower does not exist");
  }

  // 2. Verify asset exists
  const asset = await prisma.asset.findUnique({
    where: { id: assetId },
  });

  if (!asset) {
    throw new Error("Asset does not exist");
  }

  // 3. Verify asset is requestable
  if (asset.status !== "READY") {
    throw new Error("Asset is not available for loan");
  }

  // 4. Create loan request
  const loan = await prisma.loan.create({
    data: {
      borrowerId: borrowerId,
      assetId: assetId,
      status: "REQUESTED",
    },
  });

  // 5. Return created loan
  return loan;
}

/**
 * Approve a loan request.
 * @param {number} loanId - The ID of the loan to approve.
 * @param {number} approverId - The ID of the user approving the loan.
 * @returns {Promise<Object>} - The updated loan object.
 * @throws {Error} - If validation fails.
 */
export async function approveLoan(loanId, approverId) {
  // 1. Verify loan exists
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      asset: true, // Include asset to check its current status
    },
  });

  if (!loan) {
    throw new Error("Loan does not exist");
  }

  // 2. STATE GUARD: Check if loan is in REQUESTED status
  if (loan.status !== "REQUESTED") {
    throw new Error(`Cannot approve loan: Loan is currently in ${loan.status} status. Only REQUESTED loans can be approved.`);
  }

  // 3. Verify approver exists
  const approver = await prisma.user.findUnique({
    where: { id: approverId },
  });

  if (!approver) {
    throw new Error("Approver does not exist");
  }

  // 4. AUTHORIZATION GUARD: Check if approver has permission
  if (approver.role !== "ADMIN" && approver.role !== "TECHNICIAN") {
    throw new Error(`User ${approver.name} (${approver.role}) does not have permission to approve loans. Only ADMIN or TECHNICIAN can approve.`);
  }

  // 5. STATE GUARD: Verify asset is still available
  if (loan.asset.status !== "READY") {
    throw new Error(`Cannot approve loan: Asset is currently ${loan.asset.status}. Asset must be READY to be loaned out.`);
  }

  // 6. BUSINESS LOGIC GUARD: Check if approver is trying to approve their own loan
  if (loan.borrowerId === approverId) {
    throw new Error("You cannot approve your own loan request");
  }

  // 7. Update loan status to ACTIVE (using transaction for data consistency)
  const result = await prisma.$transaction(async (tx) => {
    // Update loan
    const updatedLoan = await tx.loan.update({
      where: { id: loanId },
      data: {
        status: "ACTIVE",
        approverId: approverId,
        dateOut: new Date(),
        dateDue: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Due in two weeks
      },
    });

    // Update asset status
    await tx.asset.update({
      where: { id: loan.assetId },
      data: { status: "LOANED" },
    });

    return updatedLoan;
  });

  return result;
}

/**
 * Return a loaned asset.
 * @param {number} loanId - The ID of the loan to be returned.
 * @returns {Promise<Object>} - The updated loan object.
 * @throws {Error} - If validation fails.
 */
export async function returnLoan(loanId) {
  // 1. Verify loan exists
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      asset: true, // Include asset to check its status
    },
  });

  if (!loan) {
    throw new Error("Loan does not exist");
  }

  // 2. STATE GUARD: Check if loan is in ACTIVE status
  if (loan.status !== "ACTIVE") {
    throw new Error(`Cannot return loan: Loan is currently in ${loan.status} status. Only ACTIVE items can be returned.`);
  }

  // 3. STATE GUARD: Verify asset is actually loaned
  if (loan.asset.status !== "LOANED") {
    throw new Error(`Data inconsistency: Loan shows ACTIVE but asset is ${loan.asset.status}. Please contact system administrator.`);
  }

  // 4. Check if loan is overdue and update status accordingly
  const now = new Date();
  const isOverdue = loan.dateDue && now > loan.dateDue;
  const returnStatus = isOverdue ? "LATE_RETURNED" : "RETURNED";

  // 5. Update loan and asset (using transaction for data consistency)
  const result = await prisma.$transaction(async (tx) => {
    // Update loan
    const updatedLoan = await tx.loan.update({
      where: { id: loanId },
      data: {
        status: returnStatus,
        dateReturned: now,
      },
    });

    // Update asset status back to READY
    await tx.asset.update({
      where: { id: loan.assetId },
      data: { status: "READY" },
    });

    return updatedLoan;
  });

  return result;
}

/**
 * Deny a loan request.
 * @param {number} loanId - The ID of the loan to be denied.
 * @param {number} denierId - The ID of the user denying the loan.
 * @returns {Promise<Object>} - The updated loan object.
 * @throws {Error} - If validation fails.
 */
export async function denyLoan(loanId, denierId) {
  // 1. Verify loan exists
  const loan = await prisma.loan.findUnique({
    where: { id: loanId },
    include: {
      asset: true, // Include asset to check its status
    },
  });

  if (!loan) {
    throw new Error("Loan does not exist");
  }

  // 2. STATE GUARD: Check if loan is in REQUESTED status
  if (loan.status !== "REQUESTED") {
    throw new Error(`Cannot deny loan: Loan is currently in ${loan.status} status. Only REQUESTED loans can be denied.`);
  }

  // 3. Verify denier exists
  const denier = await prisma.user.findUnique({
    where: { id: denierId },
  });

  if (!denier) {
    throw new Error("Denier does not exist");
  }

  // 4. AUTHORIZATION GUARD: Check if denier has permission
  if (denier.role !== "ADMIN" && denier.role !== "TECHNICIAN") {
    throw new Error(`User ${denier.name} (${denier.role}) does not have permission to deny loans. Only ADMIN or TECHNICIAN can deny.`);
  }

  // 5. BUSINESS LOGIC GUARD: Check if denier is trying to deny their own loan
  if (loan.borrowerId === denierId) {
    throw new Error("You cannot deny your own loan request");
  }

  // Update loan status to DENIED (using transaction for data consistency)
  const result = await prisma.$transaction(async (tx) => {
    // Update loan
    const updatedLoan = await tx.loan.update({
      where: { id: loanId },
      data: {
        status: "DENIED",
        denierId: denierId,
        dateDenied: new Date(),
      },
    });

    return updatedLoan;
  });

  return result;
}