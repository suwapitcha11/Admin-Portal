import { useEffect, useState } from 'react';
import { Plus, Globe, Key, Settings, Trash2, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Website {
  id: string;
  name: string;
  domain: string;
  api_key: string;
  status: 'active' | 'inactive' | 'maintenance';
  logo_url: string;
  created_at: string;
}

export function WebsitesPage() {
  const [websites, setWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadWebsites();
  }, []);

  const loadWebsites = async () => {
    try {
      const { data, error } = await supabase
        .from('websites')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWebsites(data || []);
    } catch (error) {
      console.error('Error loading websites:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'ใช้งาน';
      case 'inactive':
        return 'ปิดใช้งาน';
      case 'maintenance':
        return 'ปรับปรุง';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">เว็บไซต์ทั้งหมด</h1>
          <p className="text-gray-600 mt-1">จัดการเว็บไซต์ลูกค้าทั้งหมดในระบบ</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 text-white rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-5 h-5" />
          เพิ่มเว็บไซต์ใหม่
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {websites.map((website) => (
          <div
            key={website.id}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group"
          >
            <div className="h-32 bg-gradient-to-br from-blue-500 via-purple-500 to-yellow-400 relative">
              {website.logo_url && (
                <img
                  src={website.logo_url}
                  alt={website.name}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute top-4 right-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                    website.status
                  )}`}
                >
                  {getStatusText(website.status)}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{website.name}</h3>
                  <a
                    href={`https://${website.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Globe className="w-4 h-4" />
                    {website.domain}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600 flex items-center gap-1">
                    <Key className="w-4 h-4" />
                    API Key
                  </span>
                  <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">
                    คัดลอก
                  </button>
                </div>
                <code className="text-xs text-gray-800 mt-1 block truncate font-mono">
                  {website.api_key}
                </code>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span className="text-sm font-medium">จัดการ</span>
                </button>
                <button className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {websites.length === 0 && (
        <div className="text-center py-16">
          <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-600 mb-2">ยังไม่มีเว็บไซต์</h3>
          <p className="text-gray-500 mb-6">เริ่มต้นโดยการเพิ่มเว็บไซต์ลูกค้าใหม่</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 text-white rounded-xl font-medium hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
          >
            <Plus className="w-5 h-5" />
            เพิ่มเว็บไซต์ใหม่
          </button>
        </div>
      )}

      {showAddModal && (
        <AddWebsiteModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            loadWebsites();
          }}
        />
      )}
    </div>
  );
}

function AddWebsiteModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    domain: '',
    status: 'active' as 'active' | 'inactive' | 'maintenance',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('websites').insert([formData]);

      if (error) throw error;
      onSuccess();
    } catch (error) {
      console.error('Error adding website:', error);
      alert('เกิดข้อผิดพลาดในการเพิ่มเว็บไซต์');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900">เพิ่มเว็บไซต์ใหม่</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ชื่อเว็บไซต์
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="บริษัท ABC จำกัด"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              โดเมน
            </label>
            <input
              type="text"
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              สถานะ
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as any })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="active">ใช้งาน</option>
              <option value="inactive">ปิดใช้งาน</option>
              <option value="maintenance">ปรับปรุง</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50"
            >
              {loading ? 'กำลังบันทึก...' : 'เพิ่มเว็บไซต์'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
