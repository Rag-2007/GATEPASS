import { AuthService } from '../auth/auth.service';
import { AuthRepository } from '../auth/auth.repository';
import { HostelRepository } from '../hostel/hostel.repository';
import { StudentRepository } from './student.repository';
import { StudentService } from './student.service';

describe('StudentService student photo lookup', () => {
  const rollNo = 'S20240010032';
  const apiKeyBeforeTest = process.env.GOOGLE_DRIVE_API_KEY;
  const signup = jest.fn().mockResolvedValue({ UserID: 'student-user-id' });
  const findByRollNo = jest.fn().mockResolvedValue(null);
  const addStudent = jest.fn();
  const findUserByEmail = jest
    .fn()
    .mockResolvedValue({ Id: 'caretaker-user-id' });
  const findByUserId = jest.fn().mockResolvedValue({ Block_Id: 'A' });
  const service = new StudentService(
    { signup } as unknown as AuthService,
    { findByRollNo, addStudent } as unknown as StudentRepository,
    { findUserByEmail } as unknown as AuthRepository,
    { findByUserId } as unknown as HostelRepository,
  );

  beforeEach(() => {
    process.env.GOOGLE_DRIVE_API_KEY = 'test-google-drive-api-key';
    jest.clearAllMocks();
    findByRollNo.mockResolvedValue(null);
    findUserByEmail.mockResolvedValue({ Id: 'caretaker-user-id' });
    findByUserId.mockResolvedValue({ Block_Id: 'A' });
    signup.mockResolvedValue({ UserID: 'student-user-id' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    if (apiKeyBeforeTest === undefined) {
      delete process.env.GOOGLE_DRIVE_API_KEY;
    } else {
      process.env.GOOGLE_DRIVE_API_KEY = apiKeyBeforeTest;
    }
  });

  it.each(['png', 'jpeg'])(
    'stores the matching roll-number .%s image from Drive',
    async (extension) => {
      const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            files: [{ id: 'drive-file-id', name: `${rollNo}.${extension}` }],
          }),
      } as Response);

      await service.addStudent(
        {
          Name: 'Test Student',
          Email: 'student@example.com',
          password: 'password',
          PhoneNo: '1234567890',
          Roll_NO: rollNo,
          Block_Id: 'A',
          Parent_Mail: 'parent@example.com',
          Parent_Name: 'Parent',
          Address: 'Hostel',
          Parent_Phone: '1234567890',
        },
        'caretaker@example.com',
      );

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const requestUrl = new URL(fetchMock.mock.calls[0][0] as string);
      expect(requestUrl.searchParams.get('q')).toContain(
        `'${rollNo}.${extension}'`,
      );
      expect(addStudent).toHaveBeenCalledWith(
        expect.objectContaining({
          Roll_NO: rollNo,
          Photo_Url: 'https://drive.google.com/uc?id=drive-file-id',
        }),
      );
    },
  );
});
