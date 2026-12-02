# WeCare Hospitals Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId` and `data.uid == request.auth.uid`.
2. **PII Isolation**: User profile documents contain PII (`email`, `phone`, `fullName`) and must never be listable (`allow list: if false`) or readable by other users.
3. **Appointment Ownership**: An `Appointment` document at `/appointments/{appointmentId}` must contain `userId == request.auth.uid` on creation, and `userId` is immutable thereafter. List queries are strictly bounded by `resource.data.userId == request.auth.uid`.
4. **Immutable Audit Trail for Patients & Admin Lifecycle Control**: Regular patients cannot delete appointments (`delete` denied for non-admins) and can only cancel their own `'Confirmed'` bookings (`status: 'Cancelled'`). Verified administrators (`dattsai12345@gmail.com`) may update status/schedule or delete appointments.
5. **Server Timestamp Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
6. **Strict Schema Boundaries**: Both `UserProfile` and `Appointment` enforce `hasAll` + `hasOnly` key allowlists, type checks, enum checks, regex ID checks, and `.size()` bounds on every string.

## 2. The "Dirty Dozen" Adversarial Payloads (All Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Profile Read**: `GET /users/user-123` with `auth = null`.
2. **Cross-User Profile Read (PII Leak)**: `GET /users/victim-uid` signed in as `attacker-uid`.
3. **User Directory Enumeration**: `LIST /users` signed in as any user.
4. **Unverified Email Write**: `CREATE /users/user-123` with `auth.uid == 'user-123'` and `auth.token.email_verified == false`.
5. **Shadow Field Injection on Profile**: `CREATE /users/user-123` including extra field `isAdmin: true`.
6. **UID Spoofing on Appointment Create**: `CREATE /appointments/appt-1` with `userId: 'victim-uid'` while signed in as `attacker-uid`.
7. **Appointment Status Shortcutting**: `CREATE /appointments/appt-1` with initial `status: 'Cancelled'`.
8. **Blanket Appointment List Query**: `LIST /appointments` without `where('userId', '==', auth.uid)`.
9. **Client-Forged Timestamp**: `CREATE /appointments/appt-1` with `createdAt` set to a past client timestamp instead of `request.time`.
10. **Terminal State Reopening**: `UPDATE /appointments/appt-cancelled` attempting to change `status` from `'Cancelled'` back to `'Confirmed'`.
11. **Unauthorized Field Mutation on Cancel**: `UPDATE /appointments/appt-1` changing `doctorId` or `patientName` alongside `status: 'Cancelled'`.
12. **Resource Poisoning / Invalid Path ID**: `CREATE /appointments/bad$id_with_spaces` or `notes` exceeding 500 characters.
