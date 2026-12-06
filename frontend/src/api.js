import axios from "axios";
export const api=axios.create({baseURL:"/api/v1",withCredentials:true,timeout:40000});
let token=null;
export const setToken=t=>{token=t};
api.interceptors.request.use(c=>{if(token)c.headers.Authorization="Bearer "+token;return c});
export const get=async p=>(await api.get(p)).data.data;
export const post=async(p,b)=>(await api.post(p,b)).data.data;
export const patch=async(p,b)=>(await api.patch(p,b)).data.data;
export const put=async(p,b)=>(await api.put(p,b)).data.data;
export const message=e=>e.response?.data?.error?.message||e.message||"Operation failed";
let refreshPromise;
export function refresh(){if(!refreshPromise)refreshPromise=post("/auth/refresh",{}).then(r=>{setToken(r.accessToken);return r}).finally(()=>{refreshPromise=null});return refreshPromise;}
api.interceptors.response.use(r=>r,async e=>{const c=e.config;if(e.response?.status===401&&c&&!c._retry&&!c.url.startsWith("/auth/")){c._retry=true;await refresh();return api(c)}throw e});
