# 운·돈 실결제·환불 통합 — 2026-12-22 KST
## 목적 및 승인
대표 요청: 실제 PayApp 연결, 결제→본편 생성→저장→재열람→전액 환불 전체 실제 검수, 기존 회원·원고·주문 보존. 실제 타로 4,900원 1건과 전액 환불 승인, 대표가 결제 수단 인증 직접 수행. 다른 주문이나 데이터를 변경하지 않는다.
## 기존 운영
Canonical Supabase saju-preview-test (xuqrvexzoykusyswdroj), existing encryption/OPENAI key unchanged; official host undonsaju.com. Prior locked deploy dpl_7vV2g9ECD5wJJtMvuimKjXUaMXNE. Base Vercel upload snapshot dpl_Ev4JVXXwBp2CWaLmetRxLerzGZ4a; actual Vercel redeploy API, no project Git integration. Source branch fix/undon-purchase-design-v2-20261221, live composer commit ad06b825c50958d37dbb681225e90904b803957c scripts/undon-live-payment-release.cjs; base includes every prior member/clock and commerce preparation patch. 
## New actual payment/refund code
- Actual account and admin refund pages and APIs, separate real refund ledger; existing preview ledger remains intact. Scope only original official host and canonical DB, owner and admin authorization; no raw provider keys in output.
- Atomic active request/claim; reject or submit actual paycancel with original provider transaction ID and full/partial amount. Persist pending outcome; definitive refund only based on existing signed provider callback updating order ledger; never auto retry ambiguous cancellation. After full refund revoke access, preserve original manuscript; account list and paid visual access reflect refunded entitlement.
- Separate sale activation from signed notification processing for previously approved real orders.
- Additive migration undon_live_refund_requests_20261222:
```sql
create table public.undon_live_refund_requests(
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.undon_orders(id) on delete restrict,
 owner_id uuid not null,
 amount integer not null check(amount>0),
 prior_refunded integer not null check(prior_refunded>=0),
 reason text not null check(char_length(reason) between 1 and 1000),
 state text not null default 'pending' check(state in ('pending','processing','submitted','confirmed','rejected','failed','needs_review')),
 note text check(note is null or char_length(note)<=1000),
 decided_by uuid,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.undon_live_refund_requests enable row level security;
revoke all on public.undon_live_refund_requests from public, anon, authenticated;
grant select,insert,update on public.undon_live_refund_requests to service_role;
create unique index undon_live_refund_one_active on public.undon_live_refund_requests(order_id) where state in ('pending','processing','submitted','needs_review');
create index undon_live_refund_owner_time on public.undon_live_refund_requests(owner_id,created_at desc);
create index undon_live_refund_order on public.undon_live_refund_requests(order_id);

```
- Existing payment setting: Preview UNDON_PAYAPP_LIVE=1, Production=0, four sensitive merchant values unchanged from prior approved scope. Checkout route itself enforces https://undonsaju.com. Never enable on the unrelated Production database. 
## Verification before actual charge
- Locked candidate dpl_8VFa5qcjGdUzdF6SYfeRAbHtRXbQ READY; TypeScript/build success, payment protocol mock full/partial/failed/wrong DB, original data/UI/engine hashes retained; DB RLS enabled, no anonymous/authenticated grants, service role only. Security advisor INFO no policies intentional.
- SQL rollback (no persistent rows) PASS duplicate request, atomic claim, no premature refund, refund notification transition, duplicate event. Real live order/refund/notification counts all 0 prior to charge.
- Previous actual member storage baseline auth_users 3 profiles 1, saved_state 6, original saved jobs 2 (completed, unlock 0). Browser observed original today + year, then generated separately labeled tarot QA first preview (three cards, consent, 4,900 KRW). Saved state 7, completed account jobs 3. Actual check identifier digest changed because extra QA job only. Existing user profile not edited, no existing rows deleted.
- Actual checkout prepared at /explore/checkout?id=7e3ddf70-00dc-49e6-bc2f-c8fcb6a7f0ce (browser local saved state). No 0-won test unlock used. Be sure amount exactly 4,900 KRW and item tarot.
- Live candidate dpl_3HbzwoV6JnU5hCPaMkmzDVeNhuFy build logs: launch=true, chargeEnabled=true, canonical=true, credentialReady=true, actual DB account jobs three complete, provider mock PASS, no actual calls in build. 
## Next step
Wait live alias and actual user payment authorization in checkout. User must type their own mobile number and complete payment method verification. After payment verify provider signed notice orders approved amount exactly 4900 and original checkout's job, generate full content, make sure stored in same account and reopen after refresh; then request and approve actual full refund only for matching QA order. Confirm signed cancellation notification & refunded_amount=4900, revoked access, original file still preserved. Check prior saved items remain accessible; clean all agent-created Chrome tabs except required payment handoff. Update record with real transaction results, not fake success. No real payment/refund has been performed at this checkpoint.

## Actual paid transaction & full refund — 2026-12-22 KST
- Sole actual QA order `a23a3d37-7ae8-47ee-9b61-bf4ccd7bde3c` / tarot / 4,900 KRW / job `wwXxS0BV_RSpu5BIRaXE1lKx7exnoax-L_CW3WGqu5g`. User personally authorized payment. Signed approved notice at 11:34:19.934; supplied at 11:34:48.050.
- Real paid manuscript 6 chapters, UI count 4,052 chars, automatic account shelf storage / reopen / refresh PASS. Comparing original and reread visible manuscript lines shows exact equality; no regeneration required. **FAIL:** initial card strip (Temperance upright, Justice reversed, Sun reversed) absent on reread despite identical text. Not repaired or recharged in this transaction; investigate saved phased visual rendering and preserve original drawn cards.
- Customer refund request submitted 11:40:04, sole exact QA order, full 4,900. Native JS confirm in Chrome could not be accepted (CDP focus timeout, no actual provider call); replaced only the native dialog with keyed in-page two-step confirmation using composer commit `1094776758c44d5b76217616ef9c0f4b6a4af59f`, script `scripts/undon-refund-inline-confirm.cjs`. Built on unchanged original base, build READY, existing engine/UX preserved, canonical member read-only check 3 users, 3 completed jobs, 1 unlocked, 0 DB writes/provider calls during build. Both official and original QA alias moved from dpl_3HbzwoV6JnU5hCPaMkmzDVeNhuFy to `dpl_31B3z3moJE32HkYTWQFhCuo7W4yp`; no credentials/DB changes.
- Actual admin inline final approval 11:52:19.960, processing claim observed, signed refunded callback 11:52:25.500, refund request confirmed 11:52:26.134. Order state refunded; amount 4900; refunded_amount 4900; exactly two signed events approved and refunded. Customer page shows 전액 환불, 환불 완료; admin shows 환불 완료. No duplicate payment/refund, no other order altered.
- Post-refund old paid URL shows only free first story and explicit refund notice. Account job endpoint complete, refundRevoked=true, unlocked=false, no grant, receipt sealed, preview text 336 chars, not paid text. Account shelf shows refunded tarot free reread only; prior today and 2027 annual items still listed. Storage metadata shows refund QA encrypted .json.paid remains (75,545 bytes, last updated 11:35:03 before refund); QA grant absent; existing today and year encrypted originals remain unchanged in storage (today 43,590 bytes, year 66,081 bytes, separate historical paid 36,714 bytes and grant still present). Members 3, profiles 1, old non-live orders 1, live orders 1, refund requests 1. No original data deleted. 
- Two Chrome tabs created for this QA closed and verified 0 remaining. Other user tabs left untouched.
- Overall: real purchase→paid generation→automatic save→same-text reread→customer refund→admin approval→signed actual full refund→paid access revocation PASS; card imagery on reread FAIL. No second paid test authorized or spent. Actual card/account statement posting after provider cancellation not verified. 

## Tarot reread defect diagnosis — 2026-12-22 KST
Read actual deployed public JS from deployment dpl_31B3z3moJE32HkYTWQFhCuo7W4yp (official alias unchanged). 
- `public/undon-v2/app.js:563` designBookAll always true for tarot. `bookReader` (951–959) initially uses visualArea for all-mode. After restoring stored paragraph (restorePosition 1246), loadVisuals (1013–1021) asynchronously sets ready visual state then calls updateVisualArea (1022). The latter unconditionally chooses bookVisualArea for reader, even when all-mode is active. bookVisualArea (950) returns cardResults only for chapter zero or a chapter title matching tarot/card-related words; otherwise silently empties the visual DOM. This is a reproduced rendering defect independent of data loss and payment.
- Actual QA saved position was paragraph 25 (11:36:43 KST). The original paid encrypted object still exists, order remains refunded 4900, grant absent. Existing encrypted contents were not changed or decrypted in this check.
- Executed actual deployed designBookAll, bookVisualArea, updateVisualArea, loadVisuals, visualArea, cardArt/cardResults in local Node VM using a simulated success response containing the same observed three cards (14 Temperance upright, 11 Justice reversed, 19 Sun reversed) and representative headings, not production customer data. First chapter yields 3 original images; late chapter without card keyword yields 0; late title with card keyword yields 3; API failure at late chapter hides retry. One-line candidate making updateVisualArea select visualArea for designBookAll matches initial bookReader render: 3 images with original directions on both initial and restored late positions; retry appears on failure; free renderer and other-product chapter-mode case unchanged. 6 cases tested, asserts pass. This reproduces the defect mechanism on actual source. Exact restored real chapter heading and direct paid API response not revalidated after refund; no additional payment.
- Candidate not applied to deployed source during diagnosis (user asked 확인); no actual checkout, generation, refund or DB writes; no new Chrome tabs. Further review: openSaved final loadVisuals(record,full) can use pre-refresh receipt rather than activeRecord if a stale local receipt existed, so verify current receipt consistency in a subsequent targeted fix rather than guessing. 
