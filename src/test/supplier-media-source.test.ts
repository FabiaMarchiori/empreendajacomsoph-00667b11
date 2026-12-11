import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler, { allowedMediaURL } from '../../netlify/functions/supplier-media-source';
const request = (body: object = {id:1,kind:'logo'}, authenticated=true) => new Request('https://preview.example/.netlify/functions/supplier-media-source',{method:'POST',headers:{'content-type':'application/json',...(authenticated?{authorization:'Bearer fixture.jwt.token'}:{})},body:JSON.stringify(body)});
const owner = {email:'fasilva73@hotmail.com',email_confirmed_at:'2026-01-01T00:00:00Z'};
const authorized = () => vi.fn().mockResolvedValueOnce(Response.json(owner)).mockResolvedValueOnce(Response.json(true));
const png = new Uint8Array([137,80,78,71,13,10,26,10,0]);
beforeEach(()=>vi.stubGlobal("AbortSignal",{timeout:()=>new AbortController().signal}));
afterEach(()=>vi.unstubAllGlobals());
describe('admin saved-image reader',()=>{
 it('rejects visitors before accessing any data',async()=>{const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);expect((await handler(request(undefined,false))).status).toBe(401);expect(fetcher).not.toHaveBeenCalled();});
 it('rejects ordinary members before reading supplier URLs',async()=>{const fetcher=vi.fn().mockResolvedValue(Response.json({...owner,email:'member@example.test'}));vi.stubGlobal('fetch',fetcher);expect((await handler(request())).status).toBe(403);expect(fetcher).toHaveBeenCalledTimes(1);});
 it('does not grant any other verified account access even if its admin role would pass',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json({...owner,email:'other-admin@example.test'})).mockResolvedValueOnce(Response.json(true));
  vi.stubGlobal('fetch',fetcher);
  expect((await handler(request({action:'permission',email:owner.email}))).status).toBe(403);
  expect(fetcher).toHaveBeenCalledTimes(1);
 });
 it('requires both the confirmed account and the existing admin role',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(Response.json(owner)).mockResolvedValueOnce(Response.json(false));
  vi.stubGlobal('fetch',fetcher);
  expect((await handler(request({action:'permission'}))).status).toBe(403);
  expect(fetcher).toHaveBeenCalledTimes(2);
 });
 it('rejects an unconfirmed owner account',async()=>{
  const fetcher=vi.fn().mockResolvedValue(Response.json({...owner,email_confirmed_at:null}));
  vi.stubGlobal('fetch',fetcher);
  expect((await handler(request({action:'permission'}))).status).toBe(403);
  expect(fetcher).toHaveBeenCalledTimes(1);
 });
 it('verifies the session and grants permission without fetching suppliers or exposing account data',async()=>{
  const fetcher=authorized();
  vi.stubGlobal('fetch',fetcher);
  const response=await handler(request({action:'permission'}));
  expect(response.status).toBe(204);
  expect(await response.text()).toBe('');
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(String(fetcher.mock.calls[0][0])).toMatch(/\/auth\/v1\/user$/);
  expect(fetcher.mock.calls[0][1].headers.Authorization).toBe('Bearer fixture.jwt.token');
  expect(String(fetcher.mock.calls[1][0])).toMatch(/\/rest\/v1\/rpc\/is_admin$/);
 });
 it('rejects forged origin and invalid selectors',async()=>{const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);const r=request();r.headers.set('origin','https://attacker.test');expect((await handler(r)).status).toBe(403);expect((await handler(request({id:1,kind:'other'}))).status).toBe(400);expect(fetcher).not.toHaveBeenCalled();});
 it('reads only the saved database URL, never forwards JWT to the host, and prevents redirects',async()=>{
  const fetcher=authorized().mockResolvedValueOnce(Response.json([{logo_url:'https://i.imgur.com/abc123.png'}])).mockResolvedValueOnce(new Response(png));vi.stubGlobal('fetch',fetcher);
  const result=await handler(request({id:1,kind:'logo',url:'http://127.0.0.1/private'}));expect(result.status).toBe(200);expect(result.headers.get('content-type')).toBe('image/png');expect(result.headers.get('cache-control')).toContain('no-store');
  expect(String(fetcher.mock.calls[3][0])).toBe('https://i.imgur.com/abc123.png');expect(fetcher.mock.calls[3][1].redirect).toBe('error');expect(fetcher.mock.calls[3][1].headers).not.toHaveProperty('Authorization');
 });
 it('rejects private hosts, encoded traversal, userinfo, non-project storage and active image formats',()=>{
  for(const url of ['http://i.imgur.com/a.png','https://127.0.0.1/a.png','https://i.imgur.com.attacker.test/a.png','https://user@i.imgur.com/a.png','https://i.imgur.com/a.svg','https://other.supabase.co/storage/v1/object/public/supplier-images/a.png','https://ospnuclymrxjoqwyolfn.supabase.co/storage/v1/object/public/supplier-images/%2f..%2fprivate.png'])expect(allowedMediaURL(url)).toBeNull();
  expect(allowedMediaURL('https://ospnuclymrxjoqwyolfn.supabase.co/storage/v1/object/public/supplier-images/managed/1/logo.webp')).not.toBeNull();
 });
 it('rejects malicious stored URLs without making an image request',async()=>{const fetcher=authorized().mockResolvedValueOnce(Response.json([{logo_url:'http://169.254.169.254/secret'}]));vi.stubGlobal('fetch',fetcher);expect((await handler(request())).status).toBe(422);expect(fetcher).toHaveBeenCalledTimes(3);});
 it.each(['<svg onload="bad()"/>','<html>not an image</html>'])('rejects non-raster bytes even when reported as an image: %s',async body=>{vi.stubGlobal('fetch',authorized().mockResolvedValueOnce(Response.json([{logo_url:'https://i.imgur.com/abc.png'}])).mockResolvedValueOnce(new Response(body,{headers:{'content-type':'image/png'}})));expect((await handler(request())).status).toBe(422);});
 it('rejects an oversized image before buffering its body',async()=>{vi.stubGlobal('fetch',authorized().mockResolvedValueOnce(Response.json([{mockup_url:'https://i.imgur.com/abc.png'}])).mockResolvedValueOnce(new Response(png,{headers:{'content-length':String(13*1024*1024)}})));expect((await handler(request({id:1,kind:'mockup'}))).status).toBe(422);});
});
