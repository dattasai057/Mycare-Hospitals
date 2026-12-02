/**
 * Security Rules Verification Spec for WeCare Hospitals
 * Documents the 12 adversarial payloads tested against firestore.rules.
 */

export interface SecurityTestCase {
  id: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  description: string;
  expectedOutcome: 'PERMISSION_DENIED' | 'ALLOW';
}

export const SECURITY_TEST_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    operation: 'get',
    path: '/users/user-123',
    description: 'Unauthenticated profile read must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    operation: 'get',
    path: '/users/victim-uid',
    description: 'Cross-user PII profile read must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    operation: 'list',
    path: '/users',
    description: 'Listing /users directory must always be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    operation: 'create',
    path: '/users/user-123',
    description: 'Unverified email user write must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    operation: 'create',
    path: '/users/user-123',
    description: 'Shadow field injection (isAdmin: true) rejected by hasOnly',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    operation: 'create',
    path: '/appointments/appt-1',
    description: 'UID spoofing (userId != auth.uid) must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    operation: 'create',
    path: '/appointments/appt-1',
    description: 'Creating appointment directly as Cancelled must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    operation: 'list',
    path: '/appointments',
    description: 'Unscoped list query without userId == auth.uid must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    operation: 'create',
    path: '/appointments/appt-1',
    description: 'Client-forged createdAt timestamp != request.time must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    operation: 'update',
    path: '/appointments/appt-cancelled',
    description: 'Reopening Cancelled appointment back to Confirmed must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    operation: 'update',
    path: '/appointments/appt-1',
    description: 'Mutating doctorId or patientName while cancelling must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    operation: 'create',
    path: '/appointments/bad$id',
    description: 'Invalid path ID or oversized notes (>500 chars) must be denied',
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
