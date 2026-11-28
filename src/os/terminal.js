import content from '../content/content.json' with { type: 'json' };

export function executeCommand(command, os = content.en.os) {
  const normalized = command.trim().toLowerCase();
  if (!normalized) return { action: 'none', text: '' };
  if (normalized === 'sudo hire-eric') return { action: 'open', app: 'contact' };
  if (normalized === 'clear') return { action: 'clear', text: os.terminal.cleared };
  if (normalized === 'lang') return { action: 'lang', text: os.terminal.lang };
  if (['help', 'about', 'projects', 'contact'].includes(normalized)) return { action: 'output', text: os.terminal[normalized] };
  return { action: 'output', text: os.unknown };
}
