const { AppError } = require('../errors/AppError');
const { toLeaveRequestDTO } = require('../dto/mappers');
const { isNonEmptyString, isValidDateString, todayISODate } = require('../utils/validators');

/**
 * LeaveRequestService — Processes 5, 6, 7 (submission, listing, approve/reject).
 */
function createLeaveRequestService(leaveRequestRepository) {
  function createLeaveRequest({ employeeId, startDate, endDate, reason }) {
    if (!isNonEmptyString(reason, 500)) {
      throw new AppError('VALIDATION_ERROR', 400, 'Reason is required');
    }
    if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
      throw new AppError('VALIDATION_ERROR', 400, 'startDate and endDate must be valid dates (YYYY-MM-DD)');
    }
    // BR-L2: no past-dated leave requests.
    if (startDate < todayISODate()) {
      throw new AppError('VALIDATION_ERROR', 400, 'startDate must not be in the past');
    }
    // BR-L1: end date must not precede start date.
    if (endDate < startDate) {
      throw new AppError('VALIDATION_ERROR', 400, 'endDate must not be before startDate');
    }
    // BR-L3: overlapping requests are explicitly allowed — no overlap check performed.

    const request = leaveRequestRepository.insert({
      employee_id: employeeId,
      start_date: startDate,
      end_date: endDate,
      reason,
      status: 'Pending',
      manager_comment: null,
    });
    return toLeaveRequestDTO(request);
  }

  function listMyLeaveRequests(employeeId) {
    return leaveRequestRepository.findByEmployeeId(employeeId).map(toLeaveRequestDTO);
  }

  function listAllLeaveRequests() {
    return leaveRequestRepository.findAll().map(toLeaveRequestDTO);
  }

  function decide(requestId, status, managerComment) {
    const existing = leaveRequestRepository.findById(requestId);
    if (!existing) {
      throw new AppError('NOT_FOUND', 404, 'Leave request not found');
    }
    // BR-L5: status is one-way and terminal — only Pending requests may be decided.
    if (existing.status !== 'Pending') {
      throw new AppError('CONFLICT', 409, 'Request is not Pending');
    }

    const updated = leaveRequestRepository.update(requestId, {
      status,
      manager_comment: managerComment === undefined ? null : managerComment,
    });
    return toLeaveRequestDTO(updated);
  }

  function approveLeaveRequest(requestId, managerComment) {
    return decide(requestId, 'Approved', managerComment);
  }

  function rejectLeaveRequest(requestId, managerComment) {
    return decide(requestId, 'Rejected', managerComment);
  }

  return {
    createLeaveRequest,
    listMyLeaveRequests,
    listAllLeaveRequests,
    approveLeaveRequest,
    rejectLeaveRequest,
  };
}

module.exports = { createLeaveRequestService };
