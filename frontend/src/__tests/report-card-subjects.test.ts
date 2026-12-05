import { describe, it, expect } from 'vitest';
import { buildStudentReportCardDoc, getReportCardSubjects } from '../lib/pdf';

const SENIOR_GROUPS = ['A', 'B', 'D', 'E', 'G', 'H', 'I', 'J'] as const;
const JUNIOR_GROUPS = ['C', 'F', 'K'] as const;

describe('Student Report Card Subject Mapping & PDF Print Output', () => {
  it.each(SENIOR_GROUPS)(
    'renders LITERATURE and binds Literature marks in printed PDF for Senior Group %s',
    async (groupId) => {
      const doc = await buildStudentReportCardDoc({
        student: {
          id: `${groupId}01`,
          name: `Student ${groupId}`,
          category: 'Senior',
          class: '10th',
          school: 'DAV',
          group_id: groupId,
        },
        results: [
          {
            id: 1,
            result_period_id: 1,
            month: 'SEP',
            academic_year: '2026-27',
            status: 'Present',
            total_obtained: 85,
            total_max: 100,
            percentage: 85,
            marks: [
              { subject_name: 'Literature', obtained_marks: 18, max_marks: 20, is_absent: 0 },
              { subject_name: 'Grammar', obtained_marks: 17, max_marks: 20, is_absent: 0 },
              { subject_name: 'Creative', obtained_marks: 16, max_marks: 20, is_absent: 0 },
              { subject_name: 'Passage', obtained_marks: 17, max_marks: 20, is_absent: 0 },
              { subject_name: 'Vocabulary', obtained_marks: 17, max_marks: 20, is_absent: 0 },
            ],
          },
        ],
        academicSession: '2026-27',
      });

      const rawPdf = doc.output('datauristring');
      const decoded = atob(rawPdf.split(',')[1]);

      expect(decoded).toContain('LITERATURE');
      expect(decoded).not.toContain('OLYMPIAD');
      expect(decoded).toContain('18/20');
    }
  );

  it.each(JUNIOR_GROUPS)(
    'renders OLYMPIAD and binds Olympiad marks in printed PDF for Junior Group %s',
    async (groupId) => {
      const doc = await buildStudentReportCardDoc({
        student: {
          id: `${groupId}01`,
          name: `Student ${groupId}`,
          category: 'Junior',
          class: '4th',
          school: 'DAV',
          group_id: groupId,
        },
        results: [
          {
            id: 2,
            result_period_id: 2,
            month: 'SEP',
            academic_year: '2026-27',
            status: 'Present',
            total_obtained: 90,
            total_max: 100,
            percentage: 90,
            marks: [
              { subject_name: 'Olympiad', obtained_marks: 19, max_marks: 20, is_absent: 0 },
              { subject_name: 'Grammar', obtained_marks: 18, max_marks: 20, is_absent: 0 },
              { subject_name: 'Creative', obtained_marks: 18, max_marks: 20, is_absent: 0 },
              { subject_name: 'Passage', obtained_marks: 18, max_marks: 20, is_absent: 0 },
              { subject_name: 'Vocabulary', obtained_marks: 17, max_marks: 20, is_absent: 0 },
            ],
          },
        ],
        academicSession: '2026-27',
      });

      const rawPdf = doc.output('datauristring');
      const decoded = atob(rawPdf.split(',')[1]);

      expect(decoded).toContain('OLYMPIAD');
      expect(decoded).not.toContain('LITERATURE');
      expect(decoded).toContain('19/20');
    }
  );

  it('uses Literature for Senior students even when no exam results exist yet', () => {
    expect(
      getReportCardSubjects({ id: 'B01', name: 'Test', category: 'Senior', group_id: 'B' }, [])
    ).toEqual(['Literature', 'Grammar', 'Creative', 'Passage', 'Vocabulary']);
  });

  it('uses Olympiad for Junior students even when no exam results exist yet', () => {
    expect(
      getReportCardSubjects({ id: 'C01', name: 'Test', category: 'Junior', group_id: 'C' }, [])
    ).toEqual(['Olympiad', 'Grammar', 'Creative', 'Passage', 'Vocabulary']);
  });

  it('prefers Literature if saved marks contain Literature even if student category metadata is stale', () => {
    expect(
      getReportCardSubjects(
        { id: 'D01', name: 'Test', category: 'Junior', group_id: 'D' },
        [
          {
            id: 1,
            result_period_id: 1,
            month: 'SEP',
            academic_year: '2026-27',
            status: 'Present',
            total_obtained: 80,
            total_max: 100,
            percentage: 80,
            marks: [{ subject_name: 'Literature', obtained_marks: 16, max_marks: 20 }],
          },
        ]
      )
    ).toEqual(['Literature', 'Grammar', 'Creative', 'Passage', 'Vocabulary']);
  });
});
