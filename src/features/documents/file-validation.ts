export const MAX_FILES_PER_REQUEST = 5;
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];

export interface RejectedFileInfo {
  name: string;
  reason: string;
}

export function validateSelectedFiles(
  existingFiles: File[],
  newFiles: File[],
  currentRemoteCount = 0,
): { accepted: File[]; rejected: RejectedFileInfo[] } {
  const accepted: File[] = [];
  const rejected: RejectedFileInfo[] = [];

  for (const file of newFiles) {
    const ext = file.name.includes('.')
      ? `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`
      : '';

    if (file.size <= 0) {
      rejected.push({ name: file.name, reason: 'arquivo vazio' });
      continue;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      rejected.push({ name: file.name, reason: 'excede o limite de 10 MB' });
      continue;
    }

    if (!ALLOWED_EXTENSIONS.includes(ext) || (file.type && !ALLOWED_MIME_TYPES.includes(file.type))) {
      rejected.push({
        name: file.name,
        reason: 'formato não permitido (apenas PDF, PNG ou JPEG)',
      });
      continue;
    }

    const isDuplicate =
      existingFiles.some((f) => f.name === file.name && f.size === file.size) ||
      accepted.some((f) => f.name === file.name && f.size === file.size);

    if (isDuplicate) {
      rejected.push({ name: file.name, reason: 'arquivo duplicado' });
      continue;
    }

    if (currentRemoteCount + existingFiles.length + accepted.length >= MAX_FILES_PER_REQUEST) {
      rejected.push({
        name: file.name,
        reason: `limite máximo de ${MAX_FILES_PER_REQUEST} arquivos atingido`,
      });
      continue;
    }

    accepted.push(file);
  }

  return { accepted, rejected };
}
