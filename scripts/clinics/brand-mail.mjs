import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";

const brands = JSON.parse(readFileSync(new globalThis.URL("../../lib/clinic-brands.json",import.meta.url),"utf8"));
const escape = text => text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

export function brandMail({slug,name,title,url,token}) {
  const b = Object.hasOwn(brands,slug) ? brands[slug] : brands.default;
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <rect width="48" height="48" rx="11" fill="${b.ink}"/>
    <path d="${b.mark}" fill="${b.accent}"/><path d="${b.detail}" fill="white"/></svg>`;
  const src = "data:image/svg+xml;base64,"+Buffer.from(logo).toString("base64");
  const hint = "Valido per 10 minuti. Non condividerlo.";
  return {
    Subject:name+" · "+title,
    Text:[name,title,url,"Codice: "+token,hint,"Powered by RE.HAB"].join("\n"),
    HTML:`<!doctype html><html lang="it"><body style="margin:0;padding:16px;background:${b.tint};color:${b.ink};font:16px/1.5 Arial,sans-serif">
      <div style="max-width:460px;margin:auto;background:white;border-radius:6px;padding:24px">
        <img src="${src}" width="48" height="48" alt="" style="vertical-align:middle">
        <strong style="font-size:19px;vertical-align:middle">${escape(name)}</strong>
        <h1 style="font-size:24px">${title}</h1>
        <p>Inserisci questo codice nella pagina della clinica.</p>
        <div style="background:${b.ink};color:white;padding:14px;text-align:center;border-radius:6px;font-size:26px;letter-spacing:3px">${token}</div>
        <p>${hint}</p>
        <a style="display:inline-block;background:${b.action};color:white;padding:12px 18px;border-radius:6px;text-decoration:none" href="${escape(url)}">Apri la pagina della clinica</a>
        <p style="font-size:13px;margin:24px 0 0">Powered by <strong>RE.HAB</strong></p>
      </div></body></html>`,
  };
}
