import { Route, Routes } from 'react-router';
import { Layout } from './components/Layout.tsx';
import { Book } from './pages/Book.tsx';
import { Contact } from './pages/Contact.tsx';
import { Faq } from './pages/Faq.tsx';
import { Home } from './pages/Home.tsx';
import { Intake } from './pages/Intake.tsx';
import { NotFound } from './pages/NotFound.tsx';
import { Services } from './pages/Services.tsx';
import { Team } from './pages/Team.tsx';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/team" element={<Team />} />
        <Route path="/book" element={<Book />} />
        <Route path="/intake" element={<Intake />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
