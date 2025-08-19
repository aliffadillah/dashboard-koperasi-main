'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LayoutWrapper from '../../../../../components/layout/LayoutWrapper';
import { KoperasiTable } from '../../../../../components/ui/KoperasiTable';
import { KoperasiForm, KoperasiFormData } from '../../../../../components/ui/KoperasiForm';
import { 
  Building2, 
  ArrowLeft,
  Search,
  Filter,
  Download,
  Plus,
  Eye,
  Edit,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { Koperasi } from '../../../../../types';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'HIGH' | 'LOW';
  ownedKoperasi?: Koperasi;
}

export default function ManageKoperasiPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showKoperasiForm, setShowKoperasiForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const userData = await response.json();
          if (userData.user.role !== 'LOW') {
            router.push('/dashboard/high');
            return;
          }
          setUser(userData.user);
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleKoperasiSubmit = async (data: KoperasiFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/koperasi/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setSubmitSuccess(true);
        setShowKoperasiForm(false);
        // Refresh user data to get the newly submitted koperasi
        const userResponse = await fetch('/api/auth/me');
        if (userResponse.ok) {
          const userData = await userResponse.json();
          setUser(userData.user);
        }
      } else {
        console.error('Failed to submit koperasi');
      }
    } catch (error) {
      console.error('Error submitting koperasi:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShowForm = () => {
    setShowKoperasiForm(true);
    setSubmitSuccess(false);
  };

  const handleCancelForm = () => {
    setShowKoperasiForm(false);
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { 
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        localStorage.removeItem('user');
        setUser(null);
        router.replace('/login');
      } else {
        setUser(null);
        router.replace('/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
      setUser(null);
      router.replace('/login');
    }
  };

  const handleBack = () => {
    router.push('/dashboard/low');
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'PENDING':
        return {
          text: 'Menunggu Persetujuan',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          icon: Clock
        };
      case 'AKTIF_SEHAT':
        return {
          text: 'Aktif - Sehat',
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          icon: CheckCircle
        };
      case 'AKTIF_TIDAK_SEHAT':
        return {
          text: 'Aktif - Tidak Sehat',
          color: 'text-orange-600',
          bgColor: 'bg-orange-100',
          icon: CheckCircle
        };
      case 'TIDAK_DISETUJUI':
        return {
          text: 'Tidak Disetujui',
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          icon: XCircle
        };
      default:
        return {
          text: status,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: Clock
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Show success message after submission
  if (submitSuccess) {
    return (
      <LayoutWrapper 
        userRole="LOW" 
        onRoleChange={() => {}} 
        activeSection="koperasi" 
        onSectionChange={() => {}}
        userName={user.name}
        onLogout={handleLogout}
      >
        <div className="min-h-screen flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-sm p-8 max-w-md w-full text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Pengajuan Berhasil Dikirim!
            </h2>
            <p className="text-gray-700 mb-6">
              Pengajuan koperasi Anda telah berhasil dikirim dan sedang menunggu persetujuan dari supervisor.
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div className="bg-yellow-600 h-2 rounded-full w-1/3"></div>
            </div>
            <p className="text-sm text-gray-500 mb-6">
              Status: Menunggu Persetujuan
            </p>
            <button
              onClick={handleBack}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Kembali ke Dashboard
            </button>
          </div>
        </div>
      </LayoutWrapper>
    );
  }

  // Show registration form
  if (showKoperasiForm) {
    return (
      <LayoutWrapper 
        userRole="LOW" 
        onRoleChange={() => {}} 
        activeSection="koperasi" 
        onSectionChange={() => {}}
        userName={user.name}
        onLogout={handleLogout}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <button
              onClick={handleCancelForm}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Ajukan Koperasi Baru
              </h1>
              <p className="text-gray-700">
                Isi form di bawah untuk mengajukan pendaftaran koperasi baru
              </p>
            </div>
          </div>

          {/* Form Pendaftaran */}
          <KoperasiForm
            onSubmit={handleKoperasiSubmit}
            onCancel={handleCancelForm}
            isSubmitting={isSubmitting}
          />
        </div>
      </LayoutWrapper>
    );
  }

  return (
    <LayoutWrapper 
      userRole="LOW" 
      onRoleChange={() => {}} 
      activeSection="koperasi" 
      onSectionChange={() => {}}
      userName={user.name}
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              Koperasi Saya
            </h1>
            <p className="text-gray-700 mt-1">
              Kelola koperasi yang telah Anda daftarkan
            </p>
          </div>
        </div>

        {/* Show user's koperasi if exists */}
        {user.ownedKoperasi ? (
          <>
            {/* Koperasi Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {user.ownedKoperasi.name}
                  </h2>
                  <p className="text-gray-700 mb-4">
                    {user.ownedKoperasi.description || 'Tidak ada deskripsi'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(() => {
                    const statusInfo = getStatusInfo(user.ownedKoperasi.status);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <div className={`px-3 py-1 rounded-full ${statusInfo.bgColor} ${statusInfo.color} text-sm font-medium flex items-center gap-1`}>
                        <StatusIcon className="w-4 h-4" />
                        {statusInfo.text}
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Jenis Koperasi</p>
                  <p className="text-gray-900 font-medium">{user.ownedKoperasi.type}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Total Anggota</p>
                  <p className="text-gray-900 font-medium">{user.ownedKoperasi.totalMembers.toLocaleString()} orang</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Tanggal Pendaftaran</p>
                  <p className="text-gray-900 font-medium">{new Date(user.ownedKoperasi.registrationDate).toLocaleDateString('id-ID')}</p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Alamat</p>
                    <p className="text-gray-900">{user.ownedKoperasi.address}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Penanggung Jawab</p>
                    <p className="text-gray-900">{user.ownedKoperasi.contactPerson}</p>
                    <p className="text-sm text-gray-600">{user.ownedKoperasi.contactPhone}</p>
                  </div>
                </div>
              </div>

              {/* Status specific information */}
              {user.ownedKoperasi.status === 'PENDING' && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-yellow-800">Menunggu Persetujuan</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        Pengajuan koperasi Anda sedang dalam proses review oleh supervisor. 
                        Anda akan mendapat notifikasi setelah pengajuan disetujui atau ditolak.
                      </p>
                      {user.ownedKoperasi.submissionDate && (
                        <p className="text-xs text-yellow-600 mt-2">
                          Diajukan pada: {new Date(user.ownedKoperasi.submissionDate).toLocaleDateString('id-ID')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {user.ownedKoperasi.status === 'TIDAK_DISETUJUI' && (
                <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-medium text-red-800">Pengajuan Ditolak</h4>
                      <p className="text-sm text-red-700 mt-1">
                        {user.ownedKoperasi.rejectionReason || 'Pengajuan koperasi Anda ditolak oleh supervisor.'}
                      </p>
                      <button
                        onClick={handleShowForm}
                        className="mt-3 text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition-colors"
                      >
                        Ajukan Ulang
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {(user.ownedKoperasi.status === 'AKTIF_SEHAT' || user.ownedKoperasi.status === 'AKTIF_TIDAK_SEHAT') && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-green-800">Koperasi Aktif</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Koperasi Anda telah aktif dan dapat beroperasi.
                        {user.ownedKoperasi.approvalNotes && (
                          <span className="block mt-1">
                            Catatan: {user.ownedKoperasi.approvalNotes}
                          </span>
                        )}
                      </p>
                      {user.ownedKoperasi.approvalDate && (
                        <p className="text-xs text-green-600 mt-2">
                          Disetujui pada: {new Date(user.ownedKoperasi.approvalDate).toLocaleDateString('id-ID')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Show empty state when user has no koperasi */
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Anda Belum Memiliki Koperasi Terdaftar
            </h3>
            <p className="text-gray-700 mb-8 max-w-md mx-auto">
              Mulai perjalanan koperasi Anda dengan mengajukan pendaftaran koperasi baru. 
              Proses pengajuan memerlukan persetujuan dari supervisor.
            </p>
            <button
              onClick={handleShowForm}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 mx-auto text-lg font-medium"
            >
              <Plus className="w-5 h-5" />
              Ajukan Koperasi
            </button>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg max-w-md mx-auto">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-left">
                  <h4 className="text-sm font-medium text-blue-800">Informasi Pengajuan</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    Setiap pengguna hanya dapat memiliki satu koperasi. 
                    Pengajuan akan diproses oleh supervisor dalam 1-3 hari kerja.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </LayoutWrapper>
  );
}
