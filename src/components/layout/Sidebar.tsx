import { useState } from 'react';
import {
  LayoutDashboard,
  Globe,
  Settings,
  Briefcase,
  Package,
  FileText,
  Image,
  MessageSquare,
  Users,
  Mail,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Activity,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

interface MenuItem {
  icon: any;
  label: string;
  id: string;
  badge?: number;
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: 'แดชบอร์ด', id: 'dashboard' },
  { icon: Globe, label: 'เว็บไซต์ทั้งหมด', id: 'websites' },
  { icon: Settings, label: 'ตั้งค่าเว็บไซต์', id: 'settings' },
  { icon: Briefcase, label: 'บริการ', id: 'services' },
  { icon: Package, label: 'สินค้า', id: 'products' },
  { icon: FileText, label: 'บทความ', id: 'articles' },
  { icon: Image, label: 'แกลเลอรี่', id: 'galleries' },
  { icon: MessageSquare, label: 'รีวิวลูกค้า', id: 'testimonials' },
  { icon: Users, label: 'ทีมงาน', id: 'team' },
  { icon: Mail, label: 'ข้อความติดต่อ', id: 'messages', badge: 5 },
  { icon: HelpCircle, label: 'คำถามที่พบบ่อย', id: 'faqs' },
  { icon: Activity, label: 'API Logs', id: 'logs' },
];

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const [activeItem, setActiveItem] = useState('dashboard');

  return (
    <aside
      className={`fixed left-0 top-0 h-screen bg-white shadow-xl transition-all duration-300 z-50 ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      <div className="flex flex-col h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            {isOpen && (
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-yellow-500 bg-clip-text text-transparent">
                  Admin Portal
                </h1>
                <p className="text-xs text-gray-500 mt-1">จัดการเว็บไซต์ลูกค้า</p>
              </div>
            )}
            <button
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isOpen ? (
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveItem(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                {isOpen && (
                  <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                )}
                {isOpen && item.badge && (
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    isActive ? 'bg-white text-purple-600' : 'bg-red-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          {isOpen && (
            <div className="bg-gradient-to-br from-blue-100 via-purple-100 to-yellow-100 rounded-xl p-4">
              <p className="text-xs font-medium text-gray-700 mb-1">เวอร์ชัน</p>
              <p className="text-lg font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-yellow-500 bg-clip-text text-transparent">
                v1.0.0
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
