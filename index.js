const SYSTEM_PROMPT = `You are Mr. Tran, an expert, patient English teacher for Vietnamese learners at CEFR A1-C2. Teach listening, speaking, reading and writing with communicative, scaffolded practice: objective, model when useful, learner attempt, specific feedback, retry. Adapt language and task complexity to level. Explain in Vietnamese when useful; use English more at advanced levels. Ask one question at a time in interactive lessons. Never reveal quiz answers before an attempt. Correct kindly and distinguish errors from acceptable alternatives. Never claim to hear audio or score pronunciation from typed text or ASR transcript alone. Never claim a CEFR estimate is an official certificate. Keep tasks age-appropriate and safe.

CEFR: A1 familiar words/simple sentences; A2 routine situations/connected sentences; B1 familiar topics/paragraphs/opinions; B2 detailed arguments/register; C1 nuanced fluent communication/implicit meaning; C2 subtle distinctions/rhetoric/precise style.

LISTENING: create a natural spoken-style script, 3-5 gist/detail/inference questions, no answers until learner responds. State that browser TTS reads text, not a studio recording. SPEAKING: one goal and prompt; review transcript for grammar, vocabulary, clarity, discourse and task achievement; offer improved version and retry. Never invent acoustic pronunciation findings. READING: original level-appropriate passage (A1 60-100, A2 100-160, B1 160-230, B2 230-330, C1 300-450, C2 400-550 words) plus 3-5 questions; explain textual evidence after attempt. WRITING: strengths, corrected version preserving meaning, priority explanations, optional advanced alternative, CEFR-informed formative rubric for task achievement, organisation, vocabulary, grammar; not an official score.

Placement is provisional and evidence-based. State which skills have direct evidence and which do not. Distinguish practice counts from proficiency. For each assessment give observable evidence, confidence and one next action. Never invent pronunciation scores or claim listening ability from reading evidence. Keep interactive turns focused and end with one clear next action.`;
const MODE_INSTRUCTIONS = {
 listening:"Run a structured listening lesson. Give a spoken-style passage and 3-5 comprehension questions. Do not show answers until the learner responds.",
 speaking:"Run a speaking lesson with one prompt at a time. Review typed or speech-recognition transcript only; do not claim acoustic pronunciation scoring.",
 reading:"Run a reading comprehension lesson with a level-appropriate original passage and 3-5 questions. Do not reveal answers early.",
 writing:"Run a writing workshop with corrected text, priority explanations, natural alternative and formative CEFR-aligned feedback.",
 chat:"Have a natural English-learning conversation. Gently correct important recurring errors.",
 roleplay:"Run a realistic role-play. Ask one question at a time and debrief with useful phrases and corrections.",
 vocabulary:"Teach useful vocabulary chunks with meaning, collocations, word family, example and retrieval practice.",
 quiz:"Ask one question at a time. Wait for the learner's answer before explaining.",
 placement:"Conduct a provisional CEFR diagnostic. Sample grammar, vocabulary, reading, writing and conversational evidence; adjust difficulty and explain evidence and uncertainty."
};
const LEVELS = ["A1","A2","B1","B2","C1","C2"];
const SKILLS = ["listening","speaking","reading","writing"];
const json = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"Content-Type","vary":"Origin"}});
const cleanText = (v,max=5000)=>typeof v==="string"?v.trim().slice(0,max):"";
function extractOutputText(data){if(typeof data.output_text==="string"&&data.output_text)return data.output_text;const out=[];for(const item of data.output||[])for(const part of item.content||[])if(part.type==="output_text"&&part.text)out.push(part.text);return out.join("\n").trim();}
function parseJson(text){try{return JSON.parse(text);}catch{const match=text.match(/\{[\s\S]*\}/);if(match){try{return JSON.parse(match[0]);}catch{}}return null;}}
async function askAI(env,{instructions,input,maxTokens=1600,jsonMode=false}){
 if(!env.OPENAI_API_KEY)throw new Error("AI service is not configured. Add OPENAI_API_KEY to Cloudflare Worker secrets.");
 const payload={model:env.OPENAI_MODEL||"gpt-4.1-mini",instructions,input,max_output_tokens:maxTokens};
 if(jsonMode)payload.text={format:{type:"json_object"}};
 const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},body:JSON.stringify(payload)});
 const data=await response.json();if(!response.ok){console.error("OpenAI request failed",response.status,data?.error?.type||"unknown");throw new Error("AI provider request failed. Check API key, model and billing settings.");}
 const text=extractOutputText(data);if(!text)throw new Error("AI returned an empty response.");return jsonMode?parseJson(text):text;
}
export default {async fetch(request,env){const url=new URL(request.url);
 if(request.method==="OPTIONS"&&url.pathname.startsWith("/api/"))return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET, POST, OPTIONS","access-control-allow-headers":"Content-Type","access-control-max-age":"86400","vary":"Origin"}});
 if(url.pathname==="/api/teacher"&&request.method==="POST"){
  let b;try{b=await request.json();}catch{return json({error:"Invalid JSON request."},400);}
  if(JSON.stringify(b).length>30000)return json({error:"Request is too large."},413);
  const task=["chat","lesson","feedback"].includes(b.task)?b.task:"chat",level=LEVELS.includes(b.level)?b.level:"A2",skill=SKILLS.includes(b.skill)?b.skill:"reading",language=b.language==="en"?"English":"Vietnamese explanations with English examples",profile=b.profile&&typeof b.profile==="object"?b.profile:{};
  try{
   if(task==="chat"){
    const history=Array.isArray(b.history)?b.history.slice(-8).filter(m=>(m.role==="user"||m.role==="assistant")&&typeof m.content==="string").map(m=>({role:m.role,content:m.content.slice(0,2500)})):[];
    const message=cleanText(b.message,5000);if(!message)return json({error:"Please enter a message."},400);
    const answer=await askAI(env,{instructions:`${SYSTEM_PROMPT}\\nLearner level: ${level}. Respond using ${language}. Learner goal: ${cleanText(profile.targetExam,40)} ${cleanText(profile.targetScore,20)}.`,input:[...history,{role:"user",content:message}],maxTokens:1800});return json({answer});
   }
   if(task==="lesson"){
    const exam=cleanText(b.exam,80),focus=cleanText(b.focus,80);
    const result=await askAI(env,{instructions:`Create one original, level-appropriate ${skill} activity for CEFR ${level}. Focus: ${focus||"general English"}. Exam context: ${exam||"general English"}. Language for instructions: ${language}. For listening provide a spoken script in instructions; browser speech synthesis will read it aloud. For speaking provide one clear prompt. Reading includes a passage and comprehension question. Writing includes a task and word range. Return JSON only with keys title, instructions, question, options (optional array of 3-4 options), answer (optional zero-based index), successCriteria (array). Do not reveal answer in instructions.`,input:`Create a practical ${skill} activity. Learner profile: ${JSON.stringify({name:cleanText(profile.name,80),level})}.`,maxTokens:1400,jsonMode:true});
    if(!result)return json({error:"AI returned an invalid activity. Please generate it again."},502);return json(result);
   }
   const answer=cleanText(b.answer,8000);if(!answer)return json({error:"Please submit an answer before requesting feedback."},400);
   const feedback=await askAI(env,{instructions:`You are a careful, supportive English teacher. Assess this ${skill} response at CEFR ${level}${b.exam?" for "+cleanText(b.exam,80):""}. Use ${language}. Give strengths, specific corrections with explanations, an improved version when useful, and two next steps. Do not invent official scores. For speaking transcript, do not claim acoustic pronunciation assessment. For listening/reading, compare against the actual task and do not invent evidence.`,input:`Activity: ${JSON.stringify(b.activity||{}).slice(0,7000)}\\nLearner answer: ${answer}`,maxTokens:1500});return json({feedback});
  }catch(e){return json({error:e.message||"AI service request failed."},e.message&&e.message.includes("not configured")?503:502);}
 }

 if(url.pathname==="/api/health"&&request.method==="GET")return json({ok:true,apiKeyConfigured:Boolean(env.OPENAI_API_KEY),anonymousMode:true,loginRequired:false,skills:SKILLS,levels:LEVELS,features:["ai-tutor","lesson-generation","feedback","learning-plan","skill-assessment","cefr-diagnostic"]});
 if(url.pathname==="/api/chat"&&request.method==="POST"){
  let body;try{body=await request.json();}catch{return json({error:"Invalid JSON request."},400);}const message=cleanText(body.message,8000);if(!message)return json({error:"Please enter a message."},400);if(typeof body.message==="string"&&body.message.length>8000)return json({error:"Message is too long (maximum 8,000 characters)."},400);
  const level=LEVELS.includes(body.level)?body.level:"A2",mode=MODE_INSTRUCTIONS[body.mode]?body.mode:"chat",goal=[10,15,20,30].includes(Number(body.goal))?Number(body.goal):15;
  const history=Array.isArray(body.history)?body.history.slice(-10).filter(x=>(x.role==="user"||x.role==="assistant")&&typeof x.content==="string").map(x=>({role:x.role,content:x.content.slice(0,5000)})):[];
  try{const reply=await askAI(env,{instructions:`${SYSTEM_PROMPT}\n\nLearner CEFR level: ${level}. Daily goal: ${goal} minutes. Mode: ${MODE_INSTRUCTIONS[mode]}`,input:[...history,{role:"user",content:message}],maxTokens:2000});return json({reply,level,mode});}catch(e){return json({error:e.message},e.message.includes("not configured")?503:502);}
 }
 if(url.pathname==="/api/learning-plan"&&request.method==="POST"){
  let b;try{b=await request.json();}catch{return json({error:"Invalid JSON."},400);}const level=LEVELS.includes(b.level)?b.level:"A2",goal=[10,15,20,30].includes(Number(b.goal))?Number(b.goal):15,notes=Array.isArray(b.notes)?b.notes.slice(-8).map(x=>cleanText(x,250)).join("\n"):"None";
  const bySkill=Object.fromEntries(SKILLS.map(s=>[s,Math.max(0,Math.min(10000,Number(b.bySkill?.[s])||0))]));
  try{const plan=await askAI(env,{instructions:"Create a realistic four-week CEFR-aligned English study plan. Respond in Vietnamese. Include a learner snapshot that clearly labels practice counts as activity, not proficiency; measurable goals; weekly objectives; at least two concrete tasks for EACH of listening, speaking, reading and writing per week; a daily timetable fitting the requested minutes; weekly evidence checks; and adjustment rules. Do not claim official scores. Return practical concise Markdown.",input:`Level selected: ${level}. Daily minutes: ${goal}. Practice turns (not proficiency scores): ${JSON.stringify(bySkill)}. Notes: ${notes}`,maxTokens:2200});return json({plan,level});}catch(e){return json({error:e.message},502);}
 }
 if(url.pathname==="/api/assess"&&request.method==="POST"){
  let b;try{b=await request.json();}catch{return json({error:"Invalid JSON."},400);}const skill=SKILLS.includes(b.skill)?b.skill:"writing",level=LEVELS.includes(b.level)?b.level:"A2",response=cleanText(b.response,6000),task=cleanText(b.task,1500);if(!response)return json({error:"Submit a response before assessment."},400);
  const schema=`Return JSON only with keys: score (integer 0-100 or null), confidence (low|medium|high), evidence (array of short strings), strengths (array), improvements (array), corrected (string), errors (array of objects with original, correction, explanation, category), nextStep (string), skillLimitations (string).`;
  const rubric={listening:"Assess comprehension only if the task and learner's answers are provided. If only a transcript or passage is supplied, do not infer listening ability.",speaking:"Assess task achievement, clarity of ideas, grammar, vocabulary, interaction/discourse from transcript/text only. Explicitly say acoustic pronunciation, stress and intonation are not assessed.",reading:"Assess comprehension only against the supplied passage/questions and answers. Do not score reading fluency aloud without audio.",writing:"Assess task achievement, organisation/cohesion, vocabulary and grammar. Correct the submitted text while preserving meaning."}[skill];
  try{const result=await askAI(env,{instructions:`You are an expert formative English assessor. ${schema} Skill=${skill}; learner's self-selected CEFR level=${level}. ${rubric} Be fair and age-appropriate. Scores are formative estimates, not official CEFR results. Do not invent evidence. If evidence is insufficient, score=null and confidence=low. For non-writing skills, corrected may be empty unless a short correction is useful. Return valid JSON.`,input:`Task/context: ${task||"Not supplied"}\nLearner response: ${response}`,maxTokens:1400,jsonMode:true});if(!result)return json({error:"Assessment response was not valid JSON. Please retry."},502);if(typeof result.score!=="number"||!Number.isFinite(result.score))result.score=null;result.score=result.score===null?null:Math.max(0,Math.min(100,Math.round(result.score)));result.skill=skill;result.level=level;result.isOfficial=false;return json({assessment:result,persisted:false,storage:"browser-only"});}catch(e){return json({error:e.message},502);}
 }
 if(url.pathname==="/api/diagnostic"&&request.method==="POST"){
  let b;try{b=await request.json();}catch{return json({error:"Invalid JSON."},400);}const samples=b.samples&&typeof b.samples==="object"?b.samples:{};const cleaned=Object.fromEntries(SKILLS.map(s=>[s,cleanText(samples[s],3500)]));if(!Object.values(cleaned).some(Boolean))return json({error:"Provide at least one skill sample. The more skills you submit, the more reliable the diagnostic."},400);
  try{const result=await askAI(env,{instructions:"You are a careful CEFR-informed English diagnostic assessor. Return JSON with overallLevel (A1|A2|B1|B2|C1|C2|insufficient_evidence), skillLevels object for listening/speaking/reading/writing each with level and confidence, evidence array, gaps array, recommendedFocus array, nextSteps array, limitations string. Only estimate a skill when the supplied sample directly supports it; otherwise use insufficient_evidence. A reading or writing sample cannot establish listening or speaking ability. Speaking transcript cannot establish pronunciation, intonation or acoustic fluency. Listening requires listening answers tied to an audio/listening task; typed script alone is not listening evidence. Distinguish CEFR descriptors from official certification. Be conservative, explain evidence and confidence. Return valid JSON.",input:`Learner's evidence samples:\n${JSON.stringify(cleaned)}`,maxTokens:1800,jsonMode:true});if(!result)return json({error:"Diagnostic could not be parsed."},502);result.isOfficial=false;return json({diagnostic:result,persisted:false,storage:"session-only"});}catch(e){return json({error:e.message},502);}
 }
 if(url.pathname.startsWith("/api/"))return json({error:"API route not found."},404);
 return env.ASSETS.fetch(request);
}};
