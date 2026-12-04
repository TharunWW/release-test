jest.mock('../../src/dataAccess/userDataAccess');
jest.mock('../../src/dataAccess/taskDataAccess');

const userDataAccess = require('../../src/dataAccess/userDataAccess');
const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const adminController = require('../../src/controllers/adminController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('adminController.listUsers', () => {
  it('returns users without password hashes', async () => {
    userDataAccess.findAll.mockResolvedValue([
      { id: '1', email: 'a@test.com', role: 'user', passwordHash: 'secret' },
    ]);
    const req = {};
    const res = mockRes();
    const next = jest.fn();

    await adminController.listUsers(req, res, next);

    expect(res.json).toHaveBeenCalledWith({ users: [{ id: '1', email: 'a@test.com', role: 'user' }] });
  });
});

describe('adminController.listAllTasks', () => {
  it('returns all tasks joined with owner email', async () => {
    taskDataAccess.findAllWithOwner.mockResolvedValue([
      { id: 't1', title: 'T', ownerId: 'u1', ownerEmail: 'a@test.com' },
    ]);
    const req = {};
    const res = mockRes();
    const next = jest.fn();

    await adminController.listAllTasks(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('adminController.changeUserRole', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects invalid role value with 400 (BR-14)', async () => {
    const req = { params: { id: 'u1' }, body: { role: 'superadmin' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.changeUserRole(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('returns 404 when target user not found', async () => {
    userDataAccess.findById.mockResolvedValue(null);
    const req = { params: { id: 'u1' }, body: { role: 'user' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.changeUserRole(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(404);
  });

  it('blocks demoting the last remaining admin, including self (BR-12)', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'u1', role: 'admin' });
    userDataAccess.countAdmins.mockResolvedValue(1);
    const req = { params: { id: 'u1' }, body: { role: 'user' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.changeUserRole(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
    expect(userDataAccess.updateRole).not.toHaveBeenCalled();
  });

  it('allows demoting an admin when another admin remains', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'u1', role: 'admin' });
    userDataAccess.countAdmins.mockResolvedValue(2);
    userDataAccess.updateRole.mockResolvedValue({ id: 'u1', email: 'a@test.com', role: 'user' });
    const req = { params: { id: 'u1' }, body: { role: 'user' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.changeUserRole(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('adminController.deleteUser', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 404 when target user not found', async () => {
    userDataAccess.findById.mockResolvedValue(null);
    const req = { params: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.deleteUser(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(404);
  });

  it('blocks deleting the last remaining admin (BR-12)', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'u1', role: 'admin' });
    userDataAccess.countAdmins.mockResolvedValue(1);
    const req = { params: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.deleteUser(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
    expect(userDataAccess.deleteById).not.toHaveBeenCalled();
  });

  it('deletes a non-admin user and returns 204 (cascades tasks, BR-13)', async () => {
    userDataAccess.findById.mockResolvedValue({ id: 'u1', role: 'user' });
    userDataAccess.deleteById.mockResolvedValue();
    const req = { params: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await adminController.deleteUser(req, res, next);

    expect(userDataAccess.deleteById).toHaveBeenCalledWith('u1');
    expect(res.status).toHaveBeenCalledWith(204);
  });
});
