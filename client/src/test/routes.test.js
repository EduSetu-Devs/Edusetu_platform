import { describe, it, expect } from 'vitest';
import { routeToView, viewToPath, ROLE_HOME_VIEW } from '../router/routes';

describe('Router registry (SRP & OCP)', () => {
  it('resolves exact static routes', () => {
    expect(routeToView('/login')).toEqual({ view: 'login', adminTab: 'overview' });
    expect(routeToView('/register')).toEqual({ view: 'register', adminTab: 'overview' });
    expect(routeToView('/student/ai')).toEqual({ view: 'student-ai', adminTab: 'overview' });
  });

  it('resolves parameterized tutor, classroom, and admin tab routes', () => {
    expect(routeToView('/tutor/42')).toEqual({ view: 'tutor-detail', tutorId: '42', adminTab: 'overview' });
    expect(routeToView('/classroom/99')).toEqual({ view: 'online-classroom', sessionId: '99', adminTab: 'overview' });
    expect(routeToView('/admin/students')).toEqual({ view: 'admin-dashboard', adminTab: 'students' });
  });

  it('maps every role to its home dashboard view', () => {
    expect(ROLE_HOME_VIEW.student).toBe('student-dashboard');
    expect(ROLE_HOME_VIEW.teacher).toBe('teacher-dashboard');
    expect(ROLE_HOME_VIEW.parent).toBe('parent-dashboard');
    expect(ROLE_HOME_VIEW.admin).toBe('admin-dashboard');
    expect(viewToPath[ROLE_HOME_VIEW.student]).toBe('/student');
  });
});
