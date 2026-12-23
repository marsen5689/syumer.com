const Icon = ({ children, size = 18, box = 24 }) => (
  <svg viewBox={`0 0 ${box} ${box}`} width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

export const TelegramIcon = p => <Icon {...p}><path d="M21.2 3.6 2.9 10.7c-.9.3-.9 1.5 0 1.8l4.6 1.5 1.8 5.6c.3.8 1.3 1 1.8.4l2.6-2.6 4.6 3.4c.7.5 1.6.1 1.8-.7l3-15.2c.1-.9-.8-1.6-1.9-1.3Z" fill="currentColor" stroke="none" /><path d="m8 13.8 9-6.3-7 7.7" stroke="var(--icon-hole, #fff)" strokeWidth="1.5" /></Icon>
export const GitHubIcon = p => <Icon {...p}><path d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.3-1.3-3.3-1.3-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.6-4.5 4.9.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2Z" fill="currentColor" stroke="none" /></Icon>
export const MailIcon = p => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7.5 8 6 8-6" /></Icon>
export const PenIcon = p => <Icon {...p}><path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" /></Icon>
export const ReplayIcon = p => <Icon {...p}><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4.5V9h4.5" /></Icon>
export const ThemeIcon = p => <Icon {...p}><circle cx="12" cy="12" r="8.2" /><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4Z" fill="currentColor" stroke="none" /></Icon>
export const CopyIcon = p => <Icon {...p}><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" /><path d="M15.5 5.5A2 2 0 0 0 13.5 4H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 1.5 2" /></Icon>
export const BotIcon = p => <Icon {...p}><rect x="3" y="7.5" width="18" height="13" rx="4.5" fill="currentColor" stroke="none" /><path d="M12 7V3.5" strokeWidth="2.4" /><path d="M8.8 13v2M15.2 13v2" stroke="var(--icon-hole, #fff)" strokeWidth="2.4" /></Icon>
export const CodeIcon = p => <Icon {...p}><path d="m8 6-5.5 6L8 18M16 6l5.5 6L16 18" strokeWidth="3" /></Icon>
export const MotionIcon = p => <Icon {...p}><path d="M3 5.5v13l9-6.5-9-6.5ZM12 5.5v13l9.5-6.5L12 5.5Z" fill="currentColor" strokeWidth="1.5" /></Icon>
