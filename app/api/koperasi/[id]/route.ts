import { NextResponse } from 'next/server';
import { headers } from 'next/headers';

// Interface untuk update data koperasi
interface UpdateKoperasiData {
  id: string;
  name?: string;
  type?: 'SIMPAN_PINJAM' | 'KONSUMSI' | 'PRODUKSI' | 'JASA' | 'SERBA_USAHA';
  address?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  totalMembers?: number;
  description?: string;
  status?: 'AKTIF' | 'NONAKTIF';
}

// GET - Mendapatkan detail koperasi berdasarkan ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // TODO: Implement proper authentication check
    const headersList = await headers();
    const cookie = headersList.get('cookie') || '';
    
    // Simulasi data koperasi berdasarkan ID
    const mockKoperasiData = {
      'kop-1': {
        id: 'kop-1',
        name: 'Koperasi Makmur Jaya',
        type: 'SIMPAN_PINJAM',
        status: 'AKTIF',
        legalStatus: 'LEGAL',
        totalMembers: 234,
        registrationDate: new Date('2024-01-15'),
        lastActivity: new Date('2024-03-15T10:30:00Z'),
        address: 'Jl. Makmur No. 123, Jakarta Barat',
        contactPerson: 'Ahmad Suripto',
        contactPhone: '081234567890',
        contactEmail: 'info@makmurjaya.com',
        description: 'Koperasi yang bergerak di bidang simpan pinjam untuk membantu anggota dalam hal finansial',
        establishmentDate: new Date('2020-05-15'),
        registrarId: 'user-low-1',
      },
      'kop-2': {
        id: 'kop-2',
        name: 'Koperasi Tani Sejahtera',
        type: 'PRODUKSI',
        status: 'AKTIF',
        legalStatus: 'LEGAL',
        totalMembers: 156,
        registrationDate: new Date('2024-02-20'),
        lastActivity: new Date('2024-03-14T14:20:00Z'),
        address: 'Jl. Tani Makmur No. 456, Jakarta Barat',
        contactPerson: 'Siti Aminah',
        contactPhone: '081234567891',
        contactEmail: 'info@tanisejahtera.com',
        description: 'Koperasi yang bergerak di bidang produksi pertanian dan pengolahan hasil tani',
        establishmentDate: new Date('2021-08-10'),
        registrarId: 'user-low-1',
      },
      'kop-3': {
        id: 'kop-3',
        name: 'Koperasi Konsumen Mandiri',
        type: 'KONSUMSI',
        status: 'AKTIF',
        legalStatus: 'LEGAL',
        totalMembers: 89,
        registrationDate: new Date('2024-03-10'),
        lastActivity: new Date('2024-03-10T09:15:00Z'),
        address: 'Jl. Konsumen No. 789, Jakarta Barat',
        contactPerson: 'Budi Santoso',
        contactPhone: '081234567892',
        contactEmail: 'info@konsumenmandiri.com',
        description: 'Koperasi yang menyediakan kebutuhan konsumsi sehari-hari bagi anggota',
        establishmentDate: new Date('2023-11-20'),
        registrarId: 'user-low-1',
      },
    };

    const koperasiData = mockKoperasiData[id as keyof typeof mockKoperasiData];
    
    if (!koperasiData) {
      return NextResponse.json(
        { error: 'Koperasi tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: koperasiData
    });

  } catch (error) {
    console.error('Error fetching koperasi detail:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat mengambil data koperasi'
    }, { status: 500 });
  }
}

// PUT - Update data koperasi
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    // TODO: Implement proper authentication check
    const headersList = await headers();
    const cookie = headersList.get('cookie') || '';
    
    const {
      name,
      type,
      address,
      contactPerson,
      contactPhone,
      contactEmail,
      totalMembers,
      description,
      status
    }: UpdateKoperasiData = body;

    // Validasi input yang diperlukan
    if (name && name.trim().length < 3) {
      return NextResponse.json(
        { error: 'Nama koperasi minimal 3 karakter' },
        { status: 400 }
      );
    }

    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return NextResponse.json(
        { error: 'Format email tidak valid' },
        { status: 400 }
      );
    }

    if (contactPhone && !/^(\+62|62|0)8[1-9][0-9]{6,9}$/.test(contactPhone)) {
      return NextResponse.json(
        { error: 'Format nomor telepon tidak valid' },
        { status: 400 }
      );
    }

    if (totalMembers && totalMembers < 20) {
      return NextResponse.json(
        { error: 'Minimum 20 anggota untuk koperasi' },
        { status: 400 }
      );
    }

    // Simulasi update data
    const updatedData = {
      id,
      name: name || 'Koperasi Updated',
      type: type || 'SIMPAN_PINJAM',
      status: status || 'AKTIF', // Role LOW dapat mengubah status langsung
      legalStatus: 'LEGAL', // Tetap legal untuk role LOW
      address: address || 'Alamat updated',
      contactPerson: contactPerson || 'Person updated',
      contactPhone: contactPhone || '081234567890',
      contactEmail: contactEmail || 'updated@email.com',
      totalMembers: totalMembers || 20,
      description: description || 'Deskripsi updated',
      lastActivity: new Date(),
      updatedAt: new Date(),
    };

    // Log aktivitas update
    const activityLog = {
      id: `act-update-${Date.now()}`,
      title: 'Update Data Koperasi',
      description: `Data koperasi ${updatedData.name} berhasil diperbarui`,
      date: new Date(),
      type: 'OTHER' as const,
      status: 'COMPLETED' as const,
      koperasiId: id,
    };

    console.log('Koperasi updated:', updatedData);
    console.log('Activity log:', activityLog);

    return NextResponse.json({
      success: true,
      message: 'Data koperasi berhasil diperbarui',
      data: updatedData
    });

  } catch (error) {
    console.error('Error updating koperasi:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat memperbarui data koperasi'
    }, { status: 500 });
  }
}

// DELETE - Nonaktifkan koperasi (untuk role LOW)
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // TODO: Implement proper authentication check
    const headersList = await headers();
    const cookie = headersList.get('cookie') || '';
    
    // Role LOW hanya bisa menonaktifkan, tidak benar-benar menghapus
    const deactivatedData = {
      id,
      status: 'NONAKTIF',
      lastActivity: new Date(),
      updatedAt: new Date(),
    };

    // Log aktivitas deactivation
    const activityLog = {
      id: `act-deactivate-${Date.now()}`,
      title: 'Koperasi Dinonaktifkan',
      description: `Koperasi ID ${id} telah dinonaktifkan`,
      date: new Date(),
      type: 'OTHER' as const,
      status: 'COMPLETED' as const,
      koperasiId: id,
    };

    console.log('Koperasi deactivated:', deactivatedData);
    console.log('Activity log:', activityLog);

    return NextResponse.json({
      success: true,
      message: 'Koperasi berhasil dinonaktifkan',
      data: deactivatedData
    });

  } catch (error) {
    console.error('Error deactivating koperasi:', error);
    
    return NextResponse.json({
      error: 'Terjadi kesalahan saat menonaktifkan koperasi'
    }, { status: 500 });
  }
}
