import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

// Interface untuk data koperasi baru
interface NewKoperasiData {
  name: string;
  type: 'SIMPAN_PINJAM' | 'KONSUMSI' | 'PRODUKSI' | 'JASA' | 'SERBA_USAHA';
  address: string;
  contactPerson: string;
  contactPhone: string;
  contactEmail: string;
  totalMembers: number;
  description: string;
  establishmentDate: string;
}

export async function POST(request: Request) {
  try {
    // Verifikasi user login dan role
    const headersList = await headers();
    const cookie = headersList.get('cookie') || '';
    
    // TODO: Implement proper authentication check
    // Untuk sementara kita simulasi user yang login
    const mockUserId = 'user-low-1'; // ID user dengan role LOW
    
    // Cek apakah user sudah punya koperasi
    const existingKoperasi = await checkUserHasKoperasi(mockUserId);
    if (existingKoperasi) {
      return NextResponse.json(
        { 
          error: 'Anda sudah memiliki koperasi. Setiap user hanya dapat mengajukan satu koperasi.',
          existingKoperasi: existingKoperasi
        },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    
    // Validasi data yang diperlukan
    const {
      name,
      type,
      address,
      contactPerson,
      contactPhone,
      contactEmail,
      totalMembers,
      description,
      establishmentDate
    }: NewKoperasiData = body;

    // Validasi input
    if (!name || !type || !address || !contactPerson || !contactPhone || !contactEmail) {
      return NextResponse.json(
        { error: 'Semua field wajib harus diisi' },
        { status: 400 }
      );
    }

    if (totalMembers < 20) {
      return NextResponse.json(
        { error: 'Minimum 20 anggota untuk mendirikan koperasi' },
        { status: 400 }
      );
    }

    // Validasi format email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return NextResponse.json(
        { error: 'Format email tidak valid' },
        { status: 400 }
      );
    }

    // Validasi format nomor telepon Indonesia
    const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,9}$/;
    if (!phoneRegex.test(contactPhone)) {
      return NextResponse.json(
        { error: 'Format nomor telepon tidak valid' },
        { status: 400 }
      );
    }

    // Generate ID untuk koperasi baru
    const koperasiId = `kop-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Data koperasi baru yang akan disimpan
    const newKoperasi = {
      id: koperasiId,
      name: name.trim(),
      type,
      status: 'PENDING' as const, // Status awal adalah PENDING menunggu approval admin
      legalStatus: 'NOT_SUBMITTED' as const,
      totalMembers,
      registrationDate: new Date(),
      submissionDate: new Date(), // Tanggal pengajuan
      lastActivity: new Date(),
      address: address.trim(),
      contactPerson: contactPerson.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail.trim(),
      description: description.trim(),
      establishmentDate: new Date(establishmentDate),
      ownerId: mockUserId, // Relasi one-to-one dengan user
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // TODO: Simpan ke database
    // Untuk sementara kita simulasi penyimpanan berhasil
    console.log('Koperasi baru diajukan:', newKoperasi);

    // Log aktivitas pengajuan
    const activityLog = {
      id: `act-${Date.now()}`,
      title: 'Pengajuan Koperasi Baru',
      description: `Koperasi ${name} diajukan untuk persetujuan admin`,
      date: new Date(),
      type: 'EVENT' as const,
      status: 'COMPLETED' as const,
      koperasiId: koperasiId,
      userId: mockUserId,
    };

    console.log('Activity log:', activityLog);

    // Response sukses
    return NextResponse.json({
      success: true,
      message: 'Pengajuan koperasi berhasil disubmit. Menunggu persetujuan admin.',
      data: {
        koperasiId: newKoperasi.id,
        name: newKoperasi.name,
        status: newKoperasi.status,
        submissionDate: newKoperasi.submissionDate,
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error registering koperasi:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan internal server',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    }, { status: 500 });
  }
}

// Helper function untuk cek apakah user sudah punya koperasi
async function checkUserHasKoperasi(userId: string) {
  // Mock data untuk simulasi
  const userKoperasiMap = {
    'user-low-1': null, // User ini belum punya koperasi
    'user-low-2': {
      id: 'kop-existing-1',
      name: 'Koperasi Existing',
      status: 'PENDING'
    }
  };
  
  return userKoperasiMap[userId as keyof typeof userKoperasiMap] || null;
}

// GET endpoint untuk mengambil koperasi milik user yang login
export async function GET(request: Request) {
  try {
    // TODO: Implement proper authentication check
    const mockUserId = 'user-low-1';

    // Mock data koperasi yang dimiliki user
    const userKoperasi = {
      id: 'kop-pending-1',
      name: 'Koperasi Harapan Bersama',
      type: 'SIMPAN_PINJAM',
      status: 'PENDING',
      legalStatus: 'NOT_SUBMITTED',
      totalMembers: 45,
      registrationDate: new Date('2024-03-15'),
      submissionDate: new Date('2024-03-15'),
      lastActivity: new Date('2024-03-15T10:30:00Z'),
      address: 'Jl. Harapan No. 123, Jakarta Barat',
      contactPerson: 'Ahmad Suripto',
      contactPhone: '081234567890',
      contactEmail: 'info@harapanbersama.com',
      description: 'Koperasi simpan pinjam untuk membantu anggota dalam bidang finansial',
      ownerId: mockUserId,
    };

    return NextResponse.json({
      success: true,
      data: userKoperasi, // Single koperasi, bukan array
      hasKoperasi: true
    });

  } catch (error) {
    console.error('Error fetching user koperasi:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat mengambil data koperasi'
    }, { status: 500 });
  }
}
