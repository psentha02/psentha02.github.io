/** Renders `**text**` from the profile as emphasis. */
export const Marked = ({ text }) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
