"""Vercel AI Gateway client (OpenAI-compatible HTTP API).

Calls are made directly over HTTP with httpx so the whole backend stays pure
Python. The gateway requires an AI_GATEWAY_API_KEY environment variable.
"""

import os
import json
import httpx

AI_GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions"
DEFAULT_MODEL = os.environ.get("LLM_MODEL", "openai/gpt-4o-mini")


def get_model() -> str:
    return os.environ.get("LLM_MODEL", DEFAULT_MODEL)


async def run_json_prompt(prompt: str, model: str | None = None) -> dict:
    """Send a prompt to the AI Gateway and parse the JSON response.

    Returns the parsed dict. Raises on transport errors or unparseable output.
    """
    api_key = os.environ.get("AI_GATEWAY_API_KEY")
    if not api_key:
        raise RuntimeError("AI_GATEWAY_API_KEY is not set")

    payload = {
        "model": model or get_model(),
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(AI_GATEWAY_URL, json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    content = data["choices"][0]["message"]["content"]
    return _parse_json_content(content)


def _parse_json_content(content: str) -> dict:
    """Parse model output into a dict, tolerating stray text or code fences."""
    content = content.strip()
    if content.startswith("```"):
        # strip markdown code fences
        content = content.strip("`")
        if content.lower().startswith("json"):
            content = content[4:]
        content = content.strip()
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        start = content.find("{")
        end = content.rfind("}")
        if start != -1 and end != -1 and end > start:
            return json.loads(content[start : end + 1])
        raise
