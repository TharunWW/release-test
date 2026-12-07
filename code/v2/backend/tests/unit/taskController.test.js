jest.mock('../../src/dataAccess/taskDataAccess');

const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const taskController = require('../../src/controllers/taskController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

describe('taskController.createTask', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rejects empty title with 400 (BR-09)', async () => {
    const req = { body: { title: '   ' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.createTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('rejects title over 100 chars with 400 (BR-09)', async () => {
    const req = { body: { title: 'a'.repeat(101) }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.createTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('rejects description over 1000 chars with 400 (BR-09)', async () => {
    const req = { body: { title: 'Valid', description: 'a'.repeat(1001) }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.createTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('creates task scoped to req.user.id and returns 201', async () => {
    taskDataAccess.create.mockResolvedValue({ id: 't1', title: 'Valid', ownerId: 'u1' });
    const req = { body: { title: 'Valid' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.createTask(req, res, next);

    expect(taskDataAccess.create).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: 'u1', title: 'Valid' })
    );
    expect(res.status).toHaveBeenCalledWith(201);
  });
});

describe('taskController.listTasks', () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns only the caller's own tasks, empty array if none (US-04)", async () => {
    taskDataAccess.findAllByOwner.mockResolvedValue([]);
    const req = { user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.listTasks(req, res, next);

    expect(taskDataAccess.findAllByOwner).toHaveBeenCalledWith('u1', 'u1');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ tasks: [] });
  });

  it('passes the caller id so tasks include myRating (US-12)', async () => {
    taskDataAccess.findAllByOwner.mockResolvedValue([{ id: 't1', ownerId: 'u1', myRating: 4 }]);
    const req = { user: { id: 'u1' } };
    const res = mockRes();

    await taskController.listTasks(req, res, jest.fn());

    expect(res.json).toHaveBeenCalledWith({ tasks: [{ id: 't1', ownerId: 'u1', myRating: 4 }] });
  });
});

describe('taskController.updateTask', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 404 when task does not exist', async () => {
    taskDataAccess.findById.mockResolvedValue(null);
    const req = { params: { id: 't1' }, body: { title: 'New' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.updateTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(404);
  });

  it('returns 403 when caller does not own the task (BR-08)', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'someone-else' });
    const req = { params: { id: 't1' }, body: { title: 'New' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.updateTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(403);
  });

  it('rejects empty title on edit with 400 (US-05)', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    const req = { params: { id: 't1' }, body: { title: '' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.updateTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(400);
  });

  it('updates and returns 200 when owned and valid', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    taskDataAccess.update.mockResolvedValue({ id: 't1', title: 'New', ownerId: 'u1' });
    const req = { params: { id: 't1' }, body: { title: 'New' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.updateTask(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('taskController.deleteTask', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 403 when caller does not own the task (BR-08)', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'someone-else' });
    const req = { params: { id: 't1' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.deleteTask(req, res, next);

    expect(next.mock.calls[0][0].status).toBe(403);
  });

  it('deletes and returns 204 when owned', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    taskDataAccess.deleteById.mockResolvedValue();
    const req = { params: { id: 't1' }, user: { id: 'u1' } };
    const res = mockRes();
    const next = jest.fn();

    await taskController.deleteTask(req, res, next);

    expect(res.status).toHaveBeenCalledWith(204);
  });
});
