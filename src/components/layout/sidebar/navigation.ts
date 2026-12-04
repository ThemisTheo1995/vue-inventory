
import type { Component } from 'vue'

import {
  LayoutDashboard,
  FileDown,
  FileUp,
  Tag,
  Package,
  Users,
  Truck,
  Settings,
  ShelvingUnit,
} from 'lucide-vue-next'

import type { WorkspaceModule } from '@/features/settings/types'

export interface SidebarNavigationItem {
  name: string
  label: string
  icon: Component
  module: WorkspaceModule
}

export interface SidebarNavigationGroup {
  id: string
  label: string
  items: SidebarNavigationItem[]
}

export const navigationGroups: SidebarNavigationGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        name: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        module: 'dashboard',
      },
    ],
  },
  {
    id: 'erp',
    label: 'ERP Modules',
    items: [
      {
        name: 'purchase-orders',
        label: 'Purchase Orders',
        icon: FileDown,
        module: 'purchase_orders',
      },
      {
        name: 'sell-orders',
        label: 'Sell Orders',
        icon: FileUp,
        module: 'sell_orders',
      },
      {
        name: 'items',
        label: 'Items',
        icon: Tag,
        module: 'items',
      },
      {
        name: 'inventory',
        label: 'Inventory',
        icon: Package,
        module: 'inventory',
      },
      {
        name: 'bins',
        label: 'Bins',
        icon: ShelvingUnit,
        module: 'bins',
      },
    ],
  },
  {
    id: 'partners',
    label: 'Partners',
    items: [
      {
        name: 'customers',
        label: 'Customers',
        icon: Users,
        module: 'customers',
      },
      {
        name: 'suppliers',
        label: 'Suppliers',
        icon: Truck,
        module: 'suppliers',
      },
    ],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      {
        name: 'settings',
        label: 'Settings',
        icon: Settings,
        module: 'settings',
      },
    ],
  },
]
