import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Building2, LayoutList, UsersRound } from 'lucide-react';
import { Button } from './components/button';
import './navigation.css';

const pages = [
  { id: 'office', label: 'Office', Icon: Building2 },
  { id: 'teams', label: 'Teams', Icon: UsersRound },
  { id: 'tasks', label: 'Tasks', Icon: LayoutList },
] as const;

function view() {
  const hash = window.location.hash;
  return hash === '#teams' ? 'teams' : hash === '#tasks' ? 'tasks' : 'office';
}

function Navigation() {
  const [active, setActive] = React.useState(view);
  React.useEffect(() => {
    function sync() {
      const page = view();
      const root = document.documentElement;
      if (root.dataset.officeView && root.dataset.officeView !== page) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      root.dataset.officeView = page;
      setActive(page);
    }
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return (
    <nav className="voxel-navigation" aria-label="Office navigation">
      {pages.map(({ id, label, Icon }) => (
        <Button key={id} variant={active === id ? 'default' : 'ghost'} size="lg" asChild>
          <a href={'#' + id} aria-current={active === id ? 'page' : undefined}>
            <Icon aria-hidden="true" />{label}
          </a>
        </Button>
      ))}
    </nav>
  );
}

const mount = document.getElementById('office-navigation');
if (mount) {
  createRoot(mount).render(<Navigation />);
}
