/** Remove account-scoped browser copies after logout/deletion; server originals remain. */
export function clearBrowserAccount(){
 for(const key of ['undon-r37-readings','undon-v2-positions','undon-account-owner','undon-v18-active-v1'])localStorage.removeItem(key);
 for(const key of Object.keys(localStorage))if(key.startsWith('undon-live-'))localStorage.removeItem(key);
 for(const key of ['undon-v2-drafts','undon-v2-pending'])sessionStorage.removeItem(key);
 sessionStorage.removeItem('undon-login-photo-key');indexedDB.deleteDatabase('undon-login-photo-transfer');
}
