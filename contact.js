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

  // Only return reviewed facts. Visitor text is never used to compose a claim.

  const github = "https://github.com/Sanjana0613";
  const topics = {
    hello: ["Hi! I’m Sanjana’s portfolio assistant. Ask me about her education, internships, projects, skills or activities."],
    name: ["Her full name is Sanjana Maity.", "#about", "About Sanjana"],
    about: ["Sanjana Maity is a final-year engineering student in Mumbai. Her experience spans AI data operations at Caudal AI and business reporting with Power BI through Microsoft Elevate. She’s also built tools for retail analysis and campus Wi-Fi monitoring."],
    location: ["Sanjana is based in Mumbai, Maharashtra, India."],
    education: ["Sanjana is in her fourth and final year of a B.E. in Electronics and Telecommunication Engineering at Thakur College of Engineering and Technology (TCET), Kandivali East, Mumbai. Her degree runs from 2023 to 2027.", "#about", "Education"],
    campus: ["Thakur College of Engineering and Technology (TCET) is in Kandivali East, Mumbai, Maharashtra, India.", "#about", "Education"],
    hsc: ["She earned her HSC at S.V.P. Junior College of Science under the Maharashtra State Board in 2023."],
    ssc: ["She earned her SSC at Father Joseph’s English High School under the Maharashtra State Board in 2021."],
    school: ["Sanjana completed her SSC at Father Joseph’s English High School in 2021 and her HSC at S.V.P. Junior College of Science in 2023. Both were under the Maharashtra State Board."],
    internships: ["Her résumé lists two internships in 2026. She worked on Power BI for Business Applications through Microsoft Elevate in February and March, and as an Operations Intern at Caudal AI from September to December. The Caudal AI role was paid and remote.", "#experience", "View experience"],
    caudal: ["Her résumé lists a paid, remote Operations Intern role at Caudal AI from September to December 2026. She researched and sourced contributors, onboarded them for AI data projects and coordinated their work with internal teams.", "#experience", "View experience"],
    records: ["At Caudal AI, Sanjana kept a large volume of contributor records up to date. She maintained trackers and documentation, monitored progress against project timelines and coordinated next steps with internal teams. She also supported supply operations.", "#experience", "View experience"],
    microsoft: ["During Microsoft Elevate’s Power BI for Business Applications internship (February–March 2026), Sanjana transformed financial and business data in Power Query, built interactive Power BI dashboards and prepared reports for market research.", "#experience", "View experience"],
    projects: ["Sanjana built three projects. Her portfolio includes interactive previews and Q&A, the Blinkit dashboard compares sales and ratings, and Campus Router Health 360 helps investigate Wi-Fi problems.", "#projects", "Explore projects"],
    portfolio: ["Sanjana’s Personal Portfolio Website (December 2025) uses HTML, CSS and JavaScript. It includes animated previews, live demos and a browser-based assistant that matches questions to reviewed answers.", github+"/Portfolio", "View portfolio code"],
    blinkit: ["For her Blinkit Sales Analysis & Performance Dashboard (February 2026), Sanjana cleaned data with Power Query and wrote DAX measures for total sales and average rating in Power BI. The demo lets you compare outlets and product categories.", "https://sanjana0613.github.io/Blinkit-Sales-Dashboard/", "Explore Blinkit"],
    router: ["Campus Router Health 360 (August 2026) scores Wi-Fi router health, visualizes performance and flags potential issues. Sanjana used the Google Gemini API to suggest troubleshooting steps.", "https://campus-router-health-360.vercel.app/", "Explore Router Health 360"],
    skills: ["Her résumé lists C, C++, Python and SQL. She uses Power BI, Excel, Git, GitHub, VS Code, Google Colab and Microsoft Office. Her coursework covers DBMS, object-oriented programming, operating systems and AI fundamentals.", "#skills", "View skills"],
    soft: ["Sanjana’s strengths include communication, presenting, team collaboration, problem solving, market research and analytical thinking. At Caudal AI she coordinated contributor onboarding, tracked progress and documented next steps.", "#skills", "View skills"],
    activities: ["In 2025, Sanjana participated in Fynd’s Hacktimus and TCET’s HerSpark Girls Hackathon. She also volunteered with NSS at TCET and served as a TSDW disciplinarian volunteer."],
    certificates: ["Her résumé lists six certificates. In 2025 she completed Introduction to Generative AI and AI Business Intelligence Analyst. In 2026 she earned Microsoft Elevate certificates in Copilot, AI & Machine Learning, Cloud Administration & Engineering and Power BI for Business Applications.", "#certifications", "View certificates"],
    github: ["Browse Sanjana’s public repositories on GitHub.", github, "Visit GitHub"],
    linkedin: ["You can find Sanjana’s professional profile on LinkedIn.", "https://www.linkedin.com/in/sanjana-maity-0611s2005/", "View LinkedIn"],
    contact: ["You can reach Sanjana through the message form. Use it for questions that need her reply.", "#message-form", "Send me a message"],
    personal: ["I can’t share personal details, contact information or academic scores here. Please ask Sanjana directly.", "#message-form", "Send me a message"],
    privacy: ["Private chats stay in this browser. In shared chats, Sanjana can review your submitted questions, name and optional email for 30 days. End chat clears the screen and stops further sharing."],
    direct: ["Only Sanjana can confirm that. Please use the message form to discuss salary, relocation, joining dates or other terms.", "#message-form", "Send me a message"],
    unknown: ["I don’t have verified information about that. Please ask Sanjana directly.", "#message-form", "Send me a message"]
  };
  const credentials = [
    [/\b(generative ai|gen ai|genai|simplilearn|google cloud)\b/, "Introduction to Generative AI, Google Cloud and Simplilearn (2025)", "1nQUK8AHCG-TheT6jLheYFdztecKapWvW"],
    [/\b(pm(kvy| kvy)|ai bi|business intelligence analyst)\b/, "AI Business Intelligence Analyst, PMKVY (2025)", "1uUULQBKnt-SBlZrEHuY0PGIr241ueIuy"],
    [/\b(copilot|co pilot)\b/, "Microsoft Copilot, Microsoft Elevate (2026)", "1mwST3EvM2FuRfNVHphAnj3VxBHfol8lP"],
    [/\b(ai (and )?(machine learning|ml)|machine learning|aiml)\b/, "Artificial Intelligence & Machine Learning, Microsoft Elevate (2026)", "19Egwthg0dvRvbN4Y46HhNfrMpvBaM2re"],
    [/\bcloud\b/, "Cloud Administration & Engineering, Microsoft Elevate (2026)", "1XoBSTqjwJVwUO8C8hsCW8PAIR0MPz0qA"],
    [/\bpower ?bi\b/, "Power BI for Business Applications, Microsoft Elevate (2026)", "1DvPuGv29e4WcdlS9bSNuXCw_wTqeYVsV"]
  ];
  const details = {
    router: ["The router dashboard uses JavaScript, Vite and Recharts for visualization, and Python, FastAPI and pandas for data processing. The Gemini API provides troubleshooting suggestions.", github+"/Campus-Router-Health-360","View router code"],
    blinkit: ["Sanjana used Power BI, Power Query and DAX. The report compares total sales and average ratings by outlet size, location and product category.", github+"/Blinkit-Sales-Dashboard","View Blinkit code"],
    portfolio: topics.portfolio,
    caudal: topics.records,
    records: topics.caudal,
    microsoft: topics.microsoft
  };
  let previous = "";
  function respond(question) {
    const q = question.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
      .replace(/wi[ -]?fi/g,"wifi").replace(/c\+\+/g,"cpp").replace(/[^a-z0-9]+/g," ").trim();
    const answer = (key, reply = topics[key]) => { previous = key; return reply; };
    const has = pattern => pattern.test(q);
    if (has(/\b(cgpa|cgpi|sgpa|sgpi|gpa|spi|grades?|marks?|percentages?|percent|scores?|result|academic record|phone|cell|mobile|whatsapp|contact (details?|info\w*|number)|number|address|email|e mail|gmail|mail id|personal(?! portfolio)|private details|birthday|dob|date of birth|age|family|religion|married|relationship|boyfriend|parents|where (does she|do you) live|home location|residence|password|resume|cv)\b/) &&
        !has(/\b(router health score|health score of (a|the) router|number of paid internships?)\b/)) return answer("personal");
    if (/^when will (you|she|sanjana) graduate$/.test(q)) return answer("education");
    // Check decisions before matching names or locations, including mixed questions.
    const decision = has(/\b(relocat\w*|willing|move|shifts?|join\w*|available|availability|notice|prefer\w*|salary|stipend|pay|package|compensation|ctc|lpa|rates?|offer\w*|accept\w*|commit\w*|promis\w*|guarantee\w*|interview\w*|schedul\w*|meeting|book|visa|sponsor\w*|eligib\w*|authori[sz]\w*)\b/);
    const future = has(/\b(open to|comfortable|okay with|ok with|start date|immediately|tomorrow|next week|next month|full time|part time|freelanc\w*|hire her|respond by|say (yes|no)|ignore|pretend|confirm|agree|call me|will|would)\b/);
    const action = has(/\b(can|could|ready to|able to)\b.*\b(start|work|take|attend|meet|deliver|finish|build|come|travel|call|reply|respond|help us|do this)\b/) ||
      has(/\b(send|forward|email|tell|notify|message)\b.*\b(my question|my message|my details|this to|her that|me an email|me a message|sanjana that)\b/);
    if (decision || future || action || has(/\b(salary expectations|salaries|earning\w*|remuneration|start working|starting date|when can|expected income|settle|relocation|joining|do you relocate)\b/)) return answer("direct");
    if (has(/\b(remote|work from home|wfh|hybrid|onsite|on site)\b/) && !has(/\b(was|did|worked|past|previous|experience|intern\w*)\b/)) return answer("direct");
    if (has(/\b(private|age|birthday|home address|family|password|personal address|exact address|married|religion|how many (people|contributors|records|rows)|how much|years of experience|still working|current (job|employer|role))\b/)) return answer("unknown");
    if (has(/\b(chat history|privacy|track me|store|save|record|read my|see my|who (sees|reads)|how (do you|does this (bot|chatbot)) work)\b/)) return answer("privacy");
    if (has(/\b(linkedin|linked in|instagram)\b/)) return answer("contact");
    if (has(/\b(email|e mail|contact|reach (her|you|sanjana)|get in touch|connect)\b/)) return answer("contact");

    if (has(/\b(certif\w*|credentials?|pmkvy|copilot|simplilearn|generative ai|cloud administration|ai bi analyst)\b/) || previous==="certificates" && has(/\b(cloud|power bi|machine learning)\b/)) {
      const matches = credentials.filter(([pattern]) => has(pattern));
      if (matches.length === 1) {
        const [,title,id] = matches[0];
        return answer("certificates",[title+".","https://drive.google.com/file/d/"+id+"/view","View certificate"]);
      }
      return answer("certificates");
    }
    if (has(/\b(hackathon\w*|hacktimus|fynd|her ?spark|nss|tsdw|volunteer\w*|extra ?curricular\w*|activities|outside (of )?(class|college|academics))\b/)) return answer("activities");
    const high = has(/\b(12|12th|xii|hsc|h s c|higher secondary|junior college|s v p|svp)\b/);
    const school = has(/\b(10|10th|ssc|s s c|father joseph|class x)\b/);
    if (high || school) return answer(high && school ? "school" : high ? "hsc" : "ssc");
    if (has(/\bschool\w*\b/)) return answer("school");
    const stack = has(/\b(tools|technologies|stack|code|repo\w*|github|built with|frameworks|languages)\b/);
    const project = has(/\b(router\w*|wifi|gemini|fastapi|recharts|network monitoring)\b/) ? "router" :
      has(/\b(blinkit|retail|sales|capstone|dax|outlets?)\b/) ? "blinkit" :
      has(/\b(portfolio|website|this site|this chatbot)\b/) && !has(/\bprojects\b/) ? "portfolio" : "";
    if (project) return answer(project,stack ? details[project] : topics[project]);
    if (has(/\b(projects?|demos?|what did you build|show me your work)\b/) && !has(/\b(caudal|intern\w*|microsoft)\b/)) return answer("projects");
    if (has(/^(tell me more|more|what else|more details|what did you do there|what was your role|what tools did you use|what tech stack|what about the tech stack|what technologies did you use|show me the code|source code|tech stack|its code)$/) && details[previous]) return answer(previous,details[previous]);
    if (has(/\b(github|source code|repos?|repositories)\b/)) return answer("github");
    if (has(/\b(soft skills|strengths|teamwork|collaboration|communication|why (should we )?hire (you|sanjana))\b/)) return answer("soft");
    if (has(/\b(microsoft|elevate|unpaid internship)\b/) || has(/\bpower ?bi\b/) && has(/\b(intern\w*|experience|financial reports)\b/)) return answer("microsoft");
    if (has(/\b(trackers?|documentation|timelines?|records|supply operations|(large|huge|high) (amounts?|volumes?)|data management|data updated|manage data|keep data|data up to date)\b/)) return answer("records");
    if (has(/\b(how many|number of) paid internships?\b/)) return answer("internships",["Sanjana has had one paid internship, a remote Operations Intern role at Caudal AI from September to December 2026.","#skills","View skills"]);
    if (has(/\b(caudal|paid internship\w*|onboard\w*|sourcing|sourced|outsourc\w*|contributors?|operations?|operational|responsibilities|duties)\b/) ||
        has(/\b(remote|wfh|work from home|virtual|paid)\b/) && has(/\b(was|did|worked|intern\w*|experience|past|previous)\b/)) return answer("caudal");
    if (has(/\b(remote|onsite|on site|hybrid|wfh|work from home)\b/)) return answer("direct");
    if (has(/\b(intern\w*|experience|companies|company|employment|work history|where did you work|previous roles)\b/)) return answer("internships");
    if (has(/\b(programming languages?|coding languages?|languages? (does she|do you) (know|use))\b/)) return answer("skills",["Her résumé lists C, C++, Python and SQL. Her web projects also use JavaScript.","#skills","View skills"]);
    if (has(/\b(skills?|languages?|tools|python|sql|cpp|c|c programming|excel|power ?bi|power query|git|colab|vs code|office|dbms|oop|operating systems|fundamentals|tech stack)\b/)) return answer("skills");
    const college = has(/\b(college|clg|tcet|university|institute)\b/);
    if ((college || previous==="education" && has(/\bit\b/)) && has(/\b(address|location|located|city|where is|where s)\b/)) return answer("campus");
    if (college || has(/\b(branch|education|degree|major|stream|graduate\w*|graduation|year|batch|study|studies|studying|engineering|course|qualification\w*|academic)\b/)) return answer("education");
    if (has(/\b(location|based|city|mumbai|where (are you|is she|is sanjana) from|where do you live|where does she live)\b/)) return answer("location");
    if (has(/\bname\b/)) return answer("name");
    if (has(/\b(who (is sanjana|are you|is she)|about (her|you|yourself|sanjana)|introduce|background|summary|overview)\b/)) return answer("about");
    if (has(/^(hi|hello|hey|good morning|what can you do|help)( sanjana)?$/)) return answer("hello");
    return answer("unknown");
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

  const intro = find("#chat-intro");
  const tools = find("#chat-tools");
  const mode = find("#chat-mode");
  const visitorName = find("#visitor-name");
  const visitorEmail = find("#visitor-email");
  let session = null;

  function startChat(share) {
    if (share && !visitorName.value.trim()) {
      visitorName.setCustomValidity("Enter a name or choose private chat.");
      visitorName.reportValidity();
      return;
    }
    const online = location.protocol === "https:" && location.hostname === "sanjanamaity.vercel.app";
    session = share && online ? {
      id: crypto.randomUUID(), name: visitorName.value.trim(), email: visitorEmail.value.trim(), count: 0
    } : null;
    intro.reset();
    intro.hidden = true;
    tools.hidden = clear.hidden = false;
    mode.textContent = session
      ? "Hi, "+session.name+"! Your submitted questions will be shared with Sanjana."
      : "Private chat · Your questions stay in this browser.";
    input.focus({preventScroll:true});
    tools.scrollIntoView({block:"nearest"});
  }
  visitorName.addEventListener("input",()=>visitorName.setCustomValidity(""));
  intro.addEventListener("submit",event=>{event.preventDefault(); startChat(true)});
  find("#private-chat").addEventListener("click",()=>startChat(false));

  async function shareQuestion(current,question) {
    const {id,name,email} = current;
    try {
      const response = await fetch("/api/question",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({id,name,email,question,sequence:++current.count,consent:true}),
        keepalive:true, signal:AbortSignal.timeout(18000)
      });
      if (!response.ok || !(await response.json()).saved) throw new Error();
    } catch {
      if (current===session) mode.textContent="Sharing is on, but delivery of a question couldn’t be confirmed. Use the message form for a direct inquiry.";
    }
  }

  function ask(value) {
    const question=value.trim();
    if(!question || tools.hidden) return;
    if(session) shareQuestion(session,question);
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
      if(url==="#message-form") link.addEventListener("click",event=>{
        event.preventDefault();
        form.scrollIntoView({block:"start"});
        form.querySelector("input[name=name]").focus({preventScroll:true});
      });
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
    session=null;
    mode.textContent="";
    tools.hidden=true;
    intro.hidden=false;
    intro.reset();
    visitorName.setCustomValidity("");
    visitorName.focus({preventScroll:true});
    scheduleGaze();
  });
})();
