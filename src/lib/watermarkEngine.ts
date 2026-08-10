import { WatermarkConfig, UserProfile } from '../types';

/**
 * Builds the display lines or text block for a watermark based on WatermarkConfig & UserProfile.
 */
export function buildWatermarkLines(
  config: WatermarkConfig,
  user?: Partial<UserProfile>,
  customDate?: string
): string[] {
  if (!config.enabled) return [];

  const baseText = config.text || 'The Super Study (TSS)';

  if (config.type === 'STATIC') {
    return [baseText];
  }

  // DYNAMIC WATERMARK
  const lines: string[] = [baseText];

  const studentName = user?.name || 'Rahul Kumar';
  const studentId = user?.studentId || 'TSS102345';
  const studentEmail = user?.email || 'student@thesuperstudy.in';
  const downloadDate = customDate || new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  if (config.includeStudentName || config.includeStudentId) {
    const licensedLine = `Licensed to: ${config.includeStudentName ? studentName : ''} ${
      config.includeStudentId ? `(ID: ${studentId})` : ''
    }`.trim();
    lines.push(licensedLine);
  }

  if (config.includeStudentEmail && studentEmail) {
    lines.push(`Email: ${studentEmail}`);
  }

  if (config.includeDownloadTimestamp) {
    lines.push(`Downloaded: ${downloadDate}`);
  }

  return lines;
}

/**
 * Returns single line formatted string for compact headers/footers
 */
export function buildCompactWatermarkText(
  config: WatermarkConfig,
  user?: Partial<UserProfile>
): string {
  if (!config.enabled) return '';
  const lines = buildWatermarkLines(config, user);
  return lines.join(' • ');
}

/**
 * Generates CSS style object for overlay containers
 */
export function getWatermarkStyle(config: WatermarkConfig) {
  return {
    color: config.color || '#3b82f6',
    opacity: config.opacity || 0.15,
    fontSize: `${config.fontSize || 20}px`,
    transform: `rotate(${config.rotationAngle || -45}deg)`,
  };
}
