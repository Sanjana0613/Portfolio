const { put } = require("@vercel/blob");
const site = "https://sanjanamaity.vercel.app";
const inbox = "https://vercel.com/maitysanjana061105-5504s-projects/sanjana-portfolio/stores/blob/store_NUOxSUYPdaaNl2dT/manage-blobs";

// Best-effort throttle per warm instance. No IP addresses in chat files.
const counts = new Map();
let minute = 0;
function limited(req) {
  const now = Math.floor(Date.now()/60000);
  if (minute !== now) { counts.clear(); minute = now; }
  const key = req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress;
  const count = (counts.get(key) || 0) + 1;
  counts.set(key,count);
  return count > 20;
}

async function notify(id) {
  try {
    const response = await fetch("https://formsubmit.co/ajax/maitysanjana061105@gmail.com",{
      method:"POST", signal:AbortSignal.timeout(6000),
      headers:{Accept:"application/json","Content-Type":"application/json",Referer:site+"/",Origin:site},
      body:JSON.stringify({
        _subject:"New shared Ask Sanjana chat",
        message:"A visitor shared a question. Sign in to Vercel and open the chats folder, then "+id+".\n"+inbox
      })
    });
    const result = await response.json();
    return response.ok && String(result.success)==="true" && !/activat|confirm/i.test(result.message || "");
  } catch { return false; }
}

module.exports = async (req,res) => {
  res.setHeader("Cache-Control","no-store");
  const fail = code => res.status(code).json({saved:false});
  if (req.method !== "POST") return fail(405);
  if (req.headers.origin !== site) return fail(403);
  if (!/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) return fail(415);
  if (Number(req.headers["content-length"]) > 4096) return fail(413);
  if (limited(req)) return fail(429);
  let data;
  try {
    data = req.body;
    if (Buffer.isBuffer(data) || typeof data === "string") data = JSON.parse(data.toString());
  } catch { return fail(400); }
  const {id,name,email,question,sequence,consent} = data || {};
  const valid = (s,max) => typeof s==="string" && s.trim() && s.length<=max && !/[\x00-\x1f]/.test(s);
  if (consent !== true || !valid(id,36) || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
    || !Number.isInteger(sequence) || sequence < 1 || sequence > 999999
    || !valid(name,60) || !valid(question,360)
    || (email !== "" && (!valid(email,254) || !/^[^\s@]+@[^\s@]+$/.test(email)))) return fail(400);
  const record = {submittedAt:new Date().toISOString(),sequence,name,email:email || null,question,consent};
  try {
    await put("chats/"+id+"/"+String(sequence).padStart(6,"0")+".json",JSON.stringify(record,null,2),
      {access:"private",contentType:"application/json",ttlDays:30,addRandomSuffix:true});
  } catch { return fail(503); }
  const notified = sequence === 1 ? await notify(id) : undefined;
  return res.status(201).json({saved:true,notified});
};
