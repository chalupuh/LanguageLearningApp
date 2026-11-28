import {validComprehension} from "../../../lib/comprehension";
import { guardAiRequest, fetchAi } from "../ai-guard";
import {retellMeaningPolicy} from "../../../lib/retell-policy";

export async function POST(request: Request) {
  const denied = await guardAiRequest(request,false);
  if (denied) return denied;
  try {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "AI coaching is not configured." }, { status: 503 });

  const body = await request.json() as { summary?: string; passage?: string; level?: string; language?:string; category?: string; comprehensionPoints?: string[] };
  const summary = typeof body.summary==="string"?body.summary.trim():"";
  const passage = typeof body.passage==="string"?body.passage.trim():"";
  const referenceLanguage=body.language==="sv"?"Swedish":body.language==="es"?"Latin American Spanish":"French";
  if (!summary || summary.length > 1200 || !passage || passage.length > 4000) {
    return Response.json({ error: "A short summary and passage are required." }, { status: 400 });
  }

  const quota=await guardAiRequest(request);if(quota)return quota;
  const response = await fetchAi("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-5.4-mini",
      input: `${retellMeaningPolicy}${referenceLanguage==="French"?" Accept summaries in English or French and assess their meaning against the French passage.":""}\nReference ${referenceLanguage} passage:\n${passage}\n\nLearner's first-listen summary:\n${summary}`,
      instructions: `${body.category==="poetry"?"This is poetry. Accept plausible interpretations supported by imagery; do not impose one meaning. Distinguish factual misreadings from subjective responses. Literary difficulty is not a validated CEFR rating. ":""}Use these authored key ideas when relevant: ${JSON.stringify(body.comprehensionPoints||[])}. Assess listening comprehension for a learner around ${body.level || "B1-B2"}. Judge meaning, not writing grammar. For Swedish A1, Spanish A1, and French A1 accept short, simple accounts of the main idea and respond with English explanations. Score on a 0-100 percentage scale: 90-100 captures the situation, key details, and outcome; 70-89 captures the main situation and outcome; 40-69 captures only part of the situation; below 40 substantially misunderstands it. Be warm, specific, and concise. Never reveal the full transcript in the feedback and never invent an action not present in the reference.`,
      text: { format: { type: "json_schema", name: "comprehension_feedback", strict: true, schema: {
        type: "object", additionalProperties: false,
        properties: {
          score: { type: "integer", minimum: 0, maximum: 100 },
          understood: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 3 },
          missed: { type: "array", items: { type: "string" }, maxItems: 3 },
          misconception: { type: ["string", "null"] },
          listening_target: { type: "string" },
          hint: { type: "string", description:"One small English clue about the kind of detail to notice, without giving the missing answer or quoting the transcript." },
        },
        required: ["score", "understood", "missed", "misconception", "listening_target", "hint"],
      } } },
    }),
  });
  if (!response.ok) return Response.json({ error: "Comprehension feedback is unavailable." }, { status: response.status });
  const result = await response.json() as { output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
  const output = result.output?.flatMap(item => item.content || []).find(item => item.type === "output_text")?.text;
  if (!output) return Response.json({ error: "Comprehension feedback was empty." }, { status: 502 });
  const feedback=JSON.parse(output);
  if(!validComprehension(feedback))return Response.json({error:"Comprehension feedback was incomplete. Please retry."},{status:502});
  return Response.json(feedback,{headers:{"Cache-Control":"private, no-store"}});
  } catch { return Response.json({error:"Coaching could not finish. Your summary is kept; please retry."},{status:502}); }
}
