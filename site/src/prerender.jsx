import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';

export { pageMeta } from './meta.js';
export { SITE_PATHS } from '../../shared/routes.js';
export { profile } from '../../content/profile.js';
export const render = (path) => renderToString(<App path={path} />);
