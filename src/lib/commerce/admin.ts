import {createClient} from '@supabase/supabase-js';
import {accountSession,previewOnly} from './session';
export function commerceServer(){previewOnly();const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)throw Error('ACCOUNT_STORAGE_NOT_READY');return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});}
export async function requireAdmin(){const session=await accountSession();const allowed=(process.env.UNDON_ADMIN_USER_IDS??'').split(',').filter(Boolean);if(!allowed.includes(session.user.id))throw Error('ADMIN_REQUIRED');return session;}
