# Progress Sync

IndexedDB remains the local source of saved work. Firebase Firestore provides
cross-device recovery; it does not replace the local database.

## Family Workflow

On the learner's device, select the intended profile and open Progress. Use
Sync now and wait for Cloud copy confirmed. Check Latest learning activity in
cloud separately from Last cloud confirmation: a recent sync can contain old
work. Open the same profile on the parent's device and sync before reviewing
the hidden admin reports. No login is required for normal student use.

Automatic sync follows saved answers and submissions, startup, reconnect,
window focus, and each visible minute. Failed work remains local; retries back
off from two seconds to one minute. Pending receipts survive browser restarts.
Browsers cannot sync while closed. Sync now is also available for the selected
profile inside hidden admin.

## Subject Coverage

Math, Science, and Spanish use the same student-scoped answer, attempt, progress,
and sync pipeline. No separate subject sync switch is needed. Completed tests
carry scores, submitted responses, and any recorded answer-change history;
unfinished tests carry saved answers and the current question. Older work without
answer history remains unavailable for first-answer analysis, not inferred.

On the parent's device, select the same student profile and use Sync now before
reviewing Progress or the hidden admin daily/weekly reports. Those reports group
activity by subject within their date windows; an absent daily section can mean
no activity today, not lost historical work. Progress shows attempt counts,
latest/best scores, and last-attempt dates across courses. Select a concept name
to open its attempt history and a completed attempt to inspect its results.
Open hidden admin with five clicks on the School Prep Assistant title, choose
the learner in the report selector, and review the daily or weekly subject groups.

The cross-subject tracking regression uses real Math, Science, and Spanish banks
with isolated local stores and a simulated cloud. It checks offline retention,
second-device recovery, answer history, unfinished work, subject reporting, and
student isolation. It does not claim that a particular learner device has synced;
verify Cloud copy confirmed and Latest learning activity in cloud on that device.

## Preservation Guarantees

- Merge sessions and attempts by their stable student-scoped IDs, not by replacing
  the entire local database. Local session updates use atomic transactions.
- Firestore writes merge against the current server copy in a transaction.
- Require a server read-back containing outgoing work before showing confirmation.
- Keep missing answer history unavailable. Divergent first-response histories
  are not counted as a reliable first answer in Understanding Checks.
- Store cloud snapshots as gzip/base64 to reduce single-document size pressure.
  Read legacy raw snapshots too. If an old client appends a raw snapshot, merge
  its unique work on the next sync. Older clients cannot read the compressed
  copy: refresh all devices when releasing this change. Above the size guard,
  show an explicit backup-needed error rather than claiming success.
- Deleted profile IDs are durable roster tombstones. Other devices hide those
  profiles without erasing their local work, preserving a recovery option.
  Explicit deletion on the initiating device retains the existing confirmation
  and local deletion behavior. Offline deletion intent is retried later.

## Release Gates

Run npm test and npm run build. npm run deploy enforces both again. Publish
Firestore rules with the project owner's authorized Firebase account:

```sh
firebase deploy --only firestore:rules --project school-prep-assistant --account rhiren@gmail.com
```

Rules prevent older browsers from erasing tombstones or recreating deleted
profile/progress documents. Existing unauthenticated access remains unchanged;
these rules are deletion consistency protections, not authentication.

Regression coverage includes unique-work merging, cross-student rejection,
submitted-session preservation, rapid edits, offline retry, failed confirmation,
profile switching, compression, offline deletion, remote deletion filtering,
manual sync, and reconnect/focus triggers. Keep all of these gates active.
