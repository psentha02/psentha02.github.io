import { Link, useRouter } from '../router.jsx';
import { Icon } from './icons.jsx';

const ITEMS = [
  ['home', '/', 'Home'], ['about', '/about/', 'About'], ['projects', '/projects/', 'Projects'],
  ['work', '/work/', 'Work'], ['contact', '/contact/', 'Contact'], ['chat', '/chat/', 'Ask PravGPT'],
];

export function Rail() {
  const { route } = useRouter();
  return (
    <nav className="rail" aria-label="Main">
      {ITEMS.map(([id, href, label]) => (
        <Link key={id} href={href} aria-label={label} data-label={label} aria-current={route.page === id ? 'page' : undefined}>
          <Icon name={id} />
        </Link>
      ))}
    </nav>
  );
}
