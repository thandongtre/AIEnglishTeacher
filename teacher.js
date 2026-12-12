const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export async function onRequest({ request, env }) {
  if (request.method === "OPTIONS") return new Response(null, { headers: cors });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!env.OPENAI_API_KEY) return json({ error: "AI provider is not configured. Add OPENAI_API_KEY to Cloudflare Pages environment variables." }, 503);
  let input;
  try { input = await request.json(); } catch { return json({ error: "Invalid JSON body" }, 400); }
  if (JSON.stringify(input).length > 30000) return json({ error: "Request too large" }, 413);

  const level = ["A1","A2","B1","B2","C1","C2"].includes(input.level) ? input.level : "A1";
  const skill = ["listening","speaking","reading","writing"].includes(input.skill) ? input.skill : "reading";
  const task = ["chat","lesson","feedback"].includes(input.task) ? input.task : "chat";
  const lang = input.language === "en" ? "English" : "Vietnamese explanations with English examples";
  const profile = input.profile || {};
  let system = `You are LinguaAI, an expert, kind, rigorous English teacher and assessment coach. Teach accurately, adapt to CEFR ${level}, and use ${lang}. The learner may be Vietnamese. Explain errors constructively, distinguish British and American usage when relevant, and never invent official exam scores. You can teach all four skills and prepare learners for IELTS, PTE, TOEFL, TOEIC, Cambridge English and general school/university assessments.`;
  let user = "";
  if (task === "chat") {
    system += " Answer the learner directly. Use examples, short practice tasks and corrections when useful. For role-play, stay in character until the learner asks to stop. Keep the response readable.";
    user = `Learner profile: ${JSON.stringify({name:profile.name,level,goal:profile.targetExam+" "+profile.targetScore})}\nConversation:\n${(input.history||[]).slice(-8).map(m=>`${m.role}: ${String(m.content).slice(0,2500)}`).join("\n")}\nLearner message: ${String(input.message||"").slice(0,5000)}`;
  } else if (task === "lesson") {
    system += ` Create a high-quality ${skill} activity for CEFR ${level}. Make content age-neutral, culturally inclusive and original. For listening, provide a natural spoken script and comprehension question(s); the browser will read the script aloud. For speaking, provide a realistic prompt and success criteria. For reading, provide a suitable passage and comprehension question(s). For writing, provide a task, word range and rubric. If an exam is specified, align the task type and criteria with that exam without claiming official endorsement.`;
    system += ` Return ONLY valid JSON with keys: title (string), instructions (string), question (string), options (array of 3-4 strings when multiple choice is suitable, otherwise omit), answer (zero-based integer if options supplied), successCriteria (array of strings), vocabulary (array of {word,meaning,example}).`;
    user = `Create one ${skill} activity. Level: ${level}. Focus: ${input.focus||"general"}. Exam: ${input.exam||"none"}. Learner context: ${JSON.stringify({name:profile.name,goal:profile.targetExam+" "+profile.targetScore})}`;
  } else {
    system += ` Evaluate the learner's ${skill} response fairly for CEFR ${level}${input.exam ? " and the relevant "+input.exam+" task" : ""}. Give strengths, prioritized corrections with explanations, an improved model answer where useful, and 2 concrete next steps. Do not claim a precise official score unless enough evidence exists; clearly label any estimate as unofficial. For speaking assessed from transcript, state that pronunciation and fluency cannot be reliably judged from text alone.`;
    user = `Task: ${JSON.stringify(input.activity||{})}\nLearner response: ${String(input.answer||"").slice(0,8000)}\nLevel: ${level}; exam: ${input.exam||"general"}. Give helpful, specific feedback.`;
  }

  const base = (env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = env.OPENAI_MODEL || "gpt-4o-mini";
  try {
    const upstream = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model, temperature: task === "lesson" ? 0.7 : 0.4,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        ...(task === "lesson" ? { response_format: { type: "json_object" } } : {})
      })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return json({ error: data.error?.message || `AI provider returned ${upstream.status}` }, 502);
    const content = data.choices?.[0]?.message?.content || "";
    if (task === "lesson") {
      try { return json(JSON.parse(content)); }
      catch { return json({ title: "Your activity", instructions: content, question: "Complete the activity above." }); }
    }
    return json(task === "feedback" ? { feedback: content } : { answer: content });
  } catch (err) {
    return json({ error: "Could not reach the AI provider. Check provider URL and network settings." }, 502);
  }
}
