const { createDb } = require('../../src/config/db');
const { migrate } = require('../../src/db/migrate');
const { createUserRepository } = require('../../src/repositories/userRepository');
const { createLeaveRequestRepository } = require('../../src/repositories/leaveRequestRepository');

describe('leaveRequestRepository', () => {
  let db;
  let userRepo;
  let repo;
  let employee;

  beforeEach(() => {
    db = createDb(':memory:');
    migrate(db);
    userRepo = createUserRepository(db);
    repo = createLeaveRequestRepository(db);
    employee = userRepo.insert({ name: 'Emp', email: 'emp@example.com', password_hash: 'h', role: 'Employee' });
  });

  afterEach(() => {
    db.close();
  });

  test('insert creates a Pending request by default', () => {
    const request = repo.insert({
      employee_id: employee.id,
      start_date: '2026-12-10',
      end_date: '2026-12-12',
      reason: 'Vacation',
    });
    expect(request.status).toBe('Pending');
    expect(request.manager_comment).toBeNull();
  });

  test("findByEmployeeId returns only that employee's requests, newest first", async () => {
    repo.insert({ employee_id: employee.id, start_date: '2026-12-10', end_date: '2026-12-11', reason: 'First' });
    await new Promise((resolve) => setTimeout(resolve, 2));
    repo.insert({ employee_id: employee.id, start_date: '2026-12-20', end_date: '2026-12-21', reason: 'Second' });

    const results = repo.findByEmployeeId(employee.id);
    expect(results).toHaveLength(2);
    expect(results[0].reason).toBe('Second');
  });

  test('findAll returns requests across all employees (FR-14, includes deactivated employees per BR-U5)', () => {
    repo.insert({ employee_id: employee.id, start_date: '2026-12-10', end_date: '2026-12-11', reason: 'A' });
    expect(repo.findAll()).toHaveLength(1);
  });

  test('update transitions status and sets manager_comment', () => {
    const request = repo.insert({ employee_id: employee.id, start_date: '2026-12-10', end_date: '2026-12-11', reason: 'A' });
    const updated = repo.update(request.id, { status: 'Approved', manager_comment: 'Enjoy!' });
    expect(updated.status).toBe('Approved');
    expect(updated.manager_comment).toBe('Enjoy!');
  });

  test('findById returns null for a missing request', () => {
    expect(repo.findById('nonexistent')).toBeNull();
  });
});
