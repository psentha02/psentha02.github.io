import { profile } from '../../content/profile.js';
import { useChat } from './chat/useChat.js';
import { Pendant } from './components/Pendant.jsx';
import { Rail } from './components/Rail.jsx';
import { Sky } from './components/Sky.jsx';
import { About } from './pages/About.jsx';
import { Chat } from './pages/Chat.jsx';
import { Contact } from './pages/Contact.jsx';
import { Home } from './pages/Home.jsx';
import { Project, Projects } from './pages/Projects.jsx';
import { Work } from './pages/Work.jsx';
import { Link, Router, useRouter } from './router.jsx';

const NotFound = () => <><h1>Page not found</h1><p>That page doesn’t exist. <Link href="/">Go to the home page</Link></p></>;

function Page({ chat }) {
  const { route, navigate } = useRouter();
  const onAsk = (question) => { chat.send(question); navigate('/chat/'); };
  const ask = { onAsk, sending: chat.sending };
  switch (route.page) {
    case 'home': return <Home {...ask} />;
    case 'about': return <About />;
    case 'work': return <Work />;
    case 'projects': return route.slug ? <Project slug={route.slug} {...ask} /> : <Projects />;
    case 'contact': return <Contact />;
    case 'chat': return <Chat chat={chat} />;
    default: return <NotFound />;
  }
}

function Shell() {
  const { route, path } = useRouter();
  const chat = useChat(); // lives above the pages, so a conversation survives navigation
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Sky />
      {route.page !== 'home' && <Rail />}
      <Pendant />
      {route.page !== 'home' && <Link href="/" className="wordmark">{profile.name}</Link>}
      <main id="main" tabIndex={-1} className={`page page-${route.page}`} key={path}><Page chat={chat} /></main>
      {route.page !== 'chat' && route.page !== 'home' && (
        <footer><span>{profile.name}, {profile.location}</span><a href={`mailto:${profile.contact.email}`}>{profile.contact.email}</a></footer>
      )}
    </>
  );
}

export const App = ({ path }) => <Router initialPath={path}><Shell /></Router>;
