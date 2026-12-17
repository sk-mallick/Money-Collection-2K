import { describe, it, expect } from 'vitest';
import { inflateSync } from 'node:zlib';
import type { jsPDF } from 'jspdf';
import { isTestPrepHidden } from '../lib/constants';
import { buildHomeworkReportDoc } from '../lib/pdf';

function extractPdfText(doc: jsPDF): string {
  const bytes = Buffer.from(doc.output('arraybuffer'));
  const raw = bytes.toString('latin1');
  const chunks: string[] = [raw];
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamRegex.exec(raw)) !== null) {
    try {
      const compressed = Buffer.from(match[1], 'latin1');
      chunks.push(inflateSync(compressed).toString('latin1'));
    } catch {
      // ignore uncompressed
    }
  }
  return chunks.join('\n');
}

const sampleGroupsData = [
  {
    group: { id: 'B', class: '10th', timing: 'Tue, Thu', category: 'Senior' },
    dates: [{ date: '2026-09-01', label: '01 Sep', subLabel: 'Tue' }],
    students: [{ id: 'B01', name: 'Sample Student', class: '10th', school: 'DAV', evaluations: { '2026-09-01': 'Done' } }],
  },
];

describe('Homework Hide Test Prep Setting', () => {
  it('defaults to ON (hidden) when setting is absent or empty', () => {
    expect(isTestPrepHidden(undefined)).toBe(true);
    expect(isTestPrepHidden({})).toBe(true);
    expect(isTestPrepHidden({ hideTestPrep: '' })).toBe(true);
    expect(isTestPrepHidden({ hideTestPrep: 'true' })).toBe(true);
    expect(isTestPrepHidden({ hideTestPrep: '1' })).toBe(true);
  });

  it('returns false when toggle is turned OFF', () => {
    expect(isTestPrepHidden({ hideTestPrep: 'false' })).toBe(false);
    expect(isTestPrepHidden({ hideTestPrep: '0' })).toBe(false);
  });

  it('excludes TEST PREPARATION sheet from Homework All-Tracks PDF when toggle is ON (default)', async () => {
    const doc = await buildHomeworkReportDoc({
      groupsData: sampleGroupsData,
      month: 'SEP',
      academicYear: '2026-27',
      track: 'all',
      settings: { hideTestPrep: 'true' },
    });

    const text = extractPdfText(doc);
    expect(doc.getNumberOfPages()).toBe(2);
    expect(text).toContain('WEEKLY HOMEWORK TRACKING SHEET');
    expect(text).toContain('WEEKLY WEBSITE PRACTICE TRACKING SHEET');
    expect(text).not.toContain('TEST PREPARATION');
  });

  it('falls back to HOMEWORK if test_prep PDF track is requested directly while toggle is ON', async () => {
    const doc = await buildHomeworkReportDoc({
      groupsData: sampleGroupsData,
      month: 'SEP',
      academicYear: '2026-27',
      track: 'test_prep',
      settings: { hideTestPrep: 'true' },
    });

    const text = extractPdfText(doc);
    expect(doc.getNumberOfPages()).toBe(1);
    expect(text).toContain('WEEKLY HOMEWORK TRACKING SHEET');
    expect(text).not.toContain('TEST PREPARATION');
  });

  it('includes TEST PREPARATION sheet when toggle is turned OFF', async () => {
    const doc = await buildHomeworkReportDoc({
      groupsData: sampleGroupsData,
      month: 'SEP',
      academicYear: '2026-27',
      track: 'all',
      settings: { hideTestPrep: 'false' },
    });

    const text = extractPdfText(doc);
    expect(doc.getNumberOfPages()).toBe(3);
    expect(text).toContain('WEEKLY HOMEWORK TRACKING SHEET');
    expect(text).toContain('WEEKLY TEST PREPARATION TRACKING SHEET');
    expect(text).toContain('WEEKLY WEBSITE PRACTICE TRACKING SHEET');
  });
});
