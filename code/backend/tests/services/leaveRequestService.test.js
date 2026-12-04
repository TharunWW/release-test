const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createLeaveRequestRepository } = require('../../src/repositories/leaveRequestRepository');
const { createLeaveRequestService } = require('../../src/services/leaveRequestService');

describe('leaveRequestService', () => {
  let db;
  let repo;
  let service;
  const employeeId = 'employee-1';

  beforeEach(() => {
    db = createDb(':memory:');
    migrate(db);
    db.prepare(
      `INSERT INTO users (id, name, email, password_hash, role, is_active, created_at, updated_at)
       VALUES (?, 'Emp', 'emp@example.com', 'hash', 'Employee', 1, datetime('now'), datetime('now'))`
    ).run(employeeId);
    repo = createLeaveRequestRepository(db);
    service = createLeaveRequestService(repo);
  });

  afterEach(() => db.close());

  test('createLeaveRequest succeeds with valid future dates', () => {
    const request = service.createLeaveRequest({
      employeeId,
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      reason: 'Trip',
    });
    expect(request.status).toBe('Pending');
  });

  test('rejects startDate in the past (BR-L2)', () => {
    expect(() =>
      service.createLeaveRequest({ employeeId, startDate: '2020-01-01', endDate: '2020-01-02', reason: 'Trip' })
    ).toThrow('startDate must not be in the past');
  });

  test('rejects endDate before startDate (BR-L1)', () => {
    expect(() =>
      service.createLeaveRequest({ employeeId, startDate: '2026-12-12', endDate: '2026-12-10', reason: 'Trip' })
    ).toThrow('endDate must not be before startDate');
  });

  test('rejects a missing reason (BR-L4)', () => {
    expect(() =>
      service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-12', reason: '' })
    ).toThrow('Reason is required');
  });

  test('allows overlapping requests for the same employee (BR-L3)', () => {
    service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-15', reason: 'A' });
    const second = service.createLeaveRequest({ employeeId, startDate: '2026-12-12', endDate: '2026-12-18', reason: 'B' });
    expect(second.status).toBe('Pending');
    expect(service.listMyLeaveRequests(employeeId)).toHaveLength(2);
  });

  test('approveLeaveRequest transitions Pending to Approved with a comment (FR-15, FR-16)', () => {
    const request = service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-12', reason: 'A' });
    const approved = service.approveLeaveRequest(request.id, 'Enjoy!');
    expect(approved.status).toBe('Approved');
    expect(approved.manager_comment).toBe('Enjoy!');
  });

  test('rejectLeaveRequest transitions Pending to Rejected', () => {
    const request = service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-12', reason: 'A' });
    const rejected = service.rejectLeaveRequest(request.id, null);
    expect(rejected.status).toBe('Rejected');
  });

  test('cannot decide a request that is already decided (FR-17, BR-L5)', () => {
    const request = service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-12', reason: 'A' });
    service.approveLeaveRequest(request.id);
    expect(() => service.approveLeaveRequest(request.id)).toThrow('Request is not Pending');
  });

  test('listAllLeaveRequests returns requests across employees (FR-14)', () => {
    service.createLeaveRequest({ employeeId, startDate: '2026-12-10', endDate: '2026-12-12', reason: 'A' });
    expect(service.listAllLeaveRequests()).toHaveLength(1);
  });
});
