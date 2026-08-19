// dsh-duration — 时长格式化（DeepSeek Harness）。纯 Node。
import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "时长格式化";
const inject = ["tools"];

function format(sec, style = "human") {
  const s = Math.max(0, Number(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec2 = Math.floor(s % 60);
  if (style === "clock") return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec2).padStart(2, "0")}`;
  const parts = [];
  if (h) parts.push(`${h}小时`);
  if (m) parts.push(`${m}分钟`);
  if (sec2 || !parts.length) parts.push(`${sec2}秒`);
  return parts.join(" ");
}

function parse(s) {
  const str = String(s).trim();
  const re = /(?:(\d+)\s*(?:h|小时|时))?\s*(?:(\d+)\s*(?:m|分钟|分))?\s*(?:(\d+(?:\.\d+)?)\s*(?:s|秒))?/i.exec(str);
  if (!re || (re[1] === undefined && re[2] === undefined && re[3] === undefined)) throw new Error(`无法解析时长：${s}`);
  return (Number(re[1] || 0) * 3600) + (Number(re[2] || 0) * 60) + Number(re[3] || 0);
}

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "format_duration",
    description: "把秒数格式化为人类可读（如 1小时 2分钟 3秒）或时钟格式（01:02:03）。`seconds` 传秒数；`style` 默认 human。",
    parameters: {
      seconds: { type: "number", required: true, description: "秒数。" },
      style: { type: "string", enum: ["human", "clock"], description: "human 或 clock，默认 human。" },
    },
    output: { schema: { type: "object", additionalProperties: false, properties: { result: { type: "string", required: true } } }, render: (_a, v) => [{ type: "text", text: v.result }] },
    execute: async (args) => ({ result: format(args.seconds, args.style || "human") }),
  }));

  ctx.tools.register(defineTool({
    name: "parse_duration",
    description: "把时长字符串（如 1h30m、2小时 15秒、45s）解析为秒数。`text` 传时长字符串。",
    parameters: { text: { type: "string", required: true, description: "时长字符串。" } },
    output: { schema: { type: "object", additionalProperties: false, properties: { seconds: { type: "number", required: true } } }, render: (_a, v) => [{ type: "text", text: String(v.seconds) + " 秒" }] },
    execute: async (args) => ({ seconds: parse(args.text) }),
  }));
}

export { apply, inject, name };
