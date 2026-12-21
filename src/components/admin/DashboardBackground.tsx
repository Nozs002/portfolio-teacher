import { useEffect, useState } from 'react';

// Same decorative video as the user-provided my-portfolio dashboard. It is not
// downloaded, rehosted or stored in the application's database/storage.
const backgroundVideo = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260803_192301_9231ed6b-c55c-4a48-909c-4ebe11cf2e11.mp4';

export default function DashboardBackground() {
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wide = window.matchMedia('(min-width: 768px)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const update = () => setEnabled(!motion.matches && wide.matches && !connection?.saveData);
    update();
    motion.addEventListener('change', update); wide.addEventListener('change', update);
    return () => { motion.removeEventListener('change', update); wide.removeEventListener('change', update); };
  }, []);
  return <div className="dashboard-backdrop" aria-hidden="true">
    {enabled && !failed && <video autoPlay loop muted playsInline preload="none" poster="/login/background.jpg" src={backgroundVideo} onError={() => setFailed(true)} />}
  </div>;
}
