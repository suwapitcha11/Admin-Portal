import { useEffect, useState } from 'react';
import { Globe, Briefcase, Package, FileText, TrendingUp, Users, Activity } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Stats {
  websites: number;
  services: number;
  products: number;
  articles: number;
}

export function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    websites: 0,
    services: 0,
    products: 0,
    articles: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [websitesRes, servicesRes, productsRes, articlesRes] = await Promise.all([
        supabase.from('websites').select('id', { count: 'exact', head: true }),
        supabase.from('services').select('id', { count: 'exact', head: true }),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('articles').select('id', { count: 'exact', head: true }),
      ]);

      setStats({
        websites: websitesRes.count || 0,
        services: servicesRes.count || 0,
        products: productsRes.count || 0,
        articles: articlesRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'เว็บไซต์ทั้งหมด',
      value: stats.websites,
      icon: Globe,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100',
    },
    {
      title: 'บริการ',
      value: stats.services,
      icon: Briefcase,
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100',
    },
    {
      title: 'สินค้า',
      value: stats.products,
      icon: Package,
      gradient: 'from-yellow-500 to-yellow-600',
      bgGradient: 'from-yellow-50 to-yellow-100',
    },
    {
      title: 'บทความ',
      value: stats.articles,
      icon: FileText,
      gradient: 'from-green-500 to-green-600',
      bgGradient: 'from-green-50 to-green-100',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">แดชบอร์ด</h1>
        <p className="text-gray-600 mt-1">ภาพรวมระบบจัดการเว็บไซต์ลูกค้า</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${card.bgGradient} rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 group`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{card.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">กิจกรรมล่าสุด</h2>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>

          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900 font-medium">
                    เพิ่มบทความใหม่ในเว็บไซต์ลูกค้า
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{i} ชั่วโมงที่แล้ว</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">เว็บไซต์ยอดนิยม</h2>
            <Users className="w-5 h-5 text-gray-400" />
          </div>

          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 via-purple-50 to-yellow-50 rounded-xl hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-yellow-400 rounded-xl flex items-center justify-center">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">เว็บไซต์ลูกค้า {i}</p>
                  <p className="text-xs text-gray-500">example{i}.com</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{1000 - i * 100}</p>
                  <p className="text-xs text-gray-500">เข้าชม</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
