import { ReactNode } from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { stripLang } from '../lib/routes';
import Navbar from './Navbar';
import Footer from './Footer';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const business = stripLang(useLocation().pathname) === '/business';
  return (
    <LazyMotion features={domAnimation}>
      {!business && <Navbar />}
      {children}
      {!business && <Footer />}
    </LazyMotion>
  );
}

export default Layout;
