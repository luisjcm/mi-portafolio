// src/pages/Home.tsx
import { Suspense, useEffect } from 'react';
import ProfileHeader from '../features/home/ProfileHeader';
import Tabs from '../components/ui/Tabs';
import TabSkeleton from '../components/ui/TabSkeleton';
import { HOME_TABS } from '../features/home/tabs';
import { useSlideTabs } from '../features/home/useSlideTabs';
import { useDelayedFlag } from '../features/home/useDelayedFlag';

const LABELS = HOME_TABS.map((tab) => tab.label);
const TAB_ITEMS = HOME_TABS.map(({ label, shortLabel, icon }) => ({ label, shortLabel, Icon: icon }));
const TAB_ID = 'home-tab';
const PANEL_ID = 'home-tabpanel';

// Si la pestaña tarda más de esto en cargar, se muestra el skeleton.
// Antes de eso se mantiene el contenido anterior: una carga rápida no parpadea.
const SKELETON_DELAY_MS = 160;

export default function Home() {
  const { active, shown, direction, isPending, select } = useSlideTabs(LABELS);
  const showSkeleton = useDelayedFlag(isPending, SKELETON_DELAY_MS);

  const activeTab = HOME_TABS.find((tab) => tab.label === active)!;
  const shownTab = HOME_TABS.find((tab) => tab.label === shown)!;
  const ShownComponent = shownTab.Component;

  const preload = (label: string) => {
    HOME_TABS.find((tab) => tab.label === label)?.preload?.();
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Precarga en reposo las pestañas lazy (chunks de 2–6 KB): al hacer clic ya están
  // en caché y el cambio es instantáneo. El skeleton queda solo para redes lentas.
  useEffect(() => {
    const run = () => HOME_TABS.forEach((tab) => tab.preload?.());
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 1500);
    return () => clearTimeout(id);
  }, []);

  return (
    <main className="w-full max-w-[800px] mx-auto px-5 md:px-6 py-8 md:py-12 animate-page-enter">
      <ProfileHeader />

      <Tabs
        tabs={TAB_ITEMS}
        active={active}
        onChange={select}
        onHover={preload}
        idPrefix={TAB_ID}
        panelId={PANEL_ID}
        busy={isPending}
      />

      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={`${TAB_ID}-${LABELS.indexOf(shown)}`}
        aria-busy={isPending}
        className="w-full"
      >
        {/* Carga lenta: skeleton con la forma de la pestaña de destino. */}
        {showSkeleton && <TabSkeleton variant={activeTab.skeleton} />}

        {/* El contenido sigue montado (solo oculto) mientras se muestra el skeleton:
            así React puede terminar la transición en segundo plano. */}
        <div hidden={showSkeleton} className="w-full">
          <Suspense fallback={<TabSkeleton variant={shownTab.skeleton} delayed />}>
            {/* key={shown} → el contenedor se re-monta al cambiar de pestaña y las
                tarjetas hacen su entrada escalonada. Sin dirección (carga inicial)
                no se anima: la página ya tiene su propia animación de entrada. */}
            <div
              key={shown}
              className={`w-full ${direction ? `tab-panel-enter tab-enter-${direction}` : ''}`}
            >
              <ShownComponent />
            </div>
          </Suspense>
        </div>
      </div>
    </main>
  );
}
