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
