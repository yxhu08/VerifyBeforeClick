import { useRef, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import type { CheckerTab } from './types/checker';

export function App() {
  const [activeTab, setActiveTab] = useState<CheckerTab>('url');

  const urlInputRef = useRef<HTMLInputElement | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  const handleSelectChecker = (tab: CheckerTab, focusInput = false) => {
    setActiveTab(tab);

    const checkerEl = document.getElementById('checker');
    if (checkerEl) {
      checkerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (focusInput) {
      window.setTimeout(() => {
        if (tab === 'url') {
          urlInputRef.current?.focus();
        } else if (tab === 'message') {
          messageInputRef.current?.focus();
        }
      }, 360);
    }
  };

  return (
    <div className="cyber-grid relative min-h-screen bg-[#080A0F] text-[#F2F4F7]">
      <Navbar onSelectChecker={handleSelectChecker} />

      <main>
        <HeroSection
          activeTab={activeTab}
          onTabChange={setActiveTab}
          urlInputRef={urlInputRef}
          messageInputRef={messageInputRef}
        />
      </main>
    </div>
  );
}

export default App;
