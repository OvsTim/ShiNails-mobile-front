# First Tab Booking QA Checklist (Extended)

This checklist covers the migrated create flow for the first tab only:
- Path A: `Services -> Masters -> Date/Time -> Location -> Confirm`
- Path B: `Masters -> Services -> Date/Time -> Location -> Confirm`

---

## 0) Pre-Flight Setup

- [ ] Build installs and app starts without runtime crash.
- [ ] You are logged in with a valid user profile.
- [ ] Network is stable (Wi-Fi/mobile) for baseline pass.
- [ ] Debug logs / network inspector is enabled.
- [ ] Previous booking state is cleared before first run.
- [ ] Test account has enough data (categories, services, masters).
- [ ] Timezone on device is known and fixed for all checks.

---

## 1) API Contract Coverage Matrix (What must be present)

| Stage | Endpoint | Must verify |
| --- | --- | --- |
| Dashboard/bootstrap | `GET /api/v1/dashboard` | Main data loads, no stale first-tab data |
| Categories list | `GET /api/v1/services/categories` | Categories are non-empty and ordered consistently |
| Services by category | `GET /api/v1/services?categoryId={id}` | Correct category filter, no cross-category bleed |
| Masters by category | `GET /api/v1/masters/category/{categoryId}` | Used in masters-catalog mode |
| Specialists by services | `POST /api/v1/booking/specialists` | Sends `serviceIds`, sends `appointmentDate`, sends `appointmentId` when edit-like context exists |
| Services by selected masters | `POST /api/v1/booking/get-masters-services` | Uses selected `masterIds`, no unrelated services |
| Slots by date | `POST /api/v1/booking/masters/get-time-by-date` | Sends `{ date, pairs[] }` aligned with selected services/masters |
| Pre-order validation | `POST /api/v1/booking/pre-order` | Uses normalized date + pairs + address |
| Confirm order | `POST /api/v1/booking/order` | Uses normalized date + pairs + payment data |

---

## 2) Path A: Services -> Masters -> Date/Time

### 2.1 Services screen behavior
- [ ] Services screen opens from first tab.
- [ ] Category chips are visible in services-first mode.
- [ ] Switching category reloads services correctly.
- [ ] Already-selected services remain visually selected.
- [ ] Main button hidden when no service selected.
- [ ] Main button appears after selecting first service.
- [ ] Main button label/intent is consistent (single primary action).

### 2.2 Services -> Masters transition
- [ ] Pressing primary action from services opens masters selection.
- [ ] Selected services are preserved after transition.
- [ ] No unexpected reset of selected services when returning back.

### 2.3 Masters selection behavior
- [ ] Masters list loads for selected services.
- [ ] Master unavailable for service cannot produce invalid assignment.
- [ ] Wrong master case shows warning modal.
- [ ] Continue appears only when assignment is complete.
- [ ] Single-master-for-many-services scenario works.
- [ ] Multi-master-for-multi-services scenario works.

### 2.4 Masters -> Date/Time transition
- [ ] Continue goes to Date/Time when date missing.
- [ ] If date already exists, flow respects expected routing.

### 2.5 Date/Time behavior
- [ ] Slot request is sent with aligned `pairs`.
- [ ] Slot list is shown when API returns times.
- [ ] Empty slots state is handled without crash.
- [ ] Selected slot persists while staying on screen.
- [ ] On continue, selected datetime is saved globally and into slots.

### 2.6 Date/Time -> Location -> Confirm
- [ ] Continue from Date/Time opens Location.
- [ ] Continue from Location triggers pre-order validation.
- [ ] Confirm screen opens with consistent service/master/date data.
- [ ] Confirm call succeeds without payload mismatch errors.

---

## 3) Path B: Masters -> Services -> Date/Time

### 3.1 Entry points to masters-first
- [ ] Entry from main top masters card works.
- [ ] Entry from master details works.
- [ ] Entry from all masters screen works.

### 3.2 Masters catalog behavior
- [ ] Category chips are visible in catalog mode.
- [ ] If no category set, first category is auto-selected.
- [ ] Switching category reloads masters list.
- [ ] Master toggle selection works reliably (on/off).
- [ ] `Next` appears after selecting at least one master.

### 3.3 Masters -> Services transition
- [ ] Pressing `Next` opens services filtered by selected masters.
- [ ] Services list only includes allowed services.
- [ ] Category chips are hidden in master-first services mode.
- [ ] Service selection state is stable on back/forward navigation.

### 3.4 Services -> Date/Time transition
- [ ] Primary action routes to Date/Time directly in master-first mode.
- [ ] Date/Time slot request contains pairs aligned to chosen masters/services.
- [ ] Continue from Date/Time routes to Location.

### 3.5 Location -> Confirm
- [ ] Pre-order uses current selection, no stale master/service mapping.
- [ ] Confirm shows expected values and submits successfully.

---

## 4) Navigation / Backstack / State Retention

- [ ] Back from Masters to Services keeps selected services.
- [ ] Back from Date/Time to Masters keeps selected masters/slots.
- [ ] Back from Location to Date/Time keeps selected date/time.
- [ ] Opening first tab does not unexpectedly wipe in-progress create flow.
- [ ] Restarting flow explicitly still clears old state correctly.
- [ ] Re-entering the same screen does not duplicate slots.
- [ ] Deep chain back navigation never lands in broken state.

---

## 5) Slot/Pairs/Data Invariants

- [ ] For each selected service there is a valid specialist before slot request.
- [ ] `pairs.length` equals selected services count when expected.
- [ ] Every pair has finite `serviceId` and `masterId`.
- [ ] Date used for slot request is in `YYYY-MM-DD`.
- [ ] Saved `appointmentDate` has valid ISO format.
- [ ] When one specialist handles many services, expansion to all services is correct.
- [ ] When multiple specialists selected, per-service mapping is correct.
- [ ] Slot normalization handles both numeric and string responses.
- [ ] UI consumes normalized `HH:mm` consistently.

---

## 6) Error and Negative Testing

### 6.1 API failures by step
- [ ] Categories request 4xx/5xx: UI degrades gracefully.
- [ ] Services request 4xx/5xx: empty/error state is usable.
- [ ] Masters request 4xx/5xx: no crash, retry path exists.
- [ ] Masters-services request 4xx/5xx: no stale data leak.
- [ ] Slots request 4xx/5xx: no crash, selection can be retried.
- [ ] Pre-order error shows understandable feedback.
- [ ] Confirm error preserves selection for retry.

### 6.2 Empty payloads
- [ ] Empty categories list.
- [ ] Empty services for category.
- [ ] Empty masters for category.
- [ ] Empty services for selected masters.
- [ ] Empty slots for selected date/pairs.

### 6.3 Validation cases
- [ ] Continue blocked when no services.
- [ ] Continue blocked when services exist but masters incomplete.
- [ ] Continue blocked when date/time not selected.

---

## 7) UX and Visual Consistency

- [ ] Button labels are always semantically correct (`Next`/`Continue` intent).
- [ ] Only one primary bottom button is visible at any time.
- [ ] Category chips selected state is visually obvious.
- [ ] Service/master selected state is visually obvious.
- [ ] Loading indicators are shown during fetches.
- [ ] No flicker or layout jumps on navigation.
- [ ] Empty states have meaningful text.
- [ ] Wrong-master modal can be dismissed and flow continues.

---

## 8) Performance / Stability

- [ ] Fast repeated taps on service cards do not break state.
- [ ] Fast repeated taps on master cards do not duplicate invalid slots.
- [ ] Fast next/back navigation does not create race-condition UI.
- [ ] Memory usage remains stable after several complete runs.
- [ ] No severe JS warnings in logs during normal flow.

---

## 9) Localization / Time / Formatting

- [ ] Works with `lang=en` and `lang=ar` (if available).
- [ ] Date/time labels are readable and not clipped.
- [ ] Slot values preserve expected local-time interpretation.
- [ ] No mixed language placeholders in the same screen.

---

## 10) Regression Around First Tab

- [ ] Main tab still loads recommendations/categories/masters.
- [ ] Starting booking from recommended services still works.
- [ ] Starting booking from master card still works.
- [ ] Gift-card service selection path is unaffected.
- [ ] Non-booking tab navigation still behaves as before.

---

## 11) Suggested Test Runs (Minimum)

- [ ] Run 1: Path A, one service + one master.
- [ ] Run 2: Path A, multiple services + one master.
- [ ] Run 3: Path A, multiple services + multiple masters.
- [ ] Run 4: Path B, one master + one service.
- [ ] Run 5: Path B, multiple masters + multiple services.
- [ ] Run 6: Path B, with category auto-fallback (no explicit category).
- [ ] Run 7: Network failure in slots request.
- [ ] Run 8: Network failure in pre-order/confirm.

---

## 12) Bug Report Template (for each failed check)

- [ ] Flow path (`A` or `B`):
- [ ] Device / OS:
- [ ] User account:
- [ ] Step number:
- [ ] Expected behavior:
- [ ] Actual behavior:
- [ ] Request URL + payload:
- [ ] Response status + body:
- [ ] Repro rate:
- [ ] Screenshots / video:
