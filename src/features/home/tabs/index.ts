// src/features/home/tabs/index.ts
import { lazy, type ComponentType } from 'react';
import ProjectExplorer from '../../../components/projects/ProjectExplorer';
import type { SkeletonVariant } from '../../../components/ui/TabSkeleton';

export interface HomeTab {
  label: string;
  Component: ComponentType;
  /** Qué skeleton imita a esta pestaña mientras carga (ver TabSkeleton.tsx). */
  skeleton: SkeletonVariant;
  preload?: () => Promise<unknown>;
}

export const HOME_TABS: HomeTab[] = [
  { label: 'Proyectos', Component: ProjectExplorer, skeleton: 'folders' },
  {
    label: 'Stack Técnico',
    Component: lazy(() => import('./StackTab')),
    skeleton: 'stack',
    preload: () => import('./StackTab'),
  },
  {
    label: 'Trayectoria',
    Component: lazy(() => import('./TrayectoriaTab')),
    skeleton: 'timeline',
    preload: () => import('./TrayectoriaTab'),
  },
  {
    label: 'Formación',
    Component: lazy(() => import('./FormacionTab')),
    skeleton: 'education',
    preload: () => import('./FormacionTab'),
  },
];
