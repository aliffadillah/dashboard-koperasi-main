import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

// Interface untuk approval data
interface ApprovalData {
  koperasiId: string;
  action: 'APPROVE_SEHAT' | 'APPROVE_TIDAK_SEHAT' | 'REJECT';
  notes?: string;
  rejectionReason?: string;
}

// POST - Approve atau reject koperasi (hanya untuk role HIGH)
export async function POST(request: Request) {
  try {
    // Verifikasi user login dan role
    const headersList = await headers();
    const cookie = headersList.get('cookie') || '';
    
    // TODO: Implement proper authentication check untuk role HIGH
    const mockAdminId = 'admin-high-1';
    
    const body = await request.json();
    const { koperasiId, action, notes, rejectionReason }: ApprovalData = body;

    // Validasi input
    if (!koperasiId || !action) {
      return NextResponse.json(
        { error: 'ID koperasi dan aksi wajib diisi' },
        { status: 400 }
      );
    }

    if (action === 'REJECT' && !rejectionReason) {
      return NextResponse.json(
        { error: 'Alasan penolakan wajib diisi untuk aksi reject' },
        { status: 400 }
      );
    }

    // Mock data koperasi yang akan di-approve/reject
    const mockKoperasiData = {
      'kop-pending-1': {
        id: 'kop-pending-1',
        name: 'Koperasi Harapan Bersama',
        type: 'SIMPAN_PINJAM',
        status: 'PENDING',
        ownerId: 'user-low-1',
        submissionDate: new Date('2024-03-15'),
      },
      'kop-pending-2': {
        id: 'kop-pending-2',
        name: 'Koperasi Maju Mandiri',
        type: 'PRODUKSI',
        status: 'PENDING',
        ownerId: 'user-low-2',
        submissionDate: new Date('2024-03-16'),
      }
    };

    const koperasiData = mockKoperasiData[koperasiId as keyof typeof mockKoperasiData];
    
    if (!koperasiData) {
      return NextResponse.json(
        { error: 'Koperasi tidak ditemukan' },
        { status: 404 }
      );
    }

    if (koperasiData.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Koperasi sudah diproses sebelumnya' },
        { status: 400 }
      );
    }

    // Tentukan status baru berdasarkan aksi
    let newStatus: string;
    let message: string;
    
    switch (action) {
      case 'APPROVE_SEHAT':
        newStatus = 'AKTIF_SEHAT';
        message = 'Koperasi disetujui dengan status Aktif - Sehat';
        break;
      case 'APPROVE_TIDAK_SEHAT':
        newStatus = 'AKTIF_TIDAK_SEHAT';
        message = 'Koperasi disetujui dengan status Aktif - Tidak Sehat';
        break;
      case 'REJECT':
        newStatus = 'TIDAK_DISETUJUI';
        message = 'Koperasi ditolak';
        break;
      default:
        return NextResponse.json(
          { error: 'Aksi tidak valid' },
          { status: 400 }
        );
    }

    // Update data koperasi
    const updatedKoperasi = {
      ...koperasiData,
      status: newStatus,
      approvalDate: new Date(),
      approvalNotes: notes || '',
      rejectionReason: action === 'REJECT' ? rejectionReason : null,
      lastActivity: new Date(),
      updatedAt: new Date(),
    };

    // Log aktivitas approval
    const activityLog = {
      id: `act-approval-${Date.now()}`,
      title: `Koperasi ${action === 'REJECT' ? 'Ditolak' : 'Disetujui'}`,
      description: `${koperasiData.name} ${message.toLowerCase()} oleh admin`,
      date: new Date(),
      type: 'EVENT' as const,
      status: 'COMPLETED' as const,
      koperasiId: koperasiId,
      adminId: mockAdminId,
    };

    // TODO: Simpan ke database
    console.log('Koperasi approval processed:', updatedKoperasi);
    console.log('Activity log:', activityLog);

    return NextResponse.json({
      success: true,
      message: message,
      data: {
        koperasiId: updatedKoperasi.id,
        name: updatedKoperasi.name,
        status: updatedKoperasi.status,
        approvalDate: updatedKoperasi.approvalDate,
        approvalNotes: updatedKoperasi.approvalNotes,
        rejectionReason: updatedKoperasi.rejectionReason,
      }
    });

  } catch (error) {
    console.error('Error processing approval:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat memproses approval'
    }, { status: 500 });
  }
}

// GET - Mendapatkan daftar koperasi yang pending approval (untuk role HIGH)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status') || 'PENDING';
    
    // TODO: Implement proper authentication check untuk role HIGH
    
    // Mock data koperasi pending approval
    const mockPendingKoperasi = [
      {
        id: 'kop-pending-1',
        name: 'Koperasi Harapan Bersama',
        type: 'SIMPAN_PINJAM',
        status: 'PENDING',
        legalStatus: 'NOT_SUBMITTED',
        totalMembers: 45,
        registrationDate: new Date('2024-03-15'),
        submissionDate: new Date('2024-03-15'),
        address: 'Jl. Harapan No. 123, Jakarta Barat',
        contactPerson: 'Ahmad Suripto',
        contactPhone: '081234567890',
        contactEmail: 'info@harapanbersama.com',
        description: 'Koperasi simpan pinjam untuk membantu anggota dalam bidang finansial',
        ownerId: 'user-low-1',
        ownerName: 'Ahmad Fadillah',
        ownerEmail: 'ahmad@email.com',
      },
      {
        id: 'kop-pending-2',
        name: 'Koperasi Maju Mandiri',
        type: 'PRODUKSI',
        status: 'PENDING',
        legalStatus: 'NOT_SUBMITTED',
        totalMembers: 67,
        registrationDate: new Date('2024-03-16'),
        submissionDate: new Date('2024-03-16'),
        address: 'Jl. Maju No. 456, Jakarta Timur',
        contactPerson: 'Siti Nurhaliza',
        contactPhone: '081234567891',
        contactEmail: 'info@majumandiri.com',
        description: 'Koperasi produksi untuk membantu anggota dalam bidang usaha',
        ownerId: 'user-low-2',
        ownerName: 'Budi Santoso',
        ownerEmail: 'budi@email.com',
      },
      {
        id: 'kop-approved-1',
        name: 'Koperasi Sejahtera',
        type: 'KONSUMSI',
        status: 'AKTIF_SEHAT',
        legalStatus: 'LEGAL',
        totalMembers: 123,
        registrationDate: new Date('2024-03-10'),
        submissionDate: new Date('2024-03-10'),
        approvalDate: new Date('2024-03-12'),
        approvalNotes: 'Semua dokumen lengkap dan koperasi dalam kondisi baik',
        address: 'Jl. Sejahtera No. 789, Jakarta Selatan',
        contactPerson: 'Indira Sari',
        contactPhone: '081234567892',
        contactEmail: 'info@sejahtera.com',
        description: 'Koperasi konsumsi untuk kebutuhan sehari-hari anggota',
        ownerId: 'user-low-3',
        ownerName: 'Indira Sari',
        ownerEmail: 'indira@email.com',
      },
    ];

    // Filter berdasarkan status
    let filteredData = mockPendingKoperasi;
    if (status && status !== 'ALL') {
      filteredData = filteredData.filter(k => k.status === status);
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: paginatedData,
      pagination: {
        page,
        limit,
        total: filteredData.length,
        totalPages: Math.ceil(filteredData.length / limit),
      },
      summary: {
        pending: mockPendingKoperasi.filter(k => k.status === 'PENDING').length,
        approved_sehat: mockPendingKoperasi.filter(k => k.status === 'AKTIF_SEHAT').length,
        approved_tidak_sehat: mockPendingKoperasi.filter(k => k.status === 'AKTIF_TIDAK_SEHAT').length,
        rejected: mockPendingKoperasi.filter(k => k.status === 'TIDAK_DISETUJUI').length,
      }
    });

  } catch (error) {
    console.error('Error fetching approval list:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat mengambil data approval'
    }, { status: 500 });
  }
}
