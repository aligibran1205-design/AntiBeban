// Multi-Account Mock Database for AntiBeban (Default Natural State - Empty Projects & Groups)

const MockDatabase = {
    // 1. Akun Mahasiswa (Budi Santoso)
    acc_mahasiswa: {
        id: "acc_mahasiswa",
        name: "Budi Santoso",
        role: "Pelajar",
        level: "Mahasiswa",
        institution: "Universitas Indonesia",
        contributionScore: 100,
        badges: ["New Member"],
        contributionBreakdown: { taskCompleted: 100, earlyBonus: 0 },
        notifications: [
            { id: "n_new_1", text: "Selamat datang di AntiBeban! Buat project pertama Anda.", time: "Baru saja", unread: true }
        ],
        projects: [],
        currentProjectDetails: null
    },

    // 2. Akun Siswa SMA (Siti Aminah)
    acc_sma: {
        id: "acc_sma",
        name: "Siti Aminah",
        role: "Pelajar",
        level: "SMA",
        institution: "SMA Negeri 1 Jakarta",
        contributionScore: 100,
        badges: ["New Member"],
        contributionBreakdown: { taskCompleted: 100, earlyBonus: 0 },
        notifications: [
            { id: "n_new_2", text: "Selamat datang di AntiBeban! Buat kelompok belajar Anda sekarang.", time: "Baru saja", unread: true }
        ],
        projects: [],
        currentProjectDetails: null
    },

    // 3. Akun Siswa SMP (Rizky Pratama)
    acc_smp: {
        id: "acc_smp",
        name: "Rizky Pratama",
        role: "Pelajar",
        level: "SMP",
        institution: "SMP Negeri 2 Bandung",
        contributionScore: 100,
        badges: ["New Member"],
        contributionBreakdown: { taskCompleted: 100, earlyBonus: 0 },
        notifications: [
            { id: "n_new_3", text: "Selamat datang di AntiBeban! Mulai tugas kelompok IPA atau IPS Anda.", time: "Baru saja", unread: true }
        ],
        projects: [],
        currentProjectDetails: null
    },

    // 4. Akun Guru / Dosen (Dr. Irwan Setiawan)
    acc_teacher: {
        id: "acc_teacher",
        name: "Dr. Irwan Setiawan",
        role: "Pengajar",
        level: "Pengajar / Dosen",
        institution: "Universitas Indonesia",
        contributionScore: 100,
        badges: ["Verifier Academic"],
        contributionBreakdown: { taskCompleted: 100, earlyBonus: 0 },
        notifications: [
            { id: "n_new_4", text: "Selamat datang di Panel Guru! Pantau penilaian kontribusi siswa di sini.", time: "Baru saja", unread: true }
        ],
        projects: [],
        currentProjectDetails: null
    }
};

// Pointer ke Akun Aktif saat ini (default: Mahasiswa)
let CurrentAccount = MockDatabase.acc_mahasiswa;
const MockData = CurrentAccount;
