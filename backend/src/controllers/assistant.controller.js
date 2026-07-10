import * as assistantService from '../services/assistant.service.js';

export async function chat(req, res, next) {
  try {
    res.json(await assistantService.chat(req.data.body));
  } catch (err) {
    next(err);
  }
}

export function status(_req, res) {
  res.json({ enabled: assistantService.isAssistantEnabled() });
}
