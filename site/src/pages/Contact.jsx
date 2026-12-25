import { useState } from 'react';
import { profile } from '../../../content/profile.js';
import { Icon } from '../components/icons.jsx';
import { Link } from '../router.jsx';

const { contact } = profile;
const LINKS = [
  ['linkedin', 'LinkedIn', contact.linkedin, `https://${contact.linkedin}`],
  ['github', 'GitHub', contact.github, `https://${contact.github}`],
  ['phone', 'Phone', contact.phone, `tel:+1${contact.phone.replace(/\D/g, '')}`],
  ['download', 'Resume', 'Download the PDF', profile.resume],
];

export function Contact() {
  const [status, setStatus] = useState('Copy address');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    setTimeout(() => setStatus('Copy address'), 2000);
  };
  return (
    <>
      <h1>Let’s connect</h1>
      <p>Best reached by email. I typically respond within a day or two.</p>
      <div className="email">
        <a href={`mailto:${contact.email}`}><Icon name="contact" size={24} /><span>{contact.email}</span></a>
        <button type="button" className="button ghost" onClick={copy} aria-live="polite">{status}</button>
      </div>
      <ul className="contact-links">{LINKS.map(([icon, label, value, href]) => (
        <li key={label}><Link href={href} {...(icon === 'download' && { download: true })}><Icon name={icon} size={22} /><span><small>{label}</small>{value}</span></Link></li>
      ))}</ul>
    </>
  );
}
