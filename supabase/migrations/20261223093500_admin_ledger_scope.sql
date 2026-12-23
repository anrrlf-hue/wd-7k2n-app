CREATE OR REPLACE FUNCTION public.undon_overview_v1(p_days integer DEFAULT 7)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with bounds as (
 select ((date_trunc('day',now() at time zone 'Asia/Seoul') - ((case when p_days in (1,7,30) then p_days else 7 end)-1)*interval '1 day') at time zone 'Asia/Seoul') as since,
 (date_trunc('day',now() at time zone 'Asia/Seoul') + interval '1 day') at time zone 'Asia/Seoul' as until
), ev as (
 select e.* from public.undon_events e,bounds b where e.created_at>=b.since and e.created_at<b.until and e.public_site is true and left(coalesce(e.campaign_key,''),3) <> 'qa_' and not exists(select 1 from public.undon_internal_analytics_visitors iv where iv.visitor_id=e.visitor_id) and (e.event <> 'visit' or e.customer_visit is true)
), all_ord as (
 select o.*,exists(select 1 from public.undon_internal_analytics_owners ia where ia.owner_id=o.owner_id) as is_internal from public.undon_orders o,bounds b where o.created_at>=b.since and o.created_at<b.until
), ord as (
 select o.* from public.undon_orders o,bounds b where o.created_at>=b.since and o.created_at<b.until and o.mode='live' and not exists(select 1 from public.undon_internal_analytics_owners ia where ia.owner_id=o.owner_id)
), all_use_rows as (
 select u.* from public.undon_usage u,bounds b where u.created_at>=b.since and u.created_at<b.until
), use_rows as (
 select u.* from public.undon_usage u,bounds b where u.created_at>=b.since and u.created_at<b.until and exists (select 1 from public.undon_job_attribution ja where ja.job_id=u.job_id and not exists(select 1 from public.undon_internal_analytics_owners ia where ia.owner_id=ja.owner_id) and not exists(select 1 from public.undon_internal_analytics_visitors iv where iv.visitor_id=ja.visitor_id) and left(coalesce(ja.campaign_key,''),3)<>'qa_')
), stages as (
 select event,count(*) as events,count(distinct visitor_id) as visitors,count(*) filter(where visitor_id is null) as unidentified from ev group by event
), first_visits as (
 select distinct on (visitor_id) visitor_id,channel from ev where event='visit' and visitor_id is not null order by visitor_id,created_at,id
), channel_counts as (
 select channel,count(*) as visits,count(distinct visitor_id) as browsers from ev where event='visit' group by channel
), product_counts as (
 select product,count(*) filter(where event='product') as views,count(*) filter(where event='preview_ready') as free_ready,count(*) filter(where event='checkout') as checkout from ev where product is not null group by product
), product_orders as (
 select product,count(*) filter(where mode='live' and state in ('approved','partially_refunded','refunded')) as paid_orders,coalesce(sum(amount-refunded_amount) filter(where mode='live' and state in ('approved','partially_refunded','refunded')),0) as net_krw from all_ord group by product
), products as (
 select coalesce(e.product,o.product) as product,coalesce(e.views,0) as views,coalesce(e.free_ready,0) as free_ready,coalesce(e.checkout,0) as checkout,coalesce(o.paid_orders,0) as paid_orders,coalesce(o.net_krw,0) as net_krw from product_counts e full join product_orders o on e.product=o.product
), daily as (
 select (created_at at time zone 'Asia/Seoul')::date as date,count(*) as views,count(distinct visitor_id) as browsers from ev where event='visit' group by 1
)
select jsonb_build_object(
 'since',(select since from bounds),'until',(select until from bounds),
 'visits',(select count(*) from ev where event='visit'),
 'visitors',(select count(distinct visitor_id) from ev where event='visit'),
 'unknownVisits',(select count(*) from ev where event='visit' and visitor_id is null), 'legacyVisits',(select count(*) from public.undon_events e,bounds b where e.created_at>=b.since and e.created_at<b.until and e.event='visit' and e.public_site is null), 'otherPreviewVisits',(select count(*) from public.undon_events e,bounds b where e.created_at>=b.since and e.created_at<b.until and e.event='visit' and e.public_site is false),
 'stages',coalesce((select jsonb_agg(to_jsonb(s) order by s.event) from stages s),'[]'::jsonb),
 'channels',coalesce((select jsonb_agg(jsonb_build_object('channel',c.channel,'visits',c.visits,'browsers',c.browsers,'firstBrowsers',(select count(*) from first_visits f where f.channel=c.channel)) order by c.visits desc) from channel_counts c),'[]'::jsonb),
 'products',coalesce((select jsonb_agg(to_jsonb(p) order by p.paid_orders desc,p.views desc,p.product) from products p),'[]'::jsonb),
 'daily',coalesce((select jsonb_agg(to_jsonb(d) order by d.date) from daily d),'[]'::jsonb),
 'orders',(select jsonb_build_object('testOrders',count(*) filter(where mode<>'live'),'liveOrders',count(*) filter(where mode='live'),'paidOrders',count(*) filter(where mode='live' and state in ('approved','partially_refunded','refunded')),'buyers',count(distinct owner_id) filter(where mode='live' and state in ('approved','partially_refunded','refunded') and not is_internal),'gross',coalesce(sum(amount) filter(where mode='live' and state in ('approved','partially_refunded','refunded')),0),'refund',coalesce(sum(refunded_amount) filter(where mode='live' and state in ('approved','partially_refunded','refunded')),0),'net',coalesce(sum(amount-refunded_amount) filter(where mode='live' and state in ('approved','partially_refunded','refunded')),0)) from all_ord),
 'usage',(select jsonb_build_object('jobs',count(*),'completed',count(*) filter(where state='complete'),'failed',count(*) filter(where state='failed'),'costKnown',count(*) filter(where cost_usd is not null),'costUnknown',count(*) filter(where cost_usd is null),'cost',sum(cost_usd),'inputTokens',coalesce(sum(input_tokens),0),'outputTokens',coalesce(sum(output_tokens),0),'avgMs',avg(elapsed_ms) filter(where state='complete')) from all_use_rows),

 'repeatBrowsers',(select count(*) from (select visitor_id from ev where event='visit' and visitor_id is not null group by visitor_id having count(*)>1) b),
 'multiDayBrowsers',(select count(*) from (select visitor_id from ev where event='visit' and visitor_id is not null group by visitor_id having count(distinct (created_at at time zone 'Asia/Seoul')::date)>1) b),
 'signupBrowsers',(select count(distinct visitor_id) from ev where event='signup'),
 'freeFunnel',(with starts as (select visitor_id,product,min(created_at) as started_at from ev where event='preview_start' and visitor_id is not null and product is not null group by 1,2), matched as (select s.*,exists(select 1 from ev r where r.event='preview_ready' and r.visitor_id=s.visitor_id and r.product=s.product and r.created_at>=s.started_at) as completed from starts s) select jsonb_build_object('startedPairs',count(*),'completedPairs',count(*) filter(where completed),'notYetCompletedPairs',count(*) filter(where not completed),'completionRatePct',round(100.0*count(*) filter(where completed)/nullif(count(*),0),2),'scope','distinct browser and product within selected period') from matched),
 'publicUsage',(select jsonb_build_object('jobs',count(*),'completed',count(*) filter(where u.state='complete'),'failed',count(*) filter(where u.state='failed'),'costKnown',count(*) filter(where u.cost_usd is not null),'costUnknown',count(*) filter(where u.cost_usd is null),'knownCost',sum(u.cost_usd)) from use_rows u where exists(select 1 from public.undon_job_attribution a where a.job_id=u.job_id and left(coalesce(a.campaign_key,''),3)<>'qa_')),
 'recentOrders',coalesce((select jsonb_agg(to_jsonb(o) order by o.created_at desc) from (select id,owner_id,product,amount,mode,state,refunded_amount,created_at,is_internal from all_ord order by created_at desc,id desc limit 50)o),'[]'::jsonb)
);
$function$
;
CREATE OR REPLACE FUNCTION public.undon_marketing_overview_v1(p_days integer DEFAULT 7)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
with bounds as (
 select (date_trunc('day',now() at time zone 'Asia/Seoul')-((case when p_days in (1,7,30) then p_days else 7 end)-1)*interval '1 day') at time zone 'Asia/Seoul' as since,
 (date_trunc('day',now() at time zone 'Asia/Seoul')+interval '1 day') at time zone 'Asia/Seoul' as until
), ev as (
 select e.* from public.undon_events e,bounds b where e.public_site is true and left(coalesce(e.campaign_key,''),3) <> 'qa_' and not exists(select 1 from public.undon_internal_analytics_visitors iv where iv.visitor_id=e.visitor_id) and (e.event <> 'visit' or e.customer_visit is true) and e.created_at>=b.since and e.created_at<b.until
), ea as (
 select coalesce(source_key,'unclassified') as source_key,channel,coalesce(medium_key,'') as medium_key,coalesce(campaign_key,'') as campaign_key,coalesce(content_key,'') as content_key,visitor_id,event
 from ev
), orders as (
 select o.owner_id,o.job_id,o.mode,o.state,o.amount,o.refunded_amount,a.visitor_id,coalesce(a.source_key,'unclassified') as source_key,coalesce(a.channel,'other') as channel,coalesce(a.medium_key,'') as medium_key,coalesce(a.campaign_key,'') as campaign_key,coalesce(a.content_key,'') as content_key
 from public.undon_orders o left join public.undon_job_attribution a on a.owner_id=o.owner_id and a.job_id=o.job_id,bounds b
 where o.created_at>=b.since and o.created_at<b.until and o.mode='live' and o.state in ('approved','partially_refunded','refunded') and not exists(select 1 from public.undon_internal_analytics_owners ia where ia.owner_id=o.owner_id) and left(coalesce(a.campaign_key,''),3)<>'qa_' and (a.visitor_id is null or not exists(select 1 from public.undon_internal_analytics_visitors iv where iv.visitor_id=a.visitor_id))
), dimensions as (
 select 'source' as level,source_key,channel,''::text as medium_key,''::text as campaign_key,''::text as content_key,visitor_id,event from ea
 union all select 'campaign',source_key,channel,medium_key,campaign_key,content_key,visitor_id,event from ea
), ed as (
 select level,source_key,channel,medium_key,campaign_key,content_key,count(distinct visitor_id) filter(where event='visit') as visitors,count(*) filter(where event='visit') as views,count(distinct visitor_id) filter(where event='product') as product_views,count(distinct visitor_id) filter(where event='preview_ready') as free_ready,count(distinct visitor_id) filter(where event='checkout') as checkout
 from dimensions group by 1,2,3,4,5,6
), odimensions as (
 select 'source' as level,source_key,channel,''::text as medium_key,''::text as campaign_key,''::text as content_key,owner_id,visitor_id,amount,refunded_amount from orders
 union all select 'campaign',source_key,channel,medium_key,campaign_key,content_key,owner_id,visitor_id,amount,refunded_amount from orders
), od as (
 select level,source_key,channel,medium_key,campaign_key,content_key,count(*) as paid_orders,count(distinct owner_id) as buyers,count(distinct o.visitor_id) filter(where exists(select 1 from dimensions d where d.event='visit' and d.visitor_id=o.visitor_id and d.level=o.level and d.source_key=o.source_key and d.channel=o.channel and d.medium_key=o.medium_key and d.campaign_key=o.campaign_key and d.content_key=o.content_key)) as converted_browsers,coalesce(sum(amount),0) as gross,coalesce(sum(refunded_amount),0) as refunds,coalesce(sum(amount-refunded_amount),0) as net
 from odimensions o group by 1,2,3,4,5,6
), combined as (
 select coalesce(ed.level,od.level) level,coalesce(ed.source_key,od.source_key) source_key,coalesce(ed.channel,od.channel) channel,coalesce(ed.medium_key,od.medium_key) medium_key,coalesce(ed.campaign_key,od.campaign_key) campaign_key,coalesce(ed.content_key,od.content_key) content_key,coalesce(ed.visitors,0) visitors,coalesce(ed.views,0) views,coalesce(ed.product_views,0) product_views,coalesce(ed.free_ready,0) free_ready,coalesce(ed.checkout,0) checkout,coalesce(od.paid_orders,0) paid_orders,coalesce(od.buyers,0) buyers,coalesce(od.converted_browsers,0) converted_browsers,coalesce(od.gross,0) gross,coalesce(od.refunds,0) refunds,coalesce(od.net,0) net
 from ed full join od using(level,source_key,channel,medium_key,campaign_key,content_key)
)
select jsonb_build_object(
 'sources',coalesce((select jsonb_agg(to_jsonb(s) order by s.visitors desc,s.source_key,s.channel) from combined s where s.level='source'),'[]'::jsonb),
 'campaigns',coalesce((select jsonb_agg(to_jsonb(s) order by s.visitors desc,s.source_key,s.campaign_key,s.content_key) from combined s where s.level='campaign' and s.campaign_key<>''),'[]'::jsonb),
 'unattributedPaidOrders',(select count(*) from orders where visitor_id is null),
 'trackedJobs',(select count(*) from public.undon_job_attribution a,bounds b where a.created_at>=b.since and a.created_at<b.until and not exists(select 1 from public.undon_internal_analytics_owners ia where ia.owner_id=a.owner_id) and not exists(select 1 from public.undon_internal_analytics_visitors iv where iv.visitor_id=a.visitor_id) and left(coalesce(a.campaign_key,''),3)<>'qa_'),
 'legacyPublicEvents',(select count(*) from ev where source_key is null)
);
$function$
;
CREATE OR REPLACE FUNCTION public.undon_admin_ledger_summary_v1()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO ''
AS $function$
with v as (
 select e.*, exists(select 1 from public.undon_internal_analytics_visitors i where i.visitor_id=e.visitor_id) or left(coalesce(e.campaign_key,''),3)='qa_' as internal
 from public.undon_events e where event='visit' and public_site is true
), o as (
 select x.*,exists(select 1 from public.undon_internal_analytics_owners i where i.owner_id=x.owner_id) as internal
 from public.undon_orders x where x.mode='live' and x.state in ('approved','partially_refunded','refunded')
)
select jsonb_build_object(
 'publicViews',(select count(*) from v),
 'customerViews',(select count(*) from v where customer_visit is true and not internal),
 'customerBrowsers',(select count(distinct visitor_id) from v where customer_visit is true and not internal),
 'internalViews',(select count(*) from v where internal),
 'unclassifiedViews',(select count(*) from v where customer_visit is not true and not internal),
 'paidOrders',(select count(*) from o),
 'gross',(select coalesce(sum(amount),0) from o),
 'refund',(select coalesce(sum(refunded_amount),0) from o),
 'net',(select coalesce(sum(amount-refunded_amount),0) from o),
 'internalPaidOrders',(select count(*) from o where internal),
 'internalGross',(select coalesce(sum(amount),0) from o where internal),
 'internalRefund',(select coalesce(sum(refunded_amount),0) from o where internal),
 'customerGross',(select coalesce(sum(amount),0) from o where not internal),
 'customerRefund',(select coalesce(sum(refunded_amount),0) from o where not internal),
 'customerPaidOrders',(select count(*) from o where not internal),
 'testOrders',(select count(*) from public.undon_orders where mode<>'live')
);
$function$;
REVOKE ALL ON FUNCTION public.undon_admin_ledger_summary_v1() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.undon_admin_ledger_summary_v1() TO service_role;