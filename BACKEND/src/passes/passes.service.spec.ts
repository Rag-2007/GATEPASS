jest.mock('uuid', () => ({ v4: () => 'test-uuid' }));

import { Defaulter } from '../common/defaulter';
import { BlockedService } from '../blocked/blocked.service';
import { StorageService } from '../blocked/storage.service';
import { AuthRepository } from '../auth/auth.repository';
import { HostelRepository } from '../hostel/hostel.repository';
import { ParentTokenRepository } from './parent-token.repository';
import { PassActionsRepository } from './passactions.repository';
import { PassesRepository } from './passes.repository';
import { PassesService } from './passes.service';
import { StudentRepository } from '../student/student.repository';
import { PrismaService } from '../prisma/prisma.service';
import * as studentPhoto from '../student/student-photo';
import { MailService } from '../mail/mail.service';
import { PassStatus } from './dto/update-pass.dto';

describe('PassesService scan student photo', () => {
  const rollNo = 'S20240010107';
  const photoUrl = 'https://drive.google.com/uc?id=drive-file-id';
  const pass = {
    passID: 'pass-id',
    RollNo: rollNo,
    Status: PassStatus.CareTakerapproved,
  };
  const student = {
    Roll_No: rollNo,
    Block_Id: 'A',
    Photo_Url: 'https://ui-avatars.com/api/?background=0D1B2A&color=FFE38A',
    user: { Name: 'Test Student' },
  };
  const getPassByQRId = jest.fn();
  const updateStudent = jest.fn();
  const findUnique = jest.fn();

  const service = new PassesService(
    { getPassByQRId } as unknown as PassesRepository,
    {} as PassActionsRepository,
    {} as AuthRepository,
    { updateStudent } as unknown as StudentRepository,
    { student: { findUnique } } as unknown as PrismaService,
    {} as Defaulter,
    {} as BlockedService,
    {} as HostelRepository,
    {} as ParentTokenRepository,
    {} as MailService,
    {} as StorageService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    getPassByQRId.mockResolvedValue(pass);
    updateStudent.mockResolvedValue({ ...student, Photo_Url: photoUrl });
    findUnique.mockResolvedValue(student);
    jest.spyOn(studentPhoto, 'findStudentPhotoUrl').mockResolvedValue(photoUrl);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('resolves and saves a Drive image for a student with the default avatar', async () => {
    const result: unknown = await service.validateScan('out', 'qr-id');

    expect(result).toMatchObject({ student: { Photo_Url: photoUrl } });
    expect(studentPhoto.findStudentPhotoUrl).toHaveBeenCalledWith(rollNo);
    expect(updateStudent).toHaveBeenCalledWith(rollNo, { Photo_Url: photoUrl });
  });
});
