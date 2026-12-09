// src/features/home/tabs/index.ts
import { lazy, type ComponentType } from 'react';
import { Briefcase, FolderOpen, GraduationCap, Layers, type LucideIcon } from 'lucide-react';
import ProjectExplorer from '../../../components/projects/ProjectExplorer';
import type { SkeletonVariant } from '../../../components/ui/TabSkeleton';

export interface HomeTab {
  label: string;
  /** Etiqueta corta para móvil, donde las 4 pestañas deben caber sin scroll. */
  shortLabel?: string;
  /** Icono de la pestaña (lucide). */
  icon: LucideIcon;
  Component: ComponentType;
  /** Qué skeleton imita a esta pestaña mientras carga (ver TabSkeleton.tsx). */
  skeleton: SkeletonVariant;
  preload?: () => Promise<unknown>;
}

export const HOME_TABS: HomeTab[] = [
  { label: 'Proyectos', icon: FolderOpen, Component: ProjectExplorer, skeleton: 'folders' },
  {
    label: 'Stack Técnico',
    shortLabel: 'Stack',
    icon: Layers,
    Component: lazy(() => import('./StackTab')),
    skeleton: 'stack',
    preload: () => import('./StackTab'),
  },
  {
    label: 'Trayectoria',
    icon: Briefcase,
    Component: lazy(() => import('./TrayectoriaTab')),
    skeleton: 'timeline',
    preload: () => import('./TrayectoriaTab'),
  },
  {
    label: 'Formación',
    icon: GraduationCap,
    Component: lazy(() => import('./FormacionTab')),
    skeleton: 'education',
    preload: () => import('./FormacionTab'),
  },
];
