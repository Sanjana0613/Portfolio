(() => {
  const contact = document.querySelector("#contact");
  const find = selector => contact.querySelector(selector);
  const email = find("#contact-email").textContent.trim();
  let feedback;
  find("#copy-email").addEventListener("click", async () => {
    const result = find("#copy-result");
    clearTimeout(feedback);
    try {
      await navigator.clipboard.writeText(email);
      result.textContent = "Email copied!";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(find("#contact-email"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      result.textContent = "Email selected. Copy to clipboard.";
    }
    feedback = setTimeout(() => result.textContent = "", 3500);
  });

  const form = find("#message-form");
  const status = find("#send-info");
  form.addEventListener("input", e => e.target.setCustomValidity(""));
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    for (const key of ["name","email","phone","message"]) {
      fields[key] = fields[key].trim();
      if (key !== "phone" && !fields[key]) {
        form.elements.namedItem(key).setCustomValidity("Please enter a value.");
        form.reportValidity();
        return;
      }
    }
    const body = [fields.message,"",fields.name,fields.email,fields.phone].join("\n");
    const draft = "mailto:"+email+"?subject=Portfolio%20inquiry&body="+encodeURIComponent(body);
    const submit = form.querySelector("button");
    if (fields._honey || submit.disabled) return;
    submit.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch("https://formsubmit.co/ajax/"+email,{
        method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},
        body:JSON.stringify(fields),signal:AbortSignal.timeout(18000)
      });
      const reply = await response.json();
      if(!response.ok || String(reply.success)!=="true" || /activat|confirm your email/i.test(reply.message||"")) throw new Error("Not confirmed");
      status.textContent = "Thanks! Your message was submitted.";
      form.reset();
    } catch {
      status.textContent = "Submission unconfirmed. ";
      const fallback = document.createElement("a");
      fallback.href = draft;
      fallback.textContent = "Send via your email app instead.";
      status.append(fallback);
    } finally {
      submit.disabled = false;
    }
  });

  // Local retrieval assistant. Each example labels a possible visitor question.
  // Only the curated reply and its optional portfolio link are returned.
  const topics = {
    hello: ["hi|hello|hey|good morning|what can you do|help",
      "Hi! I’m Sanjana’s portfolio assistant. Ask me about her projects, internships, education or skills."],
    name: ["name|full name|what is your name|who is this",
      "Her full name is Sanjana Maity.", "#about","About Sanjana"],
    campus: ["college location|where is tcet|campus address|where is her college located",
      "Thakur College of Engineering and Technology (TCET) is in Kandivali East, Mumbai, Maharashtra, India.", "#about","Education"],
    about: ["who is sanjana|about yourself|introduce yourself|your background|tell me about sanjana|who are you",
      "I’m Sanjana’s assistant. She’s a final-year Electronics and Telecommunication Engineering student in Mumbai. Her interests include data analysis, team coordination and operations.", "#about","About Sanjana"],
    education: ["college|education|university|degree|graduation|graduate|studying|major|branch|year|engineering|TCET",
      "Sanjana is in her fourth and final year of a B.E. in Electronics and Telecommunication Engineering at Thakur College of Engineering and Technology (TCET) in Kandivali East, Mumbai. She expects to graduate in 2027.", "#about","Education"],
    projects: ["projects|show me your work|portfolio projects|what did you build|project demos|what dashboards have you built",
      "Sanjana built the Blinkit Sales Dashboard to compare retail sales and Campus Router Health 360 to investigate Wi-Fi issues. She also built this portfolio using HTML, CSS and JavaScript.", "#projects","Explore projects"],
    blinkit: ["blinkit|blinkit sales dashboard|sales analysis|retail|grocery|power bi dashboard|DAX|power query|outlet filters|capstone",
      "For her Microsoft Elevate capstone, Sanjana used Power Query and DAX in Power BI to compare Blinkit sales and ratings. In the web demo, try filtering by outlet location, size or item type.", "https://sanjana0613.github.io/Blinkit-Sales-Dashboard/","Open Blinkit"],
    router: ["campus router|router health|wifi|network monitoring|campus wifi|internet connectivity|fastapi|gemini|signal issues|what did you build for campus wifi",
      "Campus Router Health 360 helps identify Wi-Fi problems. Select a router to inspect its health score, signal history and suggested fixes. The project uses Python, FastAPI and the Gemini API.", "https://campus-router-health-360.vercel.app/","Open Router Health 360"],
    internships: ["internships|experience|work history|companies|where did you work|professional experience|previous roles",
      "Sanjana has one paid remote internship at Caudal AI, where she manages contributor records and onboarding. She also completed a Power BI internship through Microsoft Elevate. Ask about either internship for details.", "#experience","View experience"],
    caudal: ["caudal|caudal ai|caudal ai internship|operational staff|operations|contributors|onboarding|paid internship",
      "Sanjana started her paid, remote internship at Caudal AI in September 2026 as a Member of Operational Staff. She sources and onboards contributors for AI data projects, keeps a large volume of contributor records and trackers up to date, and coordinates work with internal teams.", "#experience","Internship details"],
    microsoft: ["microsoft|microsoft elevate|elevate|power bi internship|unpaid internship|market research|financial reports",
      "During her February–March 2026 Microsoft Elevate internship, Sanjana used Power Query to transform data, built Power BI dashboards for financial and business performance, and prepared market research reports.", "#experience","Internship details"],
    skills: ["skills|technical skills|tools|languages|technology stack|python|sql|excel|power bi|soft skills|strengths|why hire you",
      "Sanjana works with Python, SQL, Power BI, Excel and Google Sheets. Her projects also use FastAPI, Power Query and DAX. Her internship work involved market research, communication and team coordination.", "#skills","See skills"],
    certificates: ["certificates|certifications|certified|credentials|courses|copilot|generative ai|pmkvy",
      "Her certifications cover AI–BI analysis, generative AI, AI and machine learning, Power BI for business applications and Microsoft Copilot.", "#certifications","See certificates"],
    resume: ["resume|cv|download resume","You can download Sanjana’s résumé here.", "Sanjana-Maity.pdf","View résumé"],
    github: ["github|repository|source code|repos","Sanjana’s public projects and source code are on GitHub.", "https://github.com/Sanjana0613","Visit GitHub"],
    location: ["location|where are you based|where do you live|which city|mumbai","Sanjana is based in Mumbai, Maharashtra, India."],
    contact: ["contact|email|reach you|connect|message", "You can reach Sanjana at "+email+" or use the message form above.", "#contact","Contact Sanjana"]
  };
  const direct = ["I can’t confirm that on Sanjana’s behalf. Please send her the details in the form above so she can answer directly.", "#contact","Message Sanjana"];
  const normal = text => text.toLowerCase().replace(/wi[ -]?fi/g,"wifi").replace(/résumé/g,"resume").replace(/[^a-z0-9]+/g," ").trim();
  const stop = new Set("a an the who how do did is what are you your she her me about my can could please tell more on in of for sanjana to has have with and".split(" "));
  const tokens = text => new Set(normal(text).split(" ").filter(t => t && !stop.has(t)).map(t=>t.replace(/s$/,"")));
  // Nearest example by inverse-document-frequency weighted cosine similarity.
  const examples = [], counts = new Map();
  for (const [label,[samples]] of Object.entries(topics)) {
    for (const sample of samples.split("|")) {
      const words = tokens(sample);
      examples.push({label,words,sample:normal(sample)});
      for (const word of words) counts.set(word,1+(counts.get(word)||0));
    }
  }
  const weight = word => Math.log(1+examples.length/(counts.get(word)||1)) ** 2;
  const length = words => Math.sqrt([...words].reduce((sum,w)=>sum+weight(w),0));
  let previous = "";
  function respond(question) {
    const text = normal(question);
    const answer = label => {
      previous = label;
      return topics[label].slice(1);
    };
    const college = /\b(college|clg|university|tcet|institute)\b/.test(text);
    const history = /\b(intern\w*|caudal|previous|past|worked|was|did|experience)\b/.test(text);
    if (/\b(relocat\w*|willing|move|join\w*|available|availability|notice|prefer\w*|salary|stipend|compensation|ctc|phone|mobile|whatsapp|private|gpa|marks|offer|visa|age|sponsor\w*|open to|will you|will she|would she|would you|can you work|can she work)\b/.test(text)) return direct;
    if ((college || previous === "education") && /\b(address|located|location|city|where is|where s)\b/.test(text) && !/\b(branch|year|degree)\b/.test(text)) return answer("campus");
    if (/\b(address|package|pay)\b/.test(text) || (/\bnumber\b/.test(text) && !text.includes("number of paid internship"))) return direct;
    if (/\b(how many|number of) paid internship/.test(text)) return ["Sanjana has had one paid internship, a remote role at Caudal AI.", "#experience","View experience"];
    if (/\b(microsoft|elevate|unpaid)\b/.test(text) || (history && /power bi/.test(text))) return answer("microsoft");
    if (/\b(caudal|paid|onboard\w*|sourcing|sourced|outsourc\w*|contributors?|operational|trackers?|documentation|responsibilities|duties)\b/.test(text) ||
        /\b(large|huge|volume|manage\w*|handl\w*|updat\w*|maintain\w*)\b.*\b(data|records?)\b|data.*\b(updated|current|managed|handled)\b/.test(text) ||
        (/\b(remote|wfh|work from home|virtual)\b/.test(text) && (history || previous==="caudal" || previous==="internships"))) return answer("caudal");
    if (/\b(remote|hybrid|onsite|on site|work from|work in|working in|comfortable|okay|start date)\b/.test(text)) return direct;
    if (college || /\b(branch|major|graduat\w*|degree|education|study|studies|studying|academic|course|stream)\b/.test(text) || (!history && /\byear\b/.test(text))) return answer("education");
    if (/\b(company|employer|companies|organization|organisation)\b/.test(text)) return answer("internships");
    if (/\bname\b/.test(text)) return answer("name");
    if (/^(tell me more|what else|more details)$/.test(text) && previous==="caudal") return ["Her work includes researching contributors for AI data projects, updating onboarding status and documenting progress so internal teams can coordinate assignments.", "#experience","View experience"];
    if (/\bintern\w*\b/.test(text)) return answer("internships");
    if (/^(tell me more|what else|more details|what tools did you use|what tech stack)$/i.test(text) && ["router","blinkit"].includes(previous)) {
      return previous === "router" ? ["The frontend uses React, Vite and Recharts. FastAPI and pandas handle the router data in Python.", "https://github.com/Sanjana0613/Campus-Router-Health-360","View repository"] : ["The web dashboard uses the cleaned dataset from the Power BI report. Its KPI calculations follow the report’s DAX measures.", "https://github.com/Sanjana0613/Blinkit-Sales-Dashboard","View repository"];
    }
    const words = tokens(text);
    let best = .43, label = "";
    for (const example of examples) {
      if (example.sample === text) {label=example.label;break;}
      let dot=0;
      for (const w of example.words) if(words.has(w)) dot+=weight(w);
      const score = dot/(length(words)*length(example.words)||1);
      if (score>best) {label=example.label;best=score;}
    }
    previous=label;
    return label ? topics[label].slice(1) : direct;
  }

  const chat = find("#answers");
  const input = find("#question");
  const clear = find("#clear-chat");
  const eyes = find(".eyes");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let pointer = null;
  let gazeFrame = 0;
  function updateGaze() {
    gazeFrame = 0;
    const bounds = eyes.getBoundingClientRect();
    if (bounds.top > window.innerHeight || bounds.bottom < 0) return;
    let target = pointer;
    if (document.activeElement === input && input.value.length) {
      const box = input.getBoundingClientRect();
      target = {x:box.left + Math.min(box.width - 12, 12 + input.selectionStart * 8), y:box.top + box.height / 2};
    }
    const dx = target ? target.x - bounds.left - bounds.width / 2 : 0;
    const dy = target ? target.y - bounds.top - bounds.height / 2 : 0;
    const distance = Math.max(36, Math.hypot(dx,dy));
    eyes.style.setProperty("--eye-x", (motion.matches ? 0 : 3.9 * dx / distance) + "px");
    eyes.style.setProperty("--eye-y", (motion.matches ? 0 : 6.4 * dy / distance) + "px");
  }
  function scheduleGaze() {
    if (!gazeFrame) gazeFrame = requestAnimationFrame(updateGaze);
  }
  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    pointer = {x:event.clientX, y:event.clientY};
    if (document.activeElement !== input || !input.value) scheduleGaze();
  }, {passive:true});
  document.documentElement.addEventListener("pointerleave", () => {
    pointer = null;
    scheduleGaze();
  });
  for (const event of ["input","focus","blur","selectionchange"]) input.addEventListener(event,scheduleGaze);
  window.addEventListener("resize", scheduleGaze);
  window.addEventListener("scroll", scheduleGaze, {passive:true});
  motion.addEventListener("change", scheduleGaze);

  function ask(value) {
    const question=value.trim();
    if(!question) return;
    const [answer,url,caption]=respond(question);
    const visitor=document.createElement("p");
    visitor.className="visitor";
    visitor.textContent=question;
    const reply=document.createElement("p");
    reply.textContent=answer;
    if(url){
      const link=document.createElement("a");
      link.href=url;
      link.textContent=caption+" ↗";
      if(!url.startsWith("#")){link.target="_blank";link.rel="noopener noreferrer";}
      reply.append(link);
    }
    clear.hidden=chat.hidden=false;
    chat.append(visitor,reply);
    while(chat.childElementCount>20) chat.firstElementChild.remove();
    chat.scrollTop=chat.scrollHeight;
    if(chat.getBoundingClientRect().bottom>innerHeight) chat.scrollIntoView({block:"nearest"});
    scheduleGaze();
  }
  find("#ask-form").addEventListener("submit",event=>{
    event.preventDefault();
    ask(input.value);
    input.value="";
  });
  for(const button of contact.querySelectorAll(".ask-prompts button")) button.addEventListener("click",()=>ask(button.textContent));
  clear.addEventListener("click",()=>{
    previous="";
    chat.replaceChildren();
    chat.hidden=clear.hidden=true;
    input.value="";
    input.focus({preventScroll:true});
    scheduleGaze();
  });
})();
