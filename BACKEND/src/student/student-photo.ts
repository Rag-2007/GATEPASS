import {
  BadGatewayException,
  InternalServerErrorException,
} from '@nestjs/common';

const STUDENT_PHOTO_FOLDER_ID = '14TCvcLitaMT-akVk0P_FGFjdHX4DU4AB';

interface GoogleDriveFile {
  id: string;
  name: string;
}

export async function findStudentPhotoUrl(
  rollNo: string,
): Promise<string | null> {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) {
    throw new InternalServerErrorException(
      'GOOGLE_DRIVE_API_KEY is not configured',
    );
  }

  const escapedRollNo = rollNo.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const query = [
    `'${STUDENT_PHOTO_FOLDER_ID}' in parents`,
    'trashed = false',
    `(name = '${escapedRollNo}.png' or name = '${escapedRollNo}.jpeg')`,
    `(mimeType = 'image/png' or mimeType = 'image/jpeg')`,
  ].join(' and ');
  const params = new URLSearchParams({
    key: apiKey,
    q: query,
    fields: 'files(id,name)',
    pageSize: '10',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  let response: Response;
  try {
    response = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params}`,
    );
  } catch {
    throw new BadGatewayException(
      'Could not connect to Google Drive to find the student photo',
    );
  }

  if (!response.ok) {
    throw new BadGatewayException(
      `Google Drive photo lookup failed (HTTP ${response.status})`,
    );
  }

  let data: { files?: GoogleDriveFile[] };
  try {
    data = (await response.json()) as { files?: GoogleDriveFile[] };
  } catch {
    throw new BadGatewayException(
      'Google Drive returned an invalid student photo response',
    );
  }

  const files = data.files ?? [];
  const photo =
    files.find((file) => file.name === `${rollNo}.png`) ??
    files.find((file) => file.name === `${rollNo}.jpeg`);
  return photo?.id
    ? `https://drive.google.com/uc?id=${encodeURIComponent(photo.id)}`
    : null;
}
