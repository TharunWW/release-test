jest.mock('../../src/dataAccess/userDataAccess');
jest.mock('../../src/utils/passwordHasher');

const userDataAccess = require('../../src/dataAccess/userDataAccess');
const passwordHasher = require('../../src/utils/passwordHasher');
const { seedAdminIfMissing } = require('../../src/seed/adminSeeder');

describe('adminSeeder.seedAdminIfMissing (BR-15)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does nothing if the admin account already exists', async () => {
    userDataAccess.findByEmail.mockResolvedValue({ id: '1', email: 'admin@test.com', role: 'admin' });

    await seedAdminIfMissing();

    expect(userDataAccess.create).not.toHaveBeenCalled();
  });

  it('creates the admin account with role=admin when missing', async () => {
    userDataAccess.findByEmail.mockResolvedValue(null);
    passwordHasher.hash.mockResolvedValue('hashed');
    userDataAccess.create.mockResolvedValue({ id: '1', email: 'admin@test.com', role: 'admin' });

    await seedAdminIfMissing();

    expect(userDataAccess.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'admin' })
    );
  });
});
