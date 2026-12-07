jest.mock('../../src/dataAccess/taskDataAccess');
jest.mock('../../src/dataAccess/feedbackDataAccess');

const taskDataAccess = require('../../src/dataAccess/taskDataAccess');
const feedbackDataAccess = require('../../src/dataAccess/feedbackDataAccess');
const feedbackController = require('../../src/controllers/feedbackController');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

function makeReq(rating, user = { id: 'u1', role: 'user' }) {
  return { params: { taskId: 't1' }, body: { rating }, user };
}

describe('feedbackController.submitFeedback', () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([0, 6, 3.5, '4', null, undefined])('rejects invalid rating %p with 400 (BR-18)', async (bad) => {
    const next = jest.fn();
    await feedbackController.submitFeedback(makeReq(bad), mockRes(), next);
    expect(next.mock.calls[0][0].status).toBe(400);
    expect(feedbackDataAccess.upsert).not.toHaveBeenCalled();
  });

  it('returns 404 when the task does not exist', async () => {
    taskDataAccess.findById.mockResolvedValue(null);
    const next = jest.fn();
    await feedbackController.submitFeedback(makeReq(4), mockRes(), next);
    expect(next.mock.calls[0][0].status).toBe(404);
  });

  it('returns 403 when a non-admin does not own the task', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'other' });
    const next = jest.fn();
    await feedbackController.submitFeedback(makeReq(4), mockRes(), next);
    expect(next.mock.calls[0][0].status).toBe(403);
    expect(feedbackDataAccess.upsert).not.toHaveBeenCalled();
  });

  it('upserts the caller rating when they own the task', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    feedbackDataAccess.upsert.mockResolvedValue({ id: 'f1', taskId: 't1', userId: 'u1', rating: 4 });
    const res = mockRes();
    await feedbackController.submitFeedback(makeReq(4), res, jest.fn());
    expect(feedbackDataAccess.upsert).toHaveBeenCalledWith({ taskId: 't1', userId: 'u1', rating: 4 });
    expect(res.status).toHaveBeenCalledWith(200);
  });

  it('allows an admin to rate any task', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'other' });
    feedbackDataAccess.upsert.mockResolvedValue({ id: 'f1', rating: 5 });
    const res = mockRes();
    await feedbackController.submitFeedback(makeReq(5, { id: 'a1', role: 'admin' }), res, jest.fn());
    expect(feedbackDataAccess.upsert).toHaveBeenCalledWith({ taskId: 't1', userId: 'a1', rating: 5 });
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('feedbackController.getMyFeedback', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 404 when the task does not exist', async () => {
    taskDataAccess.findById.mockResolvedValue(null);
    const next = jest.fn();
    await feedbackController.getMyFeedback(makeReq(), mockRes(), next);
    expect(next.mock.calls[0][0].status).toBe(404);
  });

  it('returns 403 for a non-owner non-admin', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'other' });
    const next = jest.fn();
    await feedbackController.getMyFeedback(makeReq(), mockRes(), next);
    expect(next.mock.calls[0][0].status).toBe(403);
  });

  it('returns null when the caller has not rated', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    feedbackDataAccess.findByTaskAndUser.mockResolvedValue(null);
    const res = mockRes();
    await feedbackController.getMyFeedback(makeReq(), res, jest.fn());
    expect(res.json).toHaveBeenCalledWith({ feedback: null });
  });

  it('returns the caller feedback when present', async () => {
    taskDataAccess.findById.mockResolvedValue({ id: 't1', ownerId: 'u1' });
    feedbackDataAccess.findByTaskAndUser.mockResolvedValue({ id: 'f1', rating: 3 });
    const res = mockRes();
    await feedbackController.getMyFeedback(makeReq(), res, jest.fn());
    expect(res.json).toHaveBeenCalledWith({ feedback: { id: 'f1', rating: 3 } });
  });
});
