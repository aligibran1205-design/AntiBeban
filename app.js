// Main Application Logic - AntiBeban SPA 3.1 with Dynamic Mock State

class AdilService {
    constructor() {
        this.apiKey = 'AQ.Ab8RN6J8l8umFJQGc0RWuqLeWNoqieUzRYrbz_iKXy075EFy9Q';
    }

    async generateTaskBreakdown(topic, level) {
        if (this.apiKey) {
            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${this.apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Break down the group project topic "${topic}" for educational level "${level}" into 4 subtasks with recommended weights (%) summing to exactly 100%. Return strictly JSON array like: [{"title":"...", "weight": 25, "daysNeeded": 3}]`
                            }]
                        }]
                    })
                });
                const data = await response.json();
                const text = data.candidates[0].content.parts[0].text;
                const jsonMatch = text.match(/\[.*\]/s);
                if (jsonMatch) return JSON.parse(jsonMatch[0]);
            } catch (err) {
                console.warn('Adil API call fallback to Smart Engine:', err);
            }
        }

        // Smart Engine Fallback (Realtime AI Generation Simulation)
        return [
            { title: `Pendahuluan & Konsep dasar: ${topic}`, weight: 25, daysNeeded: 3 },
            { title: `Pengumpulan Data & Studi Literatur: ${topic}`, weight: 30, daysNeeded: 5 },
            { title: `Analisis & Pembahasan Utama`, weight: 30, daysNeeded: 4 },
            { title: `Penyusunan Laporan Akhir & Slide Presentasi`, weight: 15, daysNeeded: 2 }
        ];
    }

    async auditWorkload(project) {
        if (!project || !project.tasks || project.tasks.length === 0) {
            return {
                fairnessRating: "Belum Ada Data (0%)",
                recommendation: "Tambahkan tugas kelompok terlebih dahulu untuk memulai audit beban kerja oleh Adil AI.",
                totalWeight: 0,
                summaryText: "Tidak ada tugas aktif dalam proyek kelompok ini."
            };
        }

        const tasks = project.tasks;
        const totalWeight = tasks.reduce((sum, t) => sum + t.weight, 0);
        
        // Dynamic audit scoring based on weight balance
        const weights = tasks.map(t => t.weight);
        const maxWeight = Math.max(...weights);
        const minWeight = Math.min(...weights);
        const diff = maxWeight - minWeight;

        let fairnessRating = "Sangat Seimbang (95%)";
        let recommendation = "Pembagian tugas kelompok sudah proporsional. Seluruh anggota memiliki beban kerja yang wajar.";

        if (diff > 20) {
            fairnessRating = "Perlu Penyesuaian (68%)";
            recommendation = `Perbedaan bobot tugas antar anggota terlalu besar (selisih ${diff}%). Adil AI menyarankan menyeimbangkan kembali tugas utama agar pembagian kerja lebih adil.`;
        }

        return {
            fairnessRating,
            recommendation,
            totalWeight,
            summaryText: `Adil AI telah menganalisis ${tasks.length} unit tugas pada "${project.name}". Kontrak tim dialokasikan dengan total bobot ${totalWeight}%.`
        };
    }

    async generateChatResponse(projectContext, chatHistory) {
        if (!this.apiKey) {
            return "Maaf, API Key belum dikonfigurasi.";
        }
        
        try {
            const systemInstruction = `Anda adalah Adil AI, asisten pendukung belajar kelompok dan kecerdasan buatan serbaguna (seperti Gemini AI) yang asyik, bersahabat, cerdas, dan tidak kaku untuk siswa/mahasiswa Indonesia.
Gunakan gaya bahasa santai namun tetap sopan dan suportif (gunakan panggilan 'aku'/'Adil' dan 'kamu'/'kalian').

Anda dapat diajak mengobrol dan menjawab pertanyaan UMUM apa saja secara luas (seperti sains, teknologi, matematika, sejarah, pemrograman/coding, bahasa, dll.), tidak terbatas pada proyek saja.

Informasi Proyek Aktif saat ini (Gunakan ini HANYA jika pengguna menanyakan hal yang berkaitan dengan kelompok/tugas proyek mereka):
- Nama Proyek: "${projectContext.projectName}"
- Mata Pelajaran: "${projectContext.subject}"
- Anggota Kelompok: ${projectContext.members}
- Daftar Tugas: ${projectContext.tasks}

Tugas utama Anda:
1. Menjawab pertanyaan umum, menjelaskan materi pelajaran, membuatkan contoh kode/coding, dan membantu pekerjaan rumah secara luas dan akurat.
2. Membantu memberikan ide materi, draf presentasi, outline tugas, dan pemecahan tugas proyek kelompok jika ditanyakan.
3. Membantu memberikan solusi pembagian kerja proyek secara adil.
4. Menjadi mediator konflik jika ada anggota kelompok yang pasif.

Meskipun menjawab pertanyaan umum, selalulah merespon dengan gaya bahasa yang asyik dan cerdas layaknya teman diskusi sekelas yang menyenangkan!`;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: chatHistory,
                    systemInstruction: {
                        parts: [{ text: systemInstruction }]
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts) {
                return data.candidates[0].content.parts[0].text;
            }
            throw new Error('Invalid AI response structure');
        } catch (err) {
            console.warn('Adil AI Chat error fallback:', err);
            // Fallback smart responses
            const lastUserMsg = chatHistory[chatHistory.length - 1].parts[0].text;
            const lowerMsg = lastUserMsg.toLowerCase();
            if (lowerMsg.includes('konflik') || lowerMsg.includes('pasif') || lowerMsg.includes('beban')) {
                return `Sebagai asisten kelompok kalian, aku saranin buat diskusiin beban kerja secara terbuka di tab 'Kontrak Tim'. Kalau ada anggota yang beneran pasif dan pas ditanya ga respon, kalian bisa pakai tombol 'Laporkan Beban' di tab Anggota buat potong skor kontribusi mereka secara otomatis. Semangat ya!`;
            } else if (lowerMsg.includes('presentasi') || lowerMsg.includes('slide') || lowerMsg.includes('makalah')) {
                return `Buat presentasi proyek "${projectContext.projectName}", mending bagi pembicara berdasarkan tugas yang masing-masing dikerjain. Contohnya, ${projectContext.members.split(',')[0]} jelasin bagian pembuka, trus yang lain lanjut jelasin tugas spesifik mereka biar adil dan dapet porsi ngomong yang sama.`;
            }
            return `Mending tim kalian bagi materi proyek "${projectContext.projectName}" (${projectContext.subject}) jadi tugas-tugas kecil dengan bobot seimbang di tab Tugas. Pastiin semua anggota kelompok udah setujui kontrak biar ga ada yang merasa terbebani sendiri ya!`;
        }
    }
}

const adilAI = new AdilService();

class App {
    constructor() {
        this.appElement = document.getElementById('app');
        this.currentRoute = '';
        this.isLoggedIn = false;
        this.activeAccount = MockDatabase.acc_mahasiswa;
        
        // Initialize dynamic project registry and load existing ones if they exist
        window.projectRegistry = [];
        const accounts = [MockDatabase.acc_mahasiswa, MockDatabase.acc_sma, MockDatabase.acc_smp, MockDatabase.acc_teacher];
        accounts.forEach(acc => {
            if (acc.currentProjectDetails) {
                if (!acc.currentProjectDetails.invitationCode) {
                    acc.currentProjectDetails.invitationCode = "AB-" + Math.floor(1000 + Math.random() * 9000);
                }
                window.projectRegistry.push(acc.currentProjectDetails);
            }
        });
        
        // Active dynamic project ID pointer
        this.activeProjectId = null;
        this.aiGeneratedTasks = null;
        this.tempTaskProofId = null;
        this.init();
    }

    // --- Custom Interactive Cursor Logic ---
    initCursor() {
        const orb = document.getElementById('cursor-glow-orb');
        if (!orb) return;

        let mouseX = -100, mouseY = -100;
        let orbX = -100, orbY = -100;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            orb.classList.remove('cursor-hidden');
        });

        document.addEventListener('mouseleave', () => {
            orb.classList.add('cursor-hidden');
        });
        document.addEventListener('mouseenter', () => {
            orb.classList.remove('cursor-hidden');
        });

        const renderOrb = () => {
            orbX += (mouseX - orbX) * 0.12;
            orbY += (mouseY - orbY) * 0.12;
            orb.style.transform = `translate(${orbX}px, ${orbY}px) translate(-50%, -50%)`;
            requestAnimationFrame(renderOrb);
        };
        requestAnimationFrame(renderOrb);

        document.addEventListener('mouseover', (e) => {
            const target = e.target.closest('button, a, input, select, .surface, .tab, .task-item, .user-menu-trigger, .auth-tab, .hero-preview-card, .faq-question, .step-card, .demo-acc-btn, .ai-btn');
            if (target) {
                orb.classList.add('hovered');
            } else {
                orb.classList.remove('hovered');
            }
        });
    }

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        
        if (!window.location.hash) {
            window.location.hash = '#/landing';
        } else {
            this.handleRoute();
        }
    }

    handleRoute() {
        const hash = window.location.hash;
        this.currentRoute = hash;

        let content = '';

        if (hash.startsWith('#/landing') || hash === '') {
            content = this.renderLandingNavbar() + this.renderLanding() + this.renderLandingFooter();
        } else if (hash === '#/auth') {
            content = this.renderAuth(false);
        } else if (hash === '#/register') {
            content = this.renderAuth(true);
        } else if (hash === '#/dashboard') {
            if (!this.isLoggedIn) { window.location.hash = '#/auth'; return; }
            content = this.renderNavbar() + this.renderDashboard();
        } else if (hash === '#/project') {
            if (!this.isLoggedIn) { window.location.hash = '#/auth'; return; }
            if (this.activeProjectId) {
                const foundProj = window.projectRegistry.find(p => p.id === this.activeProjectId);
                if (foundProj) {
                    this.activeAccount.currentProjectDetails = foundProj;
                }
            }
            content = this.renderNavbar() + this.renderProject();
        } else {
            content = this.renderLandingNavbar() + this.renderLanding() + this.renderLandingFooter();
        }

        content += this.renderModals();

        this.appElement.innerHTML = content;
        this.attachEventListeners(hash);
    }

    // --- Dynamic Scoring Recalculation ---
    recalculateScore() {
        const acc = this.activeAccount;
        const project = acc.currentProjectDetails;
        if (!project || !project.tasks || project.tasks.length === 0) {
            acc.contributionScore = 100;
            acc.contributionBreakdown = { taskCompleted: 100, earlyBonus: 0 };
            return;
        }

        const totalTasksWeight = project.tasks.reduce((sum, t) => sum + t.weight, 0);
        
        // Sum weights of completed tasks assigned to active user
        const userCompletedWeight = project.tasks
            .filter(t => t.assignee === acc.name && t.status === 'COMPLETED')
            .reduce((sum, t) => sum + t.weight, 0);

        const totalUserTasksWeight = project.tasks
            .filter(t => t.assignee === acc.name)
            .reduce((sum, t) => sum + t.weight, 0);

        if (totalUserTasksWeight === 0) {
            acc.contributionScore = 100;
            acc.contributionBreakdown = { taskCompleted: 100, earlyBonus: 0 };
            return;
        }

        // Proportional score
        const baseScore = Math.round((userCompletedWeight / totalUserTasksWeight) * 90);
        const speedBonus = userCompletedWeight > 0 ? 10 : 0; // Simple speed bonus indicator

        acc.contributionScore = baseScore + speedBonus;
        acc.contributionBreakdown = { taskCompleted: baseScore, earlyBonus: speedBonus };
    }

    // --- Account Switching Action ---
    switchAccount(accountKey) {
        if (MockDatabase[accountKey]) {
            this.activeAccount = MockDatabase[accountKey];
            this.isLoggedIn = true;
            this.activeProjectId = this.activeAccount.projects[0] ? this.activeAccount.projects[0].id : null;
            this.recalculateScore();
            window.location.hash = '#/dashboard';
        }
    }

    handleLoginSubmit() {
        this.isLoggedIn = true;
        this.activeProjectId = this.activeAccount.projects[0] ? this.activeAccount.projects[0].id : null;
        this.recalculateScore();
        window.location.hash = '#/dashboard';
    }

    handleRegisterSubmit(e) {
        e.preventDefault();
        const nameInput = document.getElementById('reg-name');
        const instInput = document.getElementById('reg-inst');
        const levelInput = document.getElementById('reg-level');
        const roleInput = document.getElementById('reg-role');

        const newAccount = {
            id: "acc_new_" + Date.now(),
            name: nameInput && nameInput.value ? nameInput.value : "Pengguna Baru",
            role: roleInput ? roleInput.value : "Pelajar",
            level: levelInput ? levelInput.value : "SMA",
            institution: instInput && instInput.value ? instInput.value : "Sekolah Baru",
            contributionScore: 100,
            badges: ["New Member"],
            contributionBreakdown: { taskCompleted: 100, earlyBonus: 0 },
            notifications: [
                { id: "n_new", text: "Selamat datang! Silakan buat kelompok belajar Anda.", time: "Baru saja", unread: true }
            ],
            projects: [],
            currentProjectDetails: null
        };

        MockDatabase[newAccount.id] = newAccount;
        this.activeAccount = newAccount;
        this.isLoggedIn = true;
        this.activeProjectId = null;
        window.location.hash = '#/dashboard';
    }

    handleLogout() {
        this.isLoggedIn = false;
        const userDropdown = document.getElementById('user-dropdown');
        if (userDropdown) userDropdown.classList.remove('active');
        this.openModal('modal-logout-confirm');
    }

    confirmLogoutAction() {
        this.closeModal('modal-logout-confirm');
        window.location.hash = '#/landing';
    }

    // --- Dynamic Project Creation Manual ---
    createProjectManual(e) {
        e.preventDefault();
        const nameVal = document.getElementById('new-proj-name').value;
        const subVal = document.getElementById('new-proj-subject').value;
        
        const newProjId = "p_dyn_" + Date.now();
        const invitationCode = "AB-" + Math.floor(1000 + Math.random() * 9000);
        const newProj = {
            id: newProjId,
            name: nameVal,
            subject: subVal,
            status: "ACTIVE",
            progress: 0,
            nextDeadline: "2026-08-28",
            membersCount: 3
        };

        const projectDetails = {
            id: newProjId,
            name: nameVal,
            subject: subVal,
            status: "ACTIVE",
            finalDeadline: "2026-08-30",
            invitationCode: invitationCode,
            members: [
                { id: "u_m1", name: this.activeAccount.name, role: "Leader" },
                { id: "u_m2", name: "Andi Pratama", role: "Member" },
                { id: "u_m3", name: "Siti Rahma", role: "Member" }
            ],
            tasks: [],
            contract: {
                status: "LOCKED",
                content: `ANTI BEBAN - DIGITAL TEAM CONTRACT
 
Project: ${nameVal}
Sekolah/Kampus: ${this.activeAccount.institution}
 
Daftar Tugas Kelompok:
(Belum ada tugas kelompok. Silakan tambahkan tugas secara manual di tab Tugas.)`,
                approvals: [
                    { user: this.activeAccount.name, status: "APPROVED", date: "2026-08-11" }
                ]
            },
            activityLog: [
                { id: "a_dyn_1", user: this.activeAccount.name, action: `membuat project kelompok "${nameVal}" secara manual`, date: new Date().toISOString().slice(0, 16).replace('T', ' ') }
            ]
        };

        window.projectRegistry.push(projectDetails);

        this.activeAccount.projects.push(newProj);
        this.activeAccount.currentProjectDetails = projectDetails;
        this.activeProjectId = newProjId;

        this.recalculateScore();
        this.closeModal('modal-create-project');
        window.location.hash = '#/project';
    }

    // --- Adil AI Actions ---
    async triggerAdilBreakdown() {
        const topicInput = document.getElementById('new-proj-name');
        if (!topicInput || !topicInput.value.trim()) {
            alert('Silakan isi Nama / Topik Project terlebih dahulu!');
            if (topicInput) {
                topicInput.focus();
                topicInput.style.borderColor = 'var(--color-danger)';
                topicInput.addEventListener('input', function resetBorder() {
                    topicInput.style.borderColor = '';
                    topicInput.removeEventListener('input', resetBorder);
                });
            }
            return;
        }

        const topic = topicInput.value.trim();
        const container = document.getElementById('adil-tasks-preview');

        if (container) {
            container.innerHTML = `<div style="text-align:center; padding:1.5rem; color:var(--color-cyan-400); font-weight:600;"><span class="material-symbols-outlined" style="animation: spin 1s infinite linear; vertical-align:middle; margin-right:0.5rem;">sync</span> Adil AI merancang sub-tugas...</div>`;
        }

        const tasks = await adilAI.generateTaskBreakdown(topic, this.activeAccount.level);
        this.aiGeneratedTasks = tasks;

        if (container) {
            container.innerHTML = `
                <div class="ai-suggestion-card" style="margin-top:0.75rem; padding: 1.25rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.75rem;">
                        <span class="badge-adil"><span class="material-symbols-outlined" style="font-size:14px;">auto_awesome</span> Rancangan Adil AI</span>
                        <span style="font-size: 0.75rem; color:var(--text-muted);">Total: 100% Bobot</span>
                    </div>
                    ${tasks.map(t => `
                        <div style="display:flex; justify-content:space-between; padding:0.5rem 0; border-bottom:1px solid var(--border-color); font-size:0.875rem;">
                            <span>📌 <strong>${t.title}</strong></span>
                            <span style="color:var(--color-cyan-400); font-weight:bold;">${t.weight}%</span>
                        </div>
                    `).join('')}
                    <button type="button" class="btn btn-primary" style="width:100%; margin-top:1rem; font-size:0.85rem;" onclick="appInstance.applyAITasks()">Gunakan Rancangan AI Ini</button>
                </div>
            `;
        }
    }

    applyAITasks() {
        if (!this.aiGeneratedTasks) return;
        const nameVal = document.getElementById('new-proj-name').value || "Makalah Kelompok Cerdas";
        const subVal = document.getElementById('new-proj-subject').value || "Mata Pelajaran Utama";

        const newProjId = "p_dyn_" + Date.now();
        const newProj = {
            id: newProjId,
            name: nameVal,
            subject: subVal,
            status: "ACTIVE",
            progress: 0,
            nextDeadline: "2026-08-25",
            membersCount: 3
        };

        const membersList = [
            { id: "u_m1", name: this.activeAccount.name, role: "Leader" },
            { id: "u_m2", name: "Andi Pratama", role: "Member" },
            { id: "u_m3", name: "Siti Rahma", role: "Member" }
        ];

        const generatedTasksList = this.aiGeneratedTasks.map((t, idx) => ({
            id: "t_ai_" + idx + "_" + Date.now(),
            title: t.title,
            assignee: membersList[idx % membersList.length].name,
            weight: t.weight,
            status: "TODO",
            deadline: "2026-08-25"
        }));

        const invitationCode = "AB-" + Math.floor(1000 + Math.random() * 9000);
        const projectDetails = {
            id: newProjId,
            name: nameVal,
            subject: subVal,
            status: "ACTIVE",
            finalDeadline: "2026-08-30",
            invitationCode: invitationCode,
            members: membersList,
            tasks: generatedTasksList,
            contract: {
                status: "LOCKED",
                content: `ANTI BEBAN - DIGITAL TEAM CONTRACT (ADIL AI GENERATED)
 
Project: ${nameVal}
Topik AI: ${nameVal}
Sekolah/Kampus: ${this.activeAccount.institution}
 
Daftar Pembagian Tugas & Bobot Kontribusi:
${generatedTasksList.map((t, i) => `${i+1}. ${t.title} [${t.weight}%] - ${t.assignee}`).join('\n')}`,
                approvals: [
                    { user: this.activeAccount.name, status: "APPROVED", date: "2026-08-11" }
                ]
            },
            activityLog: [
                { id: "a_dyn_ai", user: this.activeAccount.name, action: `membuat project kelompok cerdas "${nameVal}" menggunakan Adil AI`, date: new Date().toISOString().slice(0, 16).replace('T', ' ') }
            ]
        };

        window.projectRegistry.push(projectDetails);

        this.activeAccount.projects.push(newProj);
        this.activeAccount.currentProjectDetails = projectDetails;
        this.activeProjectId = newProjId;

        this.recalculateScore();
        this.closeModal('modal-create-project');
        window.location.hash = '#/project';
    }



    // --- Interactive Task Proof Actions ---
    openCompleteTaskModal(taskId) {
        this.tempTaskProofId = taskId;
        this.openModal('modal-task-proof');
    }

    submitTaskProof(e) {
        e.preventDefault();
        const proofLink = document.getElementById('task-proof-link').value;
        const project = this.activeAccount.currentProjectDetails;
        
        if (project && this.tempTaskProofId) {
            const task = project.tasks.find(t => t.id === this.tempTaskProofId);
            if (task) {
                task.status = 'COMPLETED';
                project.activityLog.unshift({
                    id: "a_t_comp_" + Date.now(),
                    user: this.activeAccount.name,
                    action: `menyelesaikan tugas "${task.title}" dengan bukti link: ${proofLink}`,
                    date: "Baru saja"
                });

                // Update progress bar
                const completedCount = project.tasks.filter(t => t.status === 'COMPLETED').length;
                const projHeader = this.activeAccount.projects.find(p => p.id === project.id);
                if (projHeader) {
                    projHeader.progress = Math.round((completedCount / project.tasks.length) * 100);
                }

                this.recalculateScore();
                this.closeModal('modal-task-proof');
                document.getElementById('task-proof-link').value = '';
                this.handleRoute();
            }
        }
    }

    // --- Group Members Management ---
    addMemberManual(e) {
        e.preventDefault();
        const nameInput = document.getElementById('new-member-name');
        const roleInput = document.getElementById('new-member-role');
        if (!nameInput || !roleInput) return;
        
        const name = nameInput.value.trim();
        const role = roleInput.value;
        
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        // Add member
        const memberId = "u_m_" + Date.now();
        pd.members.push({
            id: memberId,
            name: name,
            role: role
        });
        
        // Log action
        pd.activityLog.unshift({
            id: "a_m_add_" + Date.now(),
            user: this.activeAccount.name,
            action: `menambahkan "${name}" ke dalam kelompok sebagai ${role}`,
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        
        // Sync project member counts
        this.syncProjectMemberCount(pd.id);
        
        // Reset and close
        nameInput.value = '';
        this.closeModal('modal-add-member');
        
        // Re-render project view
        this.handleRoute();
    }

    removeMember(memberId) {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const memberIndex = pd.members.findIndex(m => m.id === memberId);
        if (memberIndex === -1) return;
        
        const member = pd.members[memberIndex];
        
        if (confirm(`Apakah Anda yakin ingin mengeluarkan "${member.name}" dari kelompok?`)) {
            pd.members.splice(memberIndex, 1);
            
            // Log action
            pd.activityLog.unshift({
                id: "a_m_rem_" + Date.now(),
                user: this.activeAccount.name,
                action: `mengeluarkan "${member.name}" dari kelompok`,
                date: new Date().toISOString().slice(0, 16).replace('T', ' ')
            });
            
            // Sync project member counts
            this.syncProjectMemberCount(pd.id);
            
            // Re-render
            this.handleRoute();
        }
    }

    syncProjectMemberCount(projectId) {
        const pd = this.activeAccount.currentProjectDetails;
        const allAccounts = [
            MockDatabase.acc_mahasiswa, 
            MockDatabase.acc_sma, 
            MockDatabase.acc_smp, 
            MockDatabase.acc_teacher
        ];
        
        for (const account of allAccounts) {
            const summary = account.projects.find(p => p.id === projectId);
            if (summary && pd) {
                summary.membersCount = pd.members.length;
            }
        }
    }

    copyInvitationCode(code) {
        navigator.clipboard.writeText(code).then(() => {
            alert(`Kode undangan "${code}" berhasil disalin ke clipboard!`);
        }).catch(err => {
            console.error('Failed to copy code:', err);
            alert(`Kode undangan: ${code}`);
        });
    }

    joinProjectViaCode(e) {
        e.preventDefault();
        const codeInput = document.getElementById('join-proj-code');
        if (!codeInput) return;
        const code = codeInput.value.trim().toUpperCase();
        
        // Search in registry
        const foundProject = window.projectRegistry.find(p => p.invitationCode === code);
        if (!foundProject) {
            alert('Proyek dengan kode undangan tersebut tidak ditemukan! Pastikan kode yang Anda masukkan benar.');
            return;
        }
        
        // Check if user is already a member
        const isAlreadyMember = foundProject.members.some(m => m.name === this.activeAccount.name);
        if (isAlreadyMember) {
            alert('Anda sudah menjadi anggota di proyek kelompok ini!');
            this.closeModal('modal-join-project');
            return;
        }
        
        // Add user to the project members list
        foundProject.members.push({
            id: "u_m_" + Date.now(),
            name: this.activeAccount.name,
            role: "Member"
        });
        
        // Add activity log
        foundProject.activityLog.unshift({
            id: "a_m_join_" + Date.now(),
            user: this.activeAccount.name,
            action: `bergabung ke kelompok menggunakan kode undangan`,
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        
        // Create project summary for active account's projects list
        const projectSummary = {
            id: foundProject.id,
            name: foundProject.name,
            subject: foundProject.subject,
            status: foundProject.status,
            progress: foundProject.progress,
            nextDeadline: foundProject.finalDeadline,
            membersCount: foundProject.members.length
        };
        
        this.activeAccount.projects.push(projectSummary);
        this.activeAccount.currentProjectDetails = foundProject;
        this.activeProjectId = foundProject.id;
        
        // Sync project member counts across all members
        this.syncProjectMemberCount(foundProject.id);
        
        // Close modal
        codeInput.value = '';
        this.closeModal('modal-join-project');
        
        // Redirect to project page and alert success
        window.location.hash = '#/project';
        alert(`Berhasil bergabung ke kelompok "${foundProject.name}"!`);
    }

    // --- Task Creation and Editing Management ---
    openAddTaskModal() {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const isLeader = pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        if (!isLeader) {
            alert('Hanya Ketua kelompok yang dapat menambah tugas!');
            return;
        }

        const assigneeSelect = document.getElementById('add-task-assignee');
        if (assigneeSelect) {
            assigneeSelect.innerHTML = pd.members.map(m => `
                <option value="${m.name}">${m.name} (${m.role})</option>
            `).join('');
        }
        
        this.openModal('modal-add-task');
    }

    addTaskManual(e) {
        e.preventDefault();
        const titleInput = document.getElementById('add-task-title');
        const assigneeSelect = document.getElementById('add-task-assignee');
        const weightInput = document.getElementById('add-task-weight');
        const deadlineInput = document.getElementById('add-task-deadline');
        
        if (!titleInput || !assigneeSelect || !weightInput || !deadlineInput) return;
        
        const title = titleInput.value.trim();
        const assignee = assigneeSelect.value;
        const weight = parseInt(weightInput.value);
        const deadline = deadlineInput.value;
        
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const isLeader = pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        if (!isLeader) {
            alert('Hanya Ketua kelompok yang dapat menambah tugas!');
            return;
        }

        // Push task
        const taskId = "t_man_" + Date.now();
        pd.tasks.push({
            id: taskId,
            title: title,
            assignee: assignee,
            weight: weight,
            status: "TODO",
            deadline: deadline
        });
        
        // Log action
        pd.activityLog.unshift({
            id: "a_t_add_" + Date.now(),
            user: this.activeAccount.name,
            action: `menambahkan tugas baru "${title}" untuk ${assignee}`,
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        
        // Recalculate progress
        const completedCount = pd.tasks.filter(t => t.status === 'COMPLETED').length;
        const projHeader = this.activeAccount.projects.find(p => p.id === pd.id);
        if (projHeader) {
            projHeader.progress = Math.round((completedCount / pd.tasks.length) * 100);
        }
        
        // Reset and Close
        titleInput.value = '';
        weightInput.value = '';
        deadlineInput.value = '';
        this.closeModal('modal-add-task');
        
        this.recalculateScore();
        this.handleRoute();
    }

    openEditTaskModal(taskId) {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const isLeader = pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        if (!isLeader) {
            alert('Hanya Ketua kelompok yang dapat mengedit tugas!');
            return;
        }

        const task = pd.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        // Ensure elements are available before setting values
        this.openModal('modal-edit-task');
        
        setTimeout(() => {
            const idInput = document.getElementById('edit-task-id');
            const titleInput = document.getElementById('edit-task-title');
            const weightInput = document.getElementById('edit-task-weight');
            const deadlineInput = document.getElementById('edit-task-deadline');
            const statusSelect = document.getElementById('edit-task-status');
            const assigneeSelect = document.getElementById('edit-task-assignee');

            if (idInput) idInput.value = task.id;
            if (titleInput) titleInput.value = task.title;
            if (weightInput) weightInput.value = task.weight;
            if (deadlineInput) deadlineInput.value = task.deadline;
            if (statusSelect) statusSelect.value = task.status;
            
            if (assigneeSelect) {
                assigneeSelect.innerHTML = pd.members.map(m => `
                    <option value="${m.name}" ${m.name === task.assignee ? 'selected' : ''}>${m.name} (${m.role})</option>
                `).join('');
            }
        }, 50);
    }

    updateTaskManual(e) {
        e.preventDefault();
        const idInput = document.getElementById('edit-task-id');
        const titleInput = document.getElementById('edit-task-title');
        const assigneeSelect = document.getElementById('edit-task-assignee');
        const weightInput = document.getElementById('edit-task-weight');
        const deadlineInput = document.getElementById('edit-task-deadline');
        const statusSelect = document.getElementById('edit-task-status');
        
        if (!idInput || !titleInput || !assigneeSelect || !weightInput || !deadlineInput || !statusSelect) return;
        
        const id = idInput.value;
        const title = titleInput.value.trim();
        const assignee = assigneeSelect.value;
        const weight = parseInt(weightInput.value);
        const deadline = deadlineInput.value;
        const status = statusSelect.value;
        
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const isLeader = pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        if (!isLeader) {
            alert('Hanya Ketua kelompok yang dapat mengedit tugas!');
            return;
        }

        const task = pd.tasks.find(t => t.id === id);
        if (!task) return;
        
        const oldTitle = task.title;
        
        // Update task properties
        task.title = title;
        task.assignee = assignee;
        task.weight = weight;
        task.deadline = deadline;
        task.status = status;
        
        // Log action
        pd.activityLog.unshift({
            id: "a_t_upd_" + Date.now(),
            user: this.activeAccount.name,
            action: `mengubah rincian tugas "${oldTitle}" menjadi "${title}"`,
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        
        // Recalculate progress
        const completedCount = pd.tasks.filter(t => t.status === 'COMPLETED').length;
        const projHeader = this.activeAccount.projects.find(p => p.id === pd.id);
        if (projHeader) {
            projHeader.progress = Math.round((completedCount / pd.tasks.length) * 100);
        }
        
        this.closeModal('modal-edit-task');
        this.recalculateScore();
        this.handleRoute();
    }

    deleteTaskManual() {
        const idInput = document.getElementById('edit-task-id');
        if (!idInput) return;
        const id = idInput.value;
        
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const isLeader = pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        if (!isLeader) {
            alert('Hanya Ketua kelompok yang dapat menghapus tugas!');
            return;
        }

        const taskIndex = pd.tasks.findIndex(t => t.id === id);
        if (taskIndex === -1) return;
        
        const task = pd.tasks[taskIndex];
        
        if (confirm(`Apakah Anda yakin ingin menghapus tugas "${task.title}"?`)) {
            pd.tasks.splice(taskIndex, 1);
            
            // Log action
            pd.activityLog.unshift({
                id: "a_t_del_" + Date.now(),
                user: this.activeAccount.name,
                action: `menghapus tugas "${task.title}"`,
                date: new Date().toISOString().slice(0, 16).replace('T', ' ')
            });
            
            // Recalculate progress
            const completedCount = pd.tasks.filter(t => t.status === 'COMPLETED').length;
            const projHeader = this.activeAccount.projects.find(p => p.id === pd.id);
            if (projHeader && pd.tasks.length > 0) {
                projHeader.progress = Math.round((completedCount / pd.tasks.length) * 100);
            } else if (projHeader) {
                projHeader.progress = 0;
            }
            
            this.closeModal('modal-edit-task');
            this.recalculateScore();
            this.handleRoute();
        }
    }

    // --- Profile Customization Management ---
    openEditProfileModal() {
        const acc = this.activeAccount;
        if (!acc) return;
        
        this.openModal('modal-edit-profile');
        
        setTimeout(() => {
            const nameInput = document.getElementById('edit-profile-name');
            const levelSelect = document.getElementById('edit-profile-level');
            const instInput = document.getElementById('edit-profile-institution');
            const roleInput = document.getElementById('edit-profile-role');
            
            if (nameInput) nameInput.value = acc.name || '';
            if (levelSelect) levelSelect.value = acc.level || 'Mahasiswa';
            if (instInput) instInput.value = acc.institution || '';
            if (roleInput) roleInput.value = acc.role || '';
        }, 50);
    }

    updateProfile(e) {
        e.preventDefault();
        const nameInput = document.getElementById('edit-profile-name');
        const levelSelect = document.getElementById('edit-profile-level');
        const instInput = document.getElementById('edit-profile-institution');
        const roleInput = document.getElementById('edit-profile-role');
        
        if (!nameInput || !levelSelect || !instInput || !roleInput) return;
        
        const acc = this.activeAccount;
        if (!acc) return;
        
        const oldName = acc.name;
        const newName = nameInput.value.trim();
        
        // Update account values
        acc.name = newName;
        acc.level = levelSelect.value;
        acc.institution = instInput.value.trim();
        acc.role = roleInput.value.trim();
        
        // Optionally update in active project details members list & tasks list if matching
        if (acc.currentProjectDetails) {
            const pd = acc.currentProjectDetails;
            pd.members.forEach(m => {
                if (m.name === oldName) {
                    m.name = newName;
                }
            });
            pd.tasks.forEach(t => {
                if (t.assignee === oldName) {
                    t.assignee = newName;
                }
            });
            pd.contract.approvals.forEach(ap => {
                if (ap.user === oldName) {
                    ap.user = newName;
                }
            });
        }
        
        // Success alert & Close
        this.closeModal('modal-edit-profile');
        
        alert('Profil Anda berhasil diperbarui!');
        this.handleRoute();
    }

    // --- Slacker Reporting Management ---
    openReportSlackerModal() {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const slackerSelect = document.getElementById('report-slacker-select');
        if (slackerSelect) {
            // Populate select with members except active account
            const eligibleSlackers = pd.members.filter(m => m.name !== this.activeAccount.name);
            if (eligibleSlackers.length === 0) {
                alert('Tidak ada anggota lain dalam kelompok ini untuk dilaporkan.');
                return;
            }
            slackerSelect.innerHTML = eligibleSlackers.map(m => `
                <option value="${m.id}">${m.name} (${m.role})</option>
            `).join('');
        }
        
        this.openModal('modal-report-slacker');
    }

    submitSlackerReport(e) {
        e.preventDefault();
        const slackerSelect = document.getElementById('report-slacker-select');
        const reasonSelect = document.getElementById('report-slacker-reason');
        const detailInput = document.getElementById('report-slacker-detail');
        
        if (!slackerSelect || !reasonSelect) return;
        
        const slackerId = slackerSelect.value;
        const reason = reasonSelect.value;
        const detail = detailInput ? detailInput.value.trim() : '';
        
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        const slacker = pd.members.find(m => m.id === slackerId);
        if (!slacker) return;
        
        // Mark slacker with warning badge
        slacker.isSlacker = true;
        
        // Log action in red
        pd.activityLog.unshift({
            id: "a_report_" + Date.now(),
            user: this.activeAccount.name,
            action: `🚨 MELAPORKAN "${slacker.name}" sebagai beban tim karena: "${reason}" ${detail ? `(${detail})` : ''}`,
            date: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        
        // Deduct contribution score from the reported user if they exist in mock database
        const slackerAccount = Object.values(MockDatabase).find(acc => acc.name === slacker.name);
        if (slackerAccount) {
            slackerAccount.contributionScore = Math.max(0, slackerAccount.contributionScore - 15);
            // Update early bonus or tasks completed stats
            if (slackerAccount.contributionBreakdown.earlyBonus > 0) {
                slackerAccount.contributionBreakdown.earlyBonus = Math.max(0, slackerAccount.contributionBreakdown.earlyBonus - 10);
            }
        }
        
        // Reset inputs and close modal
        if (detailInput) detailInput.value = '';
        this.closeModal('modal-report-slacker');
        
        alert(`Laporan terkirim! Anggota kelompok "${slacker.name}" berhasil dilaporkan. Skor kontribusi mereka dikurangi 15 poin.`);
        
        this.recalculateScore();
        this.handleRoute();
    }

    approveContract() {
        const project = this.activeAccount.currentProjectDetails;
        if (project && project.contract) {
            const alreadyApproved = project.contract.approvals.some(a => a.user === this.activeAccount.name);
            if (!alreadyApproved) {
                project.contract.approvals.push({
                    user: this.activeAccount.name,
                    status: "APPROVED",
                    date: "Hari Ini"
                });
                project.activityLog.unshift({
                    id: "a_ctr_" + Date.now(),
                    user: this.activeAccount.name,
                    action: "menandatangani Digital Team Contract",
                    date: "Baru saja"
                });
                alert('Tanda tangan digital berhasil disimpan ke Audit Trail kelompok.');
                this.handleRoute();
            } else {
                alert('Anda sudah menyetujui kontrak digital kelompok ini.');
            }
        }
    }

    // --- Views ---

    renderLandingNavbar() {
        return `
            <nav class="navbar">
                <div class="brand">
                    <span class="material-symbols-outlined gradient-text" style="font-size: 32px;">library_add_check</span>
                    <span class="gradient-text">AntiBeban</span>
                </div>
                <div class="nav-links">
                    <a href="#fitur" style="color: var(--text-muted); font-weight: 600;">Fitur Unggulan</a>
                    <a href="#cara-kerja" style="color: var(--text-muted); font-weight: 600;">Cara Kerja</a>
                    <a href="#faq" style="color: var(--text-muted); font-weight: 600;">FAQ</a>

                    <div style="display: flex; gap: 0.75rem; margin-left: 1rem;">
                        <a href="#/auth" class="btn btn-secondary" style="padding: 0.5rem 1.25rem; font-size: 0.9rem;">Masuk</a>
                        <a href="#/register" class="btn btn-primary" style="padding: 0.5rem 1.25rem; font-size: 0.9rem;">Daftar Gratis</a>
                    </div>
                </div>
            </nav>
        `;
    }

    renderNavbar() {
        const acc = this.activeAccount;
        return `
            <nav class="navbar">
                <div class="brand">
                    <span class="material-symbols-outlined gradient-text" style="font-size: 32px;">library_add_check</span>
                    <span class="gradient-text">AntiBeban</span>
                </div>
                <div class="nav-links">
                    <a href="#/dashboard" style="color: var(--text-main); font-weight: 600;">Dashboard</a>
                    <a href="#/project" style="color: var(--text-main); font-weight: 600;">Projects</a>
                    
                    <button id="theme-toggle" class="btn" style="padding: 0.5rem; border-radius: 50%;" title="Toggle Light/Dark">
                        <span class="material-symbols-outlined" style="color: var(--text-main);">light_mode</span>
                    </button>

                    <!-- Notifications Dropdown -->
                    <div style="position: relative;">
                        <button id="notif-toggle" class="btn" style="padding: 0.5rem; border-radius: 50%; position: relative;">
                            <span class="material-symbols-outlined" style="color: var(--text-main);">notifications</span>
                            <span style="position: absolute; top: 2px; right: 2px; width: 10px; height: 10px; background-color: var(--color-cyan-400); border-radius: 50%; box-shadow: 0 0 8px var(--color-cyan-400);"></span>
                        </button>
                        
                        <div id="notif-dropdown" class="dropdown-menu">
                            <div style="padding: 1rem; border-bottom: 1px solid var(--border-color); font-weight: bold; font-family: var(--font-heading);">Notifikasi</div>
                            ${acc.notifications.map(n => `
                                <div class="notification-item">
                                    <span class="material-symbols-outlined" style="color: ${n.unread ? 'var(--color-cyan-400)' : 'var(--text-muted)'}; font-size: 20px;">
                                        ${n.unread ? 'mark_chat_unread' : 'chat_bubble_outline'}
                                    </span>
                                    <div>
                                        <div style="font-size: 0.85rem; color: var(--text-main);">${n.text}</div>
                                        <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">${n.time}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- User Profile & Logout Dropdown -->
                    <div class="user-menu-container">
                        <button id="user-menu-trigger" class="user-menu-trigger">
                            <span class="material-symbols-outlined" style="color: var(--color-cyan-400);">account_circle</span>
                            <div style="text-align: left;">
                                <div style="font-weight: 600; font-size: 0.875rem; line-height: 1; color: #ffffff;">${acc.name}</div>
                                <span class="badge ${acc.level === 'SMP' ? 'badge-smp' : acc.level === 'SMA' ? 'badge-sma' : acc.level === 'Mahasiswa' ? 'badge-mahasiswa' : 'badge-teacher'}" style="font-size: 0.65rem; padding: 0.1rem 0.4rem; margin-top: 2px;">${acc.level}</span>
                            </div>
                            <span class="material-symbols-outlined" style="font-size: 18px; color: var(--text-muted);">expand_more</span>
                        </button>

                        <div id="user-dropdown" class="user-dropdown">
                            <div style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--border-color); margin-bottom: 0.25rem;">
                                <div style="font-weight: 700; font-size: 0.9rem; color: #ffffff;">${acc.name}</div>
                                <div style="font-size: 0.75rem; color: var(--text-muted);">${acc.institution}</div>
                            </div>
                            <a href="#/dashboard" class="dropdown-item">
                                <span class="material-symbols-outlined" style="font-size: 20px;">dashboard</span> Dashboard
                            </a>
                            <a href="#/project" class="dropdown-item">
                                <span class="material-symbols-outlined" style="font-size: 20px;">folder</span> Projects
                            </a>
                            <button class="dropdown-item" style="width: 100%; text-align: left;" onclick="appInstance.openEditProfileModal()">
                                <span class="material-symbols-outlined" style="font-size: 20px;">manage_accounts</span> Edit Profil
                            </button>
                            <div style="border-top: 1px solid var(--border-color); margin: 0.25rem 0;"></div>
                            <button class="dropdown-item danger" style="width: 100%; text-align: left;" onclick="appInstance.handleLogout()">
                                <span class="material-symbols-outlined" style="font-size: 20px;">logout</span> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
        `;
    }

    renderLanding() {
        return `
            <div style="padding-top: 80px;">
                <section class="container" style="text-align: center; padding: 4rem 1.5rem 3rem 1.5rem;">
                    <div class="stagger-1" style="margin-bottom: 1.5rem; display: inline-flex; align-items: center; justify-content: center; width: 90px; height: 90px; background: rgba(168, 85, 247, 0.1); border: 1px solid var(--border-glowing); border-radius: var(--radius-xl); box-shadow: var(--shadow-glow);">
                        <span class="material-symbols-outlined gradient-text" style="font-size: 48px;">library_add_check</span>
                    </div>

                    <h1 class="stagger-2" style="font-size: 4.25rem; margin-bottom: 1.25rem; letter-spacing: -0.04em; max-width: 900px; margin-left: auto; margin-right: auto;">
                        Bagi Tugas, <span class="gradient-text">Bukan Beban.</span>
                    </h1>
                    
                    <p class="stagger-3" style="font-size: 1.3rem; color: var(--text-muted); max-width: 700px; margin: 0 auto 3rem auto; line-height: 1.7;">
                        Platform akuntabilitas kerja kelompok akademik untuk <strong style="color:var(--text-main);">SMP, SMA, & Mahasiswa</strong> yang mengubah tugas kelompok informal menjadi data terstruktur, adil, dan transparan.
                    </p>

                    <div class="stagger-4" style="display: flex; gap: 1.25rem; justify-content: center;">
                        <a href="#/register" class="btn btn-primary" style="padding: 1rem 2.25rem; font-size: 1.1rem;">
                            <span class="material-symbols-outlined">rocket_launch</span> Mulai Sekarang (Gratis)
                        </a>
                        <a href="#cara-kerja" class="btn btn-secondary" style="padding: 1rem 2.25rem; font-size: 1.1rem;">
                            <span class="material-symbols-outlined">play_circle</span> Lihat Cara Kerja
                        </a>
                    </div>
                </section>

                <section id="fitur" class="container landing-section" style="text-align: center;">
                    <div class="section-header">
                        <span class="badge badge-primary" style="margin-bottom: 1rem;">Fitur Unggulan</span>
                        <h2>Dirancang Khusus untuk Mengakhiri "Beban Kelompok"</h2>
                        <p>Mengubah klaim subjektif menjadi data bukti aktivitas transparan yang diakui dosen dan guru.</p>
                    </div>

                    <div class="hero-cards-preview">
                        <div class="hero-preview-card">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; color: var(--color-cyan-400);">
                                <span class="material-symbols-outlined" style="font-size: 28px;">gavel</span>
                                <h4 style="font-size: 1.1rem;">Digital Team Contract</h4>
                            </div>
                            <p style="font-size: 0.9rem;">Mencatat pembagian tanggung jawab, bobot tugas, dan kesepakatan tim yang di-lock secara transparan sebelum kerja dimulai.</p>
                        </div>

                        <div class="hero-preview-card">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; color: var(--color-primary-400);">
                                <span class="material-symbols-outlined" style="font-size: 28px;">auto_awesome</span>
                                <h4 style="font-size: 1.1rem;">Adil AI Breakdown</h4>
                            </div>
                            <p style="font-size: 0.9rem;">Ketik topik proyek Anda, lalu biarkan Adil AI memecah tugas kelompok menjadi sub-tugas berbobot 100% secara otomatis.</p>
                        </div>

                        <div class="hero-preview-card">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; color: var(--color-emerald-400);">
                                <span class="material-symbols-outlined" style="font-size: 28px;">history_edu</span>
                                <h4 style="font-size: 1.1rem;">Immutable Audit Trail</h4>
                            </div>
                            <p style="font-size: 0.9rem;">Semua riwayat perubahan, pengumpulan tugas, dan persetujuan disimpan abadi sebagai bukti autentik bagi pendidik.</p>
                        </div>
                    </div>
                </section>

                <section id="cara-kerja" class="container landing-section">
                    <div class="section-header">
                        <span class="badge badge-warning" style="margin-bottom: 1rem;">Alur Kerja</span>
                        <h2>4 Langkah Mudah Kerja Kelompok Adil</h2>
                        <p>Tanpa perlu ketua kelompok terus-menerus mengejar anggota. Sistem yang bekerja secara otomatis.</p>
                    </div>

                    <div class="steps-grid">
                        <div class="step-card">
                            <div class="step-number">1</div>
                            <h4 style="margin-top: 1rem; margin-bottom: 0.5rem;">Buat Project & Pilih Jenjang</h4>
                            <p style="font-size: 0.9rem;">Pilih jenjang SMP, SMA, atau Mahasiswa. Tentukan topik tugas kelompok, dan undang seluruh anggota tim.</p>
                        </div>

                        <div class="step-card">
                            <div class="step-number">2</div>
                            <h4 style="margin-top: 1rem; margin-bottom: 0.5rem;">Bagi Tugas & Bobot</h4>
                            <p style="font-size: 0.9rem;">Atur unit tugas, tetapkan penanggung jawab, atur deadline, dan distribusikan bobot persentase hingga total 100%.</p>
                        </div>

                        <div class="step-card">
                            <div class="step-number">3</div>
                            <h4 style="margin-top: 1rem; margin-bottom: 0.5rem;">Setujui Kontrak</h4>
                            <p style="font-size: 0.9rem;">Setiap anggota tim mengklik persetujuan pada Digital Team Contract secara transparan hingga status terkunci (LOCKED).</p>
                        </div>

                        <div class="step-card">
                            <div class="step-number">4</div>
                            <h4 style="margin-top: 1rem; margin-bottom: 0.5rem;">Unduh Laporan Kontribusi</h4>
                            <p style="font-size: 0.9rem;">Setelah tugas rampung, unduh laporan PDF resmi yang berisi rincian bukti kontribusi objektif untuk diserahkan ke dosen/guru.</p>
                        </div>
                    </div>
                </section>

                <section id="faq" class="container landing-section">
                    <div class="section-header">
                        <span class="badge badge-warning" style="margin-bottom: 1rem;">FAQ</span>
                        <h2>Pertanyaan Sering Diajukan</h2>
                        <p>Segala hal yang perlu kamu ketahui tentang AntiBeban & Adil AI.</p>
                    </div>

                    <div class="faq-list">
                        <div class="faq-item">
                            <div class="faq-question">
                                <span>Bagaimana fitur Adil AI membantu kerja kelompok?</span>
                                <span class="material-symbols-outlined faq-icon">expand_more</span>
                            </div>
                            <div class="faq-answer">
                                Adil AI dapat secara otomatis memecah topik tugas kelompok yang rumit menjadi sub-tugas berbobot seimbang, serta mengaudit apakah ada beban kerja tim yang tidak adil.
                            </div>
                        </div>

                        <div class="faq-item">
                            <div class="faq-question">
                                <span>Apakah AntiBeban bisa digunakan untuk jenjang SMP dan SMA?</span>
                                <span class="material-symbols-outlined faq-icon">expand_more</span>
                            </div>
                            <div class="faq-answer">
                                Sangat bisa! AntiBeban menyediakan penyesuaian khusus untuk jenjang SMP, SMA/SMK, hingga Perguruan Tinggi (Mahasiswa) dengan antarmuka yang mudah dipahami.
                            </div>
                        </div>
                    </div>
                </section>

                <section class="container" style="margin: 4rem auto 2rem auto; text-align: center;">
                    <div class="surface" style="padding: 4rem 2rem; background: linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%); border-color: var(--border-glowing); border-radius: var(--radius-xl);">
                        <h2 style="font-size: 2.75rem; margin-bottom: 1rem;">Siap Kerja Kelompok Cerdas dengan AI?</h2>
                        <p style="font-size: 1.15rem; max-width: 600px; margin: 0 auto 2.5rem auto;">Rasakan pengalaman kerja kelompok adil dan transparan sekarang juga.</p>
                        <a href="#/register" class="btn btn-primary" style="padding: 1rem 2.5rem; font-size: 1.1rem;">
                            <span class="material-symbols-outlined">rocket_launch</span> Buat Akun Gratis Sekarang
                        </a>
                    </div>
                </section>
            </div>
        `;
    }

    renderLandingFooter() {
        return `
            <footer class="landing-footer">
                <div class="container">
                    <div class="footer-grid">
                        <div>
                            <div class="brand" style="margin-bottom: 1rem;">
                                <span class="material-symbols-outlined gradient-text" style="font-size: 32px;">library_add_check</span>
                                <span class="gradient-text">AntiBeban</span>
                            </div>
                            <p style="font-size: 0.9rem; margin-bottom: 1.5rem; max-width: 300px;">Platform manajemen tugas kelompok akademik terstruktur, transparan, dan adil berbasis Adil AI.</p>
                        </div>

                        <div class="footer-col">
                            <h5>Jenjang Pendidikan</h5>
                            <ul>
                                <li><a href="#/register">Siswa SMP</a></li>
                                <li><a href="#/register">Siswa SMA / SMK</a></li>
                                <li><a href="#/register">Mahasiswa Perkuliahan</a></li>
                            </ul>
                        </div>

                        <div class="footer-col">
                            <h5>Fitur AI</h5>
                            <ul>
                                <li><a href="#fitur">Adil Task Generator</a></li>
                                <li><a href="#fitur">Workload Audit</a></li>
                            </ul>
                        </div>

                        <div class="footer-col">
                            <h5>Legal</h5>
                            <ul>
                                <li><a href="#">Kebijakan Privasi</a></li>
                                <li><a href="#">Syarat & Ketentuan</a></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </footer>
        `;
    }

    renderAuth(isRegisterMode) {
        return `
            <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 2.5rem 1.5rem;">
                <div class="surface stagger-1" style="width: 100%; max-width: 500px; padding: 2.5rem 2rem; border-color: var(--border-glowing); box-shadow: var(--shadow-glow);">
                    
                    <div class="auth-switcher">
                        <a href="#/auth" class="auth-tab ${!isRegisterMode ? 'active' : ''}">Masuk</a>
                        <a href="#/register" class="auth-tab ${isRegisterMode ? 'active' : ''}">Daftar Akun</a>
                    </div>

                    <!-- Quick Demo Account Switcher Box -->
                    <div class="demo-accounts-box">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-weight: 700; font-size: 0.825rem; color: var(--color-cyan-400); text-transform: uppercase;">⚡ Quick Demo Account Selector</span>
                            <span style="font-size: 0.75rem; color: var(--text-muted);">1-Click Login</span>
                        </div>
                        <div class="demo-accounts-grid">
                            <button class="demo-acc-btn" onclick="appInstance.switchAccount('acc_smp')">
                                <span class="material-symbols-outlined" style="color: var(--color-cyan-400);">school</span>
                                <div>
                                    <div style="font-weight: 700; font-size: 0.8rem;">Siswa SMP</div>
                                    <div style="font-size: 0.7rem; color: var(--text-muted);">SMP N 2 Bandung</div>
                                </div>
                            </button>

                            <button class="demo-acc-btn" onclick="appInstance.switchAccount('acc_sma')">
                                <span class="material-symbols-outlined" style="color: var(--color-emerald-400);">history_edu</span>
                                <div>
                                    <div style="font-weight: 700; font-size: 0.8rem;">Siswa SMA</div>
                                    <div style="font-size: 0.7rem; color: var(--text-muted);">SMA N 1 Jakarta</div>
                                </div>
                            </button>

                            <button class="demo-acc-btn" onclick="appInstance.switchAccount('acc_mahasiswa')">
                                <span class="material-symbols-outlined" style="color: var(--color-primary-400);">apartment</span>
                                <div>
                                    <div style="font-weight: 700; font-size: 0.8rem;">Mahasiswa</div>
                                    <div style="font-size: 0.7rem; color: var(--text-muted);">CS Univ. Indonesia</div>
                                </div>
                            </button>

                            <button class="demo-acc-btn" onclick="appInstance.switchAccount('acc_teacher')">
                                <span class="material-symbols-outlined" style="color: var(--color-warning);">co_present</span>
                                <div>
                                    <div style="font-weight: 700; font-size: 0.8rem;">Dosen / Guru</div>
                                    <div style="font-size: 0.7rem; color: var(--text-muted);">Dashboard Penilai</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    <div style="text-align: center; margin-bottom: 1.75rem;">
                        <span class="material-symbols-outlined gradient-text" style="font-size: 48px;">
                            ${isRegisterMode ? 'how_to_reg' : 'account_circle'}
                        </span>
                        <h2 style="margin-top: 0.5rem; font-size: 1.95rem;">
                            ${isRegisterMode ? 'Buat Akun AntiBeban' : 'Masuk ke Portal Kelompok'}
                        </h2>
                        <p style="margin-top: 0.25rem;">
                            ${isRegisterMode ? 'Isi formulir pendaftaran di bawah ini secara lengkap.' : 'Masuk dengan kredensial terdaftar Anda.'}
                        </p>
                    </div>

                    ${!isRegisterMode ? this.renderLoginForm() : this.renderRegisterForm()}
                </div>
            </div>
        `;
    }

    renderLoginForm() {
        return `
            <form onsubmit="event.preventDefault(); appInstance.handleLoginSubmit();">
                <div class="input-group">
                    <label>Email Akademik / Pribadi</label>
                    <input type="email" placeholder="Email (nama@sekolah.sch.id atau nama@email.com)" required>
                </div>
                <div class="input-group">
                    <label>Password</label>
                    <input type="password" placeholder="Password" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1.25rem; padding: 0.85rem;">
                    <span class="material-symbols-outlined">login</span> Masuk ke Dashboard Kelompok
                </button>
            </form>
        `;
    }

    renderRegisterForm() {
        return `
            <form onsubmit="appInstance.handleRegisterSubmit(event)">
                <div class="input-group">
                    <label>Nama Lengkap</label>
                    <input type="text" id="reg-name" placeholder="Nama Lengkap" required>
                </div>
                
                <div class="input-group">
                    <label>Email (Akademik / Pribadi)</label>
                    <input type="email" placeholder="Email" required>
                </div>
 
                <div class="input-group">
                    <label>Peran / Role</label>
                    <select id="reg-role" required>
                        <option value="Pelajar">Pelajar</option>
                        <option value="Pengajar">Pengajar</option>
                    </select>
                </div>

                <div class="input-group">
                    <label>Jenjang Pendidikan</label>
                    <select id="reg-level" required>
                        <option value="" disabled selected>-- Pilih Jenjang --</option>
                        <option value="SMP">Siswa SMP</option>
                        <option value="SMA">Siswa SMA / SMK</option>
                        <option value="Mahasiswa">Mahasiswa (Perguruan Tinggi)</option>
                        <option value="Teacher">Guru / Dosen</option>
                    </select>
                </div>

                <div class="input-group">
                    <label>Nama Sekolah / Perguruan Tinggi</label>
                    <input type="text" id="reg-inst" placeholder="Nama Sekolah / Perguruan Tinggi" required>
                </div>

                <div class="input-group">
                    <label>Password</label>
                    <input type="password" placeholder="Password" required>
                </div>

                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 1.25rem; padding: 0.85rem;">
                    <span class="material-symbols-outlined">person_add</span> Daftar & Buka Kelompok
                </button>
            </form>
        `;
    }

    renderDashboard() {
        const acc = this.activeAccount;
        const bd = acc.contributionBreakdown;

        const statsHtml = `
            <div class="dashboard-header stagger-1">
                <div>
                    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.4rem;">
                        <h1 style="font-size: 2.35rem; margin:0;">Halo, <span class="gradient-text">${acc.name}</span> 👋</h1>
                        <span class="badge ${acc.level === 'SMP' ? 'badge-smp' : acc.level === 'SMA' ? 'badge-sma' : acc.level === 'Mahasiswa' ? 'badge-mahasiswa' : 'badge-teacher'}">${acc.level}</span>
                    </div>
                    <p style="margin: 0; color: var(--text-muted); font-size: 0.95rem;">${acc.institution} • Role: <strong>${acc.role}</strong></p>
                    <div style="margin-top: 0.75rem; display: flex; gap: 0.5rem; align-items:center;">
                        ${acc.badges.map(b => `<span class="badge-gamification"><span class="material-symbols-outlined" style="font-size:14px;">military_tech</span>${b}</span>`).join('')}
                    </div>
                </div>
                <div style="display: flex; gap: 0.75rem;">
                    <button class="btn btn-secondary" onclick="appInstance.openModal('modal-join-project')">
                        <span class="material-symbols-outlined">group_add</span> Gabung Project via Kode
                    </button>
                    <button class="btn btn-primary" onclick="appInstance.openModal('modal-create-project')">
                        <span class="material-symbols-outlined">add</span> Buat Project Kelompok
                    </button>
                </div>
            </div>

            <div class="grid-4 stagger-2" style="margin-bottom: 3.5rem;">
                <div class="surface surface-hoverable stat-card">
                    <p style="font-weight: 600; color: var(--text-muted); font-size: 0.9rem;">Active Projects</p>
                    <div class="stat-value">${acc.projects.length}</div>
                </div>
                <div class="surface surface-hoverable stat-card glow" style="border-color: var(--color-cyan-500);">
                    <p style="font-weight: 600; color: var(--color-cyan-400); font-size: 0.9rem;">Contribution Score</p>
                    <div class="stat-value" style="display: flex; align-items: baseline; gap: 0.5rem;">
                        ${acc.contributionScore} <span style="font-size: 1.1rem; color: var(--text-muted);">/ 100</span>
                    </div>
                    <div class="contribution-breakdown">
                        <div class="contribution-part" style="width: ${bd.taskCompleted}%; background: var(--color-primary-500);"></div>
                        <div class="contribution-part" style="width: ${bd.earlyBonus}%; background: var(--color-cyan-400);"></div>
                    </div>
                    <p style="font-size: 0.78rem; color: var(--text-muted);">${bd.taskCompleted}% Task + ${bd.earlyBonus}% Speed Bonus</p>
                </div>
                <div class="surface surface-hoverable stat-card">
                    <p style="font-weight: 600; color: var(--color-warning); font-size: 0.9rem;">Pending Tasks</p>
                    <div class="stat-value">${acc.currentProjectDetails ? acc.currentProjectDetails.tasks.filter(t=>t.status !== 'COMPLETED').length : 0}</div>
                </div>
                <div class="surface surface-hoverable stat-card">
                    <p style="font-weight: 600; color: var(--color-danger); font-size: 0.9rem;">Next Deadline</p>
                    <div class="stat-value" style="font-size: 1.65rem; color: var(--color-danger);">${acc.projects[0] ? acc.projects[0].nextDeadline : 'None'}</div>
                </div>
            </div>
        `;

        let projectsHtml = '';
        if (acc.projects.length === 0) {
            projectsHtml = `
                <div class="surface stagger-3" style="text-align: center; padding: 4rem 2rem; border-style: dashed; border-color: var(--border-glowing);">
                    <span class="material-symbols-outlined gradient-text" style="font-size: 56px; margin-bottom: 1rem;">folder_open</span>
                    <h3 style="margin-bottom: 0.5rem;">Belum Ada Proyek Kelompok</h3>
                    <p style="max-width: 450px; margin: 0 auto 2rem auto; font-size:0.95rem;">Mari buat proyek kelompok pertama Anda. Anda dapat merancangnya sendiri secara manual atau dibantu oleh Adil AI!</p>
                    <button class="btn btn-primary" onclick="appInstance.openModal('modal-create-project')">
                        <span class="material-symbols-outlined">auto_awesome</span> Mulai Buat Proyek
                    </button>
                </div>
            `;
        } else {
            projectsHtml = acc.projects.map((p, i) => `
                <div class="surface surface-hoverable stagger-${(i%4)+1}" style="margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: center;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <h3 style="margin: 0; font-size: 1.25rem;">${p.name}</h3>
                            ${p.status === 'ACTIVE' ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-warning">Draft</span>'}
                        </div>
                        <p style="font-size: 0.9rem;">${p.subject} • ${p.membersCount} Members</p>
                        <div class="progress-container" style="width: 65%; margin-top: 1rem;">
                            <div class="progress-bar" style="width: ${p.progress}%;"></div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">Deadline: <strong>${p.nextDeadline}</strong></p>
                        <button class="btn btn-secondary" onclick="appInstance.activeProjectId='${p.id}'; window.location.hash='#/project';">Buka Project <span class="material-symbols-outlined" style="font-size:18px;">arrow_forward</span></button>
                    </div>
                </div>
            `).join('');
        }

        return `
            <div class="container page-content">
                ${statsHtml}
                <h2 class="stagger-1" style="margin-bottom: 1.5rem;">Project Kelompok (${acc.level})</h2>
                ${projectsHtml}
            </div>
        `;
    }

    renderProject() {
        const acc = this.activeAccount;
        const pd = acc.currentProjectDetails;
        
        if (!pd) {
            return `
                <div class="container page-content" style="text-align:center; padding: 6rem 2rem;">
                    <div class="surface" style="max-width:550px; margin: 0 auto; padding: 4rem 2rem;">
                        <span class="material-symbols-outlined gradient-text" style="font-size: 64px; margin-bottom:1rem;">folder_off</span>
                        <h3>Belum Ada Project Terpilih</h3>
                        <p style="margin-bottom: 2rem; font-size: 0.95rem;">Silakan buat atau pilih project terlebih dahulu melalui Dashboard utama.</p>
                        <a href="#/dashboard" class="btn btn-primary">Kembali ke Dashboard</a>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="container page-content">
                <!-- Project Header -->
                <div class="stagger-1" style="margin-bottom: 2rem;">
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                        <a href="#/dashboard" class="btn btn-secondary" style="padding: 0.5rem 0.75rem;"><span class="material-symbols-outlined">arrow_back</span></a>
                        <h1 style="margin: 0; font-size: 2.25rem;">${pd.name}</h1>
                        <span class="badge ${acc.level === 'SMP' ? 'badge-smp' : acc.level === 'SMA' ? 'badge-sma' : acc.level === 'Mahasiswa' ? 'badge-mahasiswa' : 'badge-teacher'}">${acc.level}</span>
                    </div>
                    <p style="margin-left: 3.5rem;">${pd.subject} • Final Deadline: <strong style="color: var(--color-warning);">${pd.finalDeadline}</strong></p>
                </div>

                <!-- Tabs -->
                <div class="tabs stagger-2">
                    <div class="tab active" data-target="tasks">Tasks</div>
                    <div class="tab" data-target="contract">Digital Contract</div>
                    <div class="tab" data-target="members">Members</div>
                    <div class="tab" data-target="activity">Activity Log</div>
                    <div class="tab" data-target="adil" onclick="appInstance.renderAdilAuditTab()"><span class="material-symbols-outlined" style="font-size:16px; vertical-align:middle; color:var(--color-cyan-400);">auto_awesome</span> Adil AI Assistant</div>
                    <div class="tab" data-target="chat-ai" onclick="appInstance.initChatAITab()"><span class="material-symbols-outlined" style="font-size:16px; vertical-align:middle; color:var(--color-primary-400);">forum</span> Diskusi AI</div>
                </div>

                <!-- Tab Content: Tasks -->
                <div id="tab-tasks" class="tab-content stagger-3">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3>Daftar Tugas Kelompok</h3>
                         ${pd.members.some(m => m.name === acc.name && m.role === 'Leader') ? `
                             <button class="btn btn-primary" onclick="appInstance.openAddTaskModal()"><span class="material-symbols-outlined">add</span> Tambah Tugas</button>
                         ` : ''}
                    </div>
                    <div class="surface" style="padding: 0; overflow: hidden;">
                        ${pd.tasks.map((t, i) => this.renderTaskItem(t, i)).join('')}
                    </div>
                </div>

                <!-- Tab Content: Contract -->
                <div id="tab-contract" class="tab-content" style="display: none;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3>Digital Team Contract</h3>
                        <div style="display:flex; gap:0.5rem; align-items:center;">
                            <span class="badge badge-success" style="font-size: 0.9rem;"><span class="material-symbols-outlined" style="font-size: 1rem; margin-right: 0.25rem;">lock</span> LOCKED</span>
                            <button class="btn btn-primary btn-sm" onclick="appInstance.approveContract()"><span class="material-symbols-outlined">draw</span> Setujui Kontrak</button>
                        </div>
                    </div>
                    
                    <div class="contract-document">${pd.contract.content}</div>

                    <h4>Status Persetujuan Anggota</h4>
                    <div class="surface" style="margin-top: 1rem; padding: 0; overflow: hidden;">
                        ${pd.contract.approvals.map(a => `
                            <div style="padding: 1rem 1.5rem; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between;">
                                <span><strong>${a.user}</strong></span>
                                <span style="color: var(--color-emerald-400); font-weight: 600; display: flex; align-items: center; gap: 0.35rem;">
                                    <span class="material-symbols-outlined" style="font-size: 1.1rem;">check_circle</span>
                                    ${a.status} (${a.date})
                                </span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                 <!-- Tab Content: Members -->
                 <div id="tab-members" class="tab-content" style="display: none;">
                     <div class="surface" style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 2rem;">
                         <div>
                             <h4 style="margin: 0; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em;">Kode Undangan Kelompok</h4>
                             <div style="font-family: var(--font-heading); font-size: 1.85rem; font-weight: 800; color: var(--color-cyan-400); margin-top: 0.25rem; text-shadow: 0 0 10px rgba(34, 211, 238, 0.25);">
                                 ${pd.invitationCode || 'AB-1234'}
                             </div>
                         </div>
                         <button class="btn btn-secondary" onclick="appInstance.copyInvitationCode('${pd.invitationCode || 'AB-1234'}')">
                             <span class="material-symbols-outlined">content_copy</span> Salin Kode
                         </button>
                     </div>

                     <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                         <h3 style="margin: 0;">Anggota Kelompok</h3>
                         <div style="display: flex; gap: 0.5rem;">
                             <button class="btn btn-danger btn-sm" style="display: flex; align-items: center; gap: 0.25rem;" onclick="appInstance.openReportSlackerModal()">
                                 <span class="material-symbols-outlined" style="font-size:16px;">report_problem</span> Laporkan Beban
                             </button>
                             ${pd.members.some(m => m.name === acc.name && m.role === 'Leader') ? `
                                 <button class="btn btn-primary btn-sm" style="display: flex; align-items: center; gap: 0.25rem;" onclick="appInstance.openModal('modal-add-member')">
                                     <span class="material-symbols-outlined" style="font-size:16px;">person_add</span> Tambah Anggota
                                 </button>
                             ` : ''}
                         </div>
                     </div>

                     <div class="grid-3" style="margin-top: 1.5rem;">
                         ${pd.members.map(m => {
                             const isLeader = pd.members.some(ml => ml.name === acc.name && ml.role === 'Leader');
                             return `
                                 <div class="surface surface-hoverable" style="display: flex; align-items: center; gap: 1.25rem;">
                                     <div style="width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg, var(--color-primary-600), var(--color-cyan-500)); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.35rem; box-shadow: var(--shadow-glow);">
                                         ${m.name.charAt(0)}
                                     </div>
                                     <div>
                                         <h4 style="margin:0;">${m.name}</h4>
                                         <div style="display: flex; flex-direction: column; gap: 0.25rem; margin-top: 0.35rem; align-items: flex-start;">
                                             <span class="badge ${m.role.includes('Leader') ? 'badge-primary' : 'badge-warning'}">${m.role}</span>
                                             ${m.isSlacker ? `<span class="badge badge-danger" style="display: inline-flex; align-items: center; gap: 0.15rem; font-size:0.65rem;"><span class="material-symbols-outlined" style="font-size:12px;">warning</span> Beban Terlapor</span>` : ''}
                                         </div>
                                     </div>
                                     <div style="margin-left: auto;">
                                         ${(isLeader && m.name !== acc.name) ? `
                                             <button class="btn btn-danger btn-sm" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; display: flex; align-items: center; gap: 0.25rem;" onclick="appInstance.removeMember('${m.id}')">
                                                 <span class="material-symbols-outlined" style="font-size: 14px;">person_remove</span> Keluarkan
                                             </button>
                                         ` : ''}
                                     </div>
                                 </div>
                             `;
                         }).join('')}
                     </div>
                  </div>

                 <!-- Tab Content: Activity Log -->
                 <div id="tab-activity" class="tab-content" style="display: none;">
                    <h3>Audit Trail & Activity Log</h3>
                    <p style="color: var(--text-muted); margin-bottom: 1rem;">Semua riwayat aktivitas disimpan secara transparan dan tidak dapat diubah.</p>
                    
                    <div class="timeline">
                        ${pd.activityLog.map(log => `
                            <div class="timeline-item">
                                <div class="timeline-dot"></div>
                                <div class="timeline-content">
                                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
                                        <strong>${log.user}</strong>
                                        <span style="font-size: 0.78rem; color: var(--text-muted);">${log.date}</span>
                                    </div>
                                    <p style="margin: 0; color: var(--text-main); font-size: 0.95rem;">${log.action}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                 </div>

                 <!-- Tab Content: Adil AI Assistant -->
                 <div id="tab-adil" class="tab-content" style="display: none;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                        <div>
                            <h3 style="margin:0;"><span class="badge-adil"><span class="material-symbols-outlined" style="font-size:16px;">auto_awesome</span> Adil AI Workload & Fairness Audit</span></h3>
                            <p style="margin-top:0.25rem;">Analisis kecerdasan buatan Adil AI untuk pembagian beban kerja kelompok secara adil.</p>
                        </div>

                    </div>

                    <div id="adil-audit-result-container">
                        <!-- Filled dynamically by renderAdilAuditTab() -->
                    </div>
                 </div>

                 <!-- Tab Content: AI Discussion Board -->
                 <div id="tab-chat-ai" class="tab-content" style="display: none;">
                     <div class="surface" style="padding: 1.5rem; display: flex; flex-direction: column; height: 500px; max-height: 500px;">
                         <div style="display: flex; align-items: center; gap: 0.75rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1rem;">
                             <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--color-primary-500), var(--color-cyan-500)); display: flex; align-items: center; justify-content: center; color: white; box-shadow: var(--shadow-glow);">
                                 <span class="material-symbols-outlined">auto_awesome</span>
                             </div>
                             <div>
                                 <h3 style="margin: 0; font-size: 1.1rem;">Ruang Konsultasi Adil AI</h3>
                                 <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted);">Asisten cerdas pendistribusian tugas dan penyelesaian konflik kelompok</p>
                             </div>
                         </div>
                         
                         <!-- Chat Message Window -->
                         <div id="chat-ai-messages" style="flex: 1; overflow-y: auto; padding: 0.5rem; display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1rem;">
                             <!-- Welcome bubble -->
                             <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                                 <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-card); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; color: var(--color-cyan-400); flex-shrink: 0;">
                                     <span class="material-symbols-outlined" style="font-size: 16px;">smart_toy</span>
                                 </div>
                                 <div class="chat-bubble" style="background: var(--bg-card); border: 1px solid var(--border-color); padding: 0.75rem 1rem; border-radius: 0 16px 16px 16px; max-width: 80%; font-size: 0.9rem; line-height: 1.45;">
                                     Halo! Saya <strong>Adil AI</strong>. Tanyakan apa saja mengenai project kelompok <strong>"${pd.name}"</strong> ini. Saya bisa membantu merumuskan outline materi, membagi beban kerja secara adil, memberikan solusi konflik tim, atau tips presentasi kelompok!
                                 </div>
                             </div>
                         </div>
                         
                         <!-- Chat Form -->
                         <form onsubmit="appInstance.sendChatAIMessage(event)" style="display: flex; gap: 0.75rem; align-items: center; border-top: 1px solid var(--border-color); padding-top: 1rem;">
                             <input type="text" id="chat-ai-input" placeholder="Tanyakan saran pembagian tugas, draf presentasi, dll..." style="flex: 1; padding: 0.85rem 1.25rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 50px; color: var(--text-main); font-family: var(--font-body); font-size: 0.9rem;" required>
                             <button type="submit" class="btn btn-primary" style="border-radius: 50%; width: 46px; height: 46px; padding: 0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: var(--shadow-glow);">
                                 <span class="material-symbols-outlined">send</span>
                             </button>
                         </form>
                     </div>
                 </div>
            </div>
        `;
    }

    async renderAdilAuditTab() {
        const container = document.getElementById('adil-audit-result-container');
        if (!container) return;

        container.innerHTML = `<div style="text-align:center; padding:3rem; color:var(--color-cyan-400); font-weight:600;"><span class="material-symbols-outlined" style="animation: spin 1s infinite linear; vertical-align:middle; margin-right:0.5rem;">sync</span> Adil AI sedang mengaudit beban kerja kelompok...</div>`;

        const project = this.activeAccount.currentProjectDetails;
        const audit = await adilAI.auditWorkload(project);

        container.innerHTML = `
            <div class="ai-suggestion-card">
                <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1rem;">
                    <span class="material-symbols-outlined" style="font-size:32px; color:var(--color-cyan-400);">verified_user</span>
                    <div>
                        <h4 style="margin:0;">Status Keseimbangan Kelompok: <span style="color:var(--color-cyan-400);">${audit.fairnessRating}</span></h4>
                        <span style="font-size:0.8rem; color:var(--text-muted);">Diuji oleh Adil AI Engine</span>
                    </div>
                </div>
                <p style="color:var(--text-main); font-size:0.95rem; line-height:1.6;">
                    "${audit.recommendation}"
                </p>
                <p style="font-size:0.85rem; color:var(--text-muted); margin-top: 1rem;">${audit.summaryText}</p>
                <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.8rem; color:var(--text-muted);">Audit Trail Integrity: 100% Valid</span>
                    <button class="btn ai-btn btn-sm" onclick="appInstance.downloadAdilReport()"><span class="material-symbols-outlined">download</span> Unduh Laporan Audit AI (PDF)</button>
                </div>
            </div>
        `;
    }

    initChatAITab() {
        this.renderChatHistory();
    }

    renderChatHistory() {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;
        
        pd.aiChatHistory = pd.aiChatHistory || [];
        const chatMessages = document.getElementById('chat-ai-messages');
        if (!chatMessages) return;

        // Welcome message always at top
        let html = `
            <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-card); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; color: var(--color-cyan-400); flex-shrink: 0;">
                    <span class="material-symbols-outlined" style="font-size: 16px;">smart_toy</span>
                </div>
                <div class="chat-bubble" style="background: var(--bg-card); border: 1px solid var(--border-color); padding: 0.75rem 1rem; border-radius: 0 16px 16px 16px; max-width: 80%; font-size: 0.9rem; line-height: 1.45;">
                    Halo! Aku <strong>Adil AI</strong>. Tanyakan apa saja mengenai project kelompok <strong>"${pd.name}"</strong> ini. Aku bisa bantu merumuskan outline materi, membagi beban kerja secara adil, memberikan solusi konflik tim, atau tips presentasi kelompok!
                </div>
            </div>
        `;

        // Add history turns
        pd.aiChatHistory.forEach(turn => {
            const isUser = turn.role === 'user';
            const text = turn.parts[0].text;
            if (isUser) {
                html += `
                    <div style="display: flex; gap: 0.75rem; align-items: flex-start; justify-content: flex-end;">
                        <div class="chat-bubble" style="background: linear-gradient(135deg, var(--color-primary-600), var(--color-cyan-600)); border: 1px solid rgba(255, 255, 255, 0.1); padding: 0.75rem 1rem; border-radius: 16px 0 16px 16px; max-width: 80%; font-size: 0.9rem; line-height: 1.45; color: white; box-shadow: var(--shadow-glow);">
                            ${text}
                        </div>
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--color-cyan-500), var(--color-primary-500)); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.85rem; flex-shrink: 0;">
                            ${this.activeAccount.name.charAt(0)}
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
                        <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-card); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; color: var(--color-cyan-400); flex-shrink: 0;">
                            <span class="material-symbols-outlined" style="font-size: 16px;">smart_toy</span>
                        </div>
                        <div class="chat-bubble" style="background: var(--bg-card); border: 1px solid var(--border-color); padding: 0.75rem 1rem; border-radius: 0 16px 16px 16px; max-width: 80%; font-size: 0.9rem; line-height: 1.45;">
                            ${text}
                        </div>
                    </div>
                `;
            }
        });

        chatMessages.innerHTML = html;
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async sendChatAIMessage(e) {
        e.preventDefault();
        const inputEl = document.getElementById('chat-ai-input');
        if (!inputEl) return;
        const userMsgText = inputEl.value.trim();
        if (!userMsgText) return;
        inputEl.value = '';

        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) return;

        pd.aiChatHistory = pd.aiChatHistory || [];
        
        // Push user message to history
        pd.aiChatHistory.push({
            role: "user",
            parts: [{ text: userMsgText }]
        });

        // Re-render chat area to show user message immediately
        this.renderChatHistory();

        const chatMessages = document.getElementById('chat-ai-messages');
        if (!chatMessages) return;

        // Append typing indicator bubble
        const typingBubble = document.createElement('div');
        typingBubble.id = 'chat-ai-typing-indicator';
        typingBubble.style.display = 'flex';
        typingBubble.style.gap = '0.75rem';
        typingBubble.style.alignItems = 'flex-start';
        typingBubble.innerHTML = `
            <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-card); border: 1px solid var(--border-color); display: flex; align-items: center; justify-content: center; color: var(--color-cyan-400); flex-shrink: 0;">
                <span class="material-symbols-outlined" style="font-size: 16px;">smart_toy</span>
            </div>
            <div class="chat-bubble" style="background: var(--bg-card); border: 1px solid var(--border-color); padding: 0.75rem 1rem; border-radius: 0 16px 16px 16px; max-width: 80%; font-size: 0.9rem; line-height: 1.45; color: var(--text-muted); font-style: italic; display: flex; align-items: center; gap: 0.5rem;">
                <span class="material-symbols-outlined" style="animation: spin 1.5s infinite linear; font-size: 16px;">sync</span> Adil AI sedang menganalisis jawaban...
            </div>
        `;
        chatMessages.appendChild(typingBubble);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Prepare context
        const projectContext = {
            projectName: pd.name,
            subject: pd.subject,
            members: pd.members.map(m => `${m.name} (${m.role})`).join(', '),
            tasks: pd.tasks.map(t => `${t.title} [Assignee: ${t.assignee}, Weight: ${t.weight}%, Status: ${t.status}]`).join('; '),
            userName: this.activeAccount.name
        };

        // Fetch AI response
        const aiResponse = await adilAI.generateChatResponse(projectContext, pd.aiChatHistory);

        // Remove typing indicator
        const indicator = document.getElementById('chat-ai-typing-indicator');
        if (indicator) indicator.remove();

        // Push model response to history
        pd.aiChatHistory.push({
            role: "model",
            parts: [{ text: aiResponse }]
        });

        // Re-render chat area to show model message
        this.renderChatHistory();
    }

    async downloadAdilReport() {
        const pd = this.activeAccount.currentProjectDetails;
        if (!pd) {
            alert('Tidak ada project yang aktif.');
            return;
        }

        // Fetch audit details
        const audit = await adilAI.auditWorkload(pd);
        
        // Build members list HTML
        const membersHtml = pd.members.map(m => {
            const score = Object.values(MockDatabase).find(acc => acc.name === m.name)?.contributionScore || 100;
            return `
                <tr>
                    <td>${m.name}</td>
                    <td>${m.role}</td>
                    <td><strong style="color: ${score >= 80 ? '#10b981' : '#f43f5e'};">${score} / 100</strong></td>
                    <td>${m.isSlacker ? '<span class="badge-danger">Beban Terlapor</span>' : '<span class="badge-success">Aktif</span>'}</td>
                </tr>
            `;
        }).join('');

        // Build tasks list HTML
        const tasksHtml = pd.tasks.map(t => `
            <tr>
                <td>${t.title}</td>
                <td>${t.assignee}</td>
                <td>${t.weight}%</td>
                <td>${t.deadline}</td>
                <td><span class="status-${t.status.toLowerCase()}">${t.status}</span></td>
            </tr>
        `).join('');

        // Build activity log HTML
        const logHtml = pd.activityLog.map(log => `
            <div class="log-item">
                <span class="log-date">${log.date}</span> - <strong>${log.user}</strong>: ${log.action}
            </div>
        `).join('');

        const htmlContent = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Laporan Adil AI - ${pd.name}</title>
    <style>
        body {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #1e293b;
            line-height: 1.6;
            margin: 0;
            padding: 2rem;
            background-color: #f8fafc;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: #ffffff;
            padding: 3rem;
            border-radius: 12px;
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
            border: 1px solid #e2e8f0;
        }
        .header {
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 1.5rem;
            margin-bottom: 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .brand {
            font-size: 1.5rem;
            font-weight: 800;
            color: #6366f1;
        }
        .title {
            font-size: 1.75rem;
            font-weight: 700;
            margin: 0.5rem 0 0 0;
            color: #0f172a;
        }
        .meta-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
            margin-bottom: 2rem;
            background: #f1f5f9;
            padding: 1.25rem;
            border-radius: 8px;
            font-size: 0.9rem;
        }
        .section-title {
            font-size: 1.2rem;
            font-weight: 700;
            margin-top: 2rem;
            margin-bottom: 1rem;
            color: #1e293b;
            border-left: 4px solid #6366f1;
            padding-left: 0.75rem;
        }
        .audit-card {
            background: #f0fdfa;
            border: 1px solid #ccfbf1;
            padding: 1.5rem;
            border-radius: 8px;
            margin-bottom: 2rem;
        }
        .audit-rating {
            font-size: 1.25rem;
            font-weight: 700;
            color: #0d9488;
            margin-bottom: 0.5rem;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 2rem;
            font-size: 0.9rem;
        }
        th, td {
            text-align: left;
            padding: 0.75rem 1rem;
            border-bottom: 1px solid #e2e8f0;
        }
        th {
            background-color: #f8fafc;
            color: #475569;
            font-weight: 600;
        }
        .badge-danger {
            background: #ffe4e6;
            color: #e11d48;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .badge-success {
            background: #d1fae5;
            color: #059669;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .status-todo { color: #d97706; font-weight: 600; }
        .status-in_progress { color: #2563eb; font-weight: 600; }
        .status-completed { color: #059669; font-weight: 600; }
        .log-list {
            background: #f8fafc;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            max-height: 250px;
            overflow-y: auto;
            font-size: 0.85rem;
            border: 1px solid #e2e8f0;
        }
        .log-item {
            margin-bottom: 0.5rem;
            border-bottom: 1px dashed #e2e8f0;
            padding-bottom: 0.5rem;
        }
        .log-date {
            color: #64748b;
        }
        .footer {
            margin-top: 3rem;
            border-top: 1px solid #e2e8f0;
            padding-top: 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.8rem;
            color: #64748b;
        }
        .print-btn {
            background: #6366f1;
            color: white;
            border: none;
            padding: 0.75rem 1.5rem;
            font-weight: 600;
            border-radius: 6px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9rem;
            box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2);
        }
        .print-btn:hover {
            background: #4f46e5;
        }
        @media print {
            .print-btn { display: none; }
            body { background: white; padding: 0; }
            .container { border: none; box-shadow: none; padding: 0; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div>
                <div class="brand">AntiBeban</div>
                <h1 class="title">Laporan Kontribusi & Audit Kerja Kelompok</h1>
            </div>
            <button class="print-btn" onclick="window.print()">
                Cetak ke PDF / Print
            </button>
        </div>

        <div class="meta-grid">
            <div>
                <strong>Nama Kelompok / Project:</strong> ${pd.name}<br>
                <strong>Mata Pelajaran:</strong> ${pd.subject}<br>
                <strong>Kode Undangan:</strong> ${pd.invitationCode || 'AB-1234'}
            </div>
            <div style="text-align: right;">
                <strong>Tanggal Cetak:</strong> ${new Date().toLocaleDateString('id-ID')}<br>
                <strong>Dibuat Oleh:</strong> ${this.activeAccount.name}<br>
                <strong>Verifier Engine:</strong> Adil AI (Gemini Assistant)
            </div>
        </div>

        <div class="section-title">Hasil Audit Adil AI</div>
        <div class="audit-card">
            <div class="audit-rating">Rating Keseimbangan Tugas: ${audit.fairnessRating}</div>
            <p style="margin: 0; font-size: 0.95rem; line-height: 1.6;">
                "${audit.recommendation}"
            </p>
        </div>

        <div class="section-title">Daftar Kontribusi Anggota</div>
        <table>
            <thead>
                <tr>
                    <th>Nama Anggota</th>
                    <th>Peran</th>
                    <th>Skor Kontribusi</th>
                    <th>Status Kinerja</th>
                </tr>
            </thead>
            <tbody>
                ${membersHtml}
            </tbody>
        </table>

        <div class="section-title">Daftar Unit Tugas</div>
        <table>
            <thead>
                <tr>
                    <th>Nama Tugas</th>
                    <th>Penanggung Jawab</th>
                    <th>Bobot Persentase</th>
                    <th>Tenggat Waktu</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${tasksHtml}
            </tbody>
        </table>

        <div class="section-title">Log Aktivitas & Audit Trail</div>
        <div class="log-list">
            ${logHtml}
        </div>

        <div class="footer">
            <span>AntiBeban Platform &copy; 2026 - Laporan Sah Terverifikasi AI</span>
            <span>ID Dokumen: Doc-${Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
        </div>
    </div>
    
    <script>
        // Auto trigger print to PDF when opened
        window.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                window.print();
            }, 500);
        });
    </script>
</body>
</html>`;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Laporan_Adil_AI_${pd.name.replace(/\s+/g, '_')}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    renderTaskItem(task, index) {
        let statusBadge = '';
        let actionBtn = '';
        
        switch(task.status) {
            case 'COMPLETED': 
                statusBadge = '<span class="badge badge-success">Completed</span>'; 
                break;
            case 'IN_PROGRESS': 
                statusBadge = '<span class="badge badge-primary">In Progress</span>';
                if (task.assignee === this.activeAccount.name) {
                    actionBtn = `<button class="btn btn-secondary btn-sm" style="padding: 0.25rem 0.5rem; font-size:0.8rem;" onclick="appInstance.openCompleteTaskModal('${task.id}')">Kumpulkan Bukti</button>`;
                }
                break;
            case 'TODO': 
                statusBadge = '<span class="badge badge-warning">To Do</span>';
                if (task.assignee === this.activeAccount.name) {
                    actionBtn = `<button class="btn btn-primary btn-sm" style="padding: 0.25rem 0.5rem; font-size:0.8rem;" onclick="appInstance.openCompleteTaskModal('${task.id}')">Kumpulkan Bukti</button>`;
                }
                break;
        }

        const pd = this.activeAccount.currentProjectDetails;
        const isLeader = pd && pd.members.some(m => m.name === this.activeAccount.name && m.role === 'Leader');
        const editBtn = isLeader ? `<button class="btn btn-secondary btn-sm" style="padding: 0.25rem 0.5rem; font-size:0.8rem; display:flex; align-items:center; gap:0.25rem;" onclick="appInstance.openEditTaskModal('${task.id}')"><span class="material-symbols-outlined" style="font-size:14px;">edit</span> Edit</button>` : '';

        return `
            <div class="task-item stagger-${(index%4)+1}">
                <div style="display: flex; align-items: flex-start; gap: 1.25rem;">
                    <div style="margin-top: 0.2rem; color: ${task.status === 'COMPLETED' ? 'var(--color-emerald-400)' : 'var(--text-muted)'};">
                        <span class="material-symbols-outlined" style="font-size: 24px;">${task.status === 'COMPLETED' ? 'check_circle' : 'radio_button_unchecked'}</span>
                    </div>
                    <div>
                        <div class="task-title">${task.title}</div>
                        <div class="task-meta">
                            <span><span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">person</span> ${task.assignee}</span>
                            <span><span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">calendar_today</span> ${task.deadline}</span>
                            <span><span class="material-symbols-outlined" style="font-size: 16px; vertical-align: middle;">scale</span> Weight: ${task.weight}%</span>
                        </div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    ${actionBtn}
                    ${editBtn}
                    ${statusBadge}
                </div>
            </div>
        `;
    }

    renderModals() {
        return `
            <!-- Task Proof Submission Modal -->
            <div id="modal-task-proof" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Kumpulkan Bukti Tugas</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-task-proof')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.submitTaskProof(event)">
                        <p style="font-size: 0.85rem; color:var(--text-muted); margin-bottom:1rem;">Tugas Anda akan diverifikasi secara otomatis oleh sistem. Masukkan link bukti pengerjaan kelompok Anda (misal: Google Drive, GitHub, Canva, dll.).</p>
                        <div class="input-group">
                            <label>Link Bukti Kerja / Dokumen</label>
                            <input type="url" id="task-proof-link" required placeholder="https://docs.google.com/document/d/... " required>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem;">Kumpulkan Tugas & Update Skor</button>
                    </form>
                </div>
            </div>



            <!-- Logout Confirmation Modal -->
            <div id="modal-logout-confirm" class="modal-overlay">
                <div class="modal-content" style="text-align: center;">
                    <div style="width: 64px; height: 64px; background: rgba(244, 63, 94, 0.15); border: 1px solid var(--color-danger); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem; color: var(--color-danger);">
                        <span class="material-symbols-outlined" style="font-size: 36px;">logout</span>
                    </div>
                    <h2 style="margin-bottom: 0.5rem;">Konfirmasi Logout</h2>
                    <p style="margin-bottom: 2rem;">Apakah Anda yakin ingin keluar dari akun AntiBeban Anda?</p>
                    <div style="display: flex; gap: 1rem; justify-content: center;">
                        <button class="btn btn-secondary" onclick="appInstance.closeModal('modal-logout-confirm')">Batal</button>
                        <button class="btn btn-danger" onclick="appInstance.confirmLogoutAction()">Ya, Logout</button>
                    </div>
                </div>
            </div>

            <!-- Create Project Modal with Adil AI Generator -->
            <div id="modal-create-project" class="modal-overlay">
                <div class="modal-content" style="max-width: 540px;">
                    <div class="modal-header">
                        <h2>Buat Project (${this.activeAccount.level})</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-create-project')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.createProjectManual(event)">
                        <div class="input-group">
                            <label>Nama / Topik Project</label>
                            <input type="text" id="new-proj-name" required placeholder="Nama Project">
                        </div>
                        <div class="input-group">
                            <label>Mata Pelajaran / Kuliah</label>
                            <input type="text" id="new-proj-subject" required placeholder="Mata Pelajaran / Kuliah">
                        </div>

                        <div style="margin-top: 1rem; margin-bottom: 1rem;">
                            <button type="button" class="btn ai-btn" style="width: 100%; font-size: 0.9rem;" onclick="appInstance.triggerAdilBreakdown()">
                                <span class="material-symbols-outlined">auto_awesome</span> Rancang Sub-Tugas Kelompok dengan Adil AI
                            </button>
                        </div>

                        <div id="adil-tasks-preview"></div>

                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem; margin-top: 1rem;">Simpan Project Manual</button>
                    </form>
                </div>
            </div>

            <!-- Add Task Modal -->
            <div id="modal-add-task" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Tambah Tugas Kelompok</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-add-task')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.addTaskManual(event)">
                        <div class="input-group">
                            <label>Judul Tugas</label>
                            <input type="text" id="add-task-title" required placeholder="Judul Tugas">
                        </div>
                        <div class="input-group">
                            <label>Penanggung Jawab</label>
                            <select id="add-task-assignee">
                                <!-- Filled dynamically -->
                            </select>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="input-group">
                                <label>Bobot (%)</label>
                                <input type="number" id="add-task-weight" required placeholder="25" min="1" max="100">
                            </div>
                            <div class="input-group">
                                <label>Deadline</label>
                                <input type="date" id="add-task-deadline" required>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem; margin-top: 1rem;">Tambah Tugas</button>
                    </form>
                </div>
            </div>

            <!-- Edit Task Modal -->
            <div id="modal-edit-task" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Edit Tugas Kelompok</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-edit-task')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.updateTaskManual(event)">
                        <input type="hidden" id="edit-task-id">
                        <div class="input-group">
                            <label>Judul Tugas / Nama</label>
                            <input type="text" id="edit-task-title" required placeholder="Judul Tugas">
                        </div>
                        <div class="input-group">
                            <label>Penanggung Jawab</label>
                            <select id="edit-task-assignee">
                                <!-- Filled dynamically -->
                            </select>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="input-group">
                                <label>Bobot (%)</label>
                                <input type="number" id="edit-task-weight" required min="1" max="100">
                            </div>
                            <div class="input-group">
                                <label>Deadline</label>
                                <input type="date" id="edit-task-deadline" required>
                            </div>
                        </div>
                        <div class="input-group">
                            <label>Status</label>
                            <select id="edit-task-status">
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                            </select>
                        </div>
                        <div style="display: flex; gap: 1rem; margin-top: 1.25rem;">
                            <button type="button" class="btn btn-danger" style="flex: 1;" onclick="appInstance.deleteTaskManual()">Hapus</button>
                            <button type="submit" class="btn btn-primary" style="flex: 2; padding: 0.85rem;">Simpan</button>
                        </div>
                    </form>
                </div>
            </div>

            <!-- Join Project Modal -->
            <div id="modal-join-project" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Gabung Project Kelompok</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-join-project')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.joinProjectViaCode(event)">
                        <p style="font-size: 0.85rem; color:var(--text-muted); margin-bottom:1rem;">Masukkan kode undangan project kelompok yang dibagikan oleh teman atau ketua kelompok Anda.</p>
                        <div class="input-group">
                            <label>Kode Undangan</label>
                            <input type="text" id="join-proj-code" required placeholder="Contoh: AB-1234" style="text-transform: uppercase;">
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem; margin-top: 0.5rem;">Gabung Kelompok</button>
                    </form>
                </div>
            </div>

            <!-- Add Member Modal -->
            <div id="modal-add-member" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Tambah Anggota Kelompok</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-add-member')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.addMemberManual(event)">
                        <div class="input-group">
                            <label>Nama Anggota</label>
                            <input type="text" id="new-member-name" required placeholder="Nama Lengkap Anggota">
                        </div>
                        <div class="input-group">
                            <label>Peran / Role</label>
                            <select id="new-member-role">
                                <option value="Member">Member</option>
                                <option value="Co-Leader">Co-Leader</option>
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem; margin-top: 0.5rem;">Tambah Anggota</button>
                    </form>
                </div>
            </div>

            <!-- Edit Profile Modal -->
            <div id="modal-edit-profile" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Customize Profil Anda</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-edit-profile')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.updateProfile(event)">
                        <div class="input-group">
                            <label>Nama Lengkap</label>
                            <input type="text" id="edit-profile-name" required placeholder="Nama Lengkap">
                        </div>
                        <div class="input-group">
                            <label>Jenjang Pendidikan</label>
                            <select id="edit-profile-level">
                                <option value="SMP">SMP</option>
                                <option value="SMA">SMA</option>
                                <option value="Mahasiswa">Mahasiswa</option>
                                <option value="Pengajar / Dosen">Pengajar / Dosen</option>
                            </select>
                        </div>
                        <div class="input-group">
                            <label>Nama Sekolah / Kampus</label>
                            <input type="text" id="edit-profile-institution" required placeholder="Nama Sekolah / Kampus">
                        </div>
                        <div class="input-group">
                            <label>Peran / Role</label>
                            <select id="edit-profile-role" required>
                                <option value="Pelajar">Pelajar</option>
                                <option value="Pengajar">Pengajar</option>
                            </select>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.85rem; margin-top: 1rem;">Simpan Perubahan</button>
                    </form>
                </div>
            </div>

            <!-- Report Slacker Modal -->
            <div id="modal-report-slacker" class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Laporkan Anggota Pasif (Beban)</h2>
                        <button class="btn" onclick="appInstance.closeModal('modal-report-slacker')"><span class="material-symbols-outlined">close</span></button>
                    </div>
                    <form onsubmit="appInstance.submitSlackerReport(event)">
                        <p style="font-size: 0.85rem; color:var(--text-muted); margin-bottom:1rem;">Kirimkan keluhan beban kerja jika ada anggota yang pasif atau tidak berkontribusi. Laporan Anda akan mempengaruhi skor kontribusi secara langsung.</p>
                        <div class="input-group">
                            <label>Pilih Anggota</label>
                            <select id="report-slacker-select" required>
                                <!-- Filled dynamically -->
                            </select>
                        </div>
                        <div class="input-group">
                            <label>Alasan Laporan</label>
                            <select id="report-slacker-reason" required>
                                <option value="Hilang tanpa kabar di WhatsApp/Grup (Ghosting)">Hilang tanpa kabar di WhatsApp/Grup (Ghosting)</option>
                                <option value="Tugas dikerjakan asal-asalan / copy-paste">Tugas dikerjakan asal-asalan / copy-paste</option>
                                <option value="Terlambat mengumpulkan tugas melewati deadline">Terlambat mengumpulkan tugas melewati deadline</option>
                                <option value="Hanya ingin menumpang nama di makalah / presentasi">Hanya ingin menumpang nama di makalah / presentasi</option>
                            </select>
                        </div>
                        <div class="input-group">
                            <label>Detail Kejadian (Opsional)</label>
                            <textarea id="report-slacker-detail" placeholder="Jelaskan secara singkat detail kejadian..." style="width: 100%; height: 80px; padding: 0.5rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); color: var(--text-main); font-family: var(--font-body); resize: none;"></textarea>
                        </div>
                        <button type="submit" class="btn btn-danger" style="width: 100%; padding: 0.85rem; margin-top: 0.5rem;">Kirim Laporan & Potong Skor</button>
                    </form>
                </div>
            </div>
        `;
    }

    // Modal Control
    openModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.add('active');
    }

    closeModal(id) {
        const modal = document.getElementById(id);
        if (modal) modal.classList.remove('active');
    }

    attachEventListeners(hash) {
        // FAQ Accordion Interactivity
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            if (question) {
                question.addEventListener('click', () => {
                    const isActive = item.classList.contains('active');
                    faqItems.forEach(i => i.classList.remove('active'));
                    if (!isActive) item.classList.add('active');
                });
            }
        });

        // Theme Toggle
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                document.body.classList.toggle('light-mode');
                const icon = themeBtn.querySelector('.material-symbols-outlined');
                icon.textContent = document.body.classList.contains('light-mode') ? 'dark_mode' : 'light_mode';
            });
        }

        // Notifications Toggle
        const notifBtn = document.getElementById('notif-toggle');
        const notifDropdown = document.getElementById('notif-dropdown');
        if (notifBtn && notifDropdown) {
            notifBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                notifDropdown.classList.toggle('active');
                if (userDropdown) userDropdown.classList.remove('active');
            });
        }

        // User Menu Dropdown Toggle
        const userBtn = document.getElementById('user-menu-trigger');
        const userDropdown = document.getElementById('user-dropdown');
        if (userBtn && userDropdown) {
            userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                userDropdown.classList.toggle('active');
                if (notifDropdown) notifDropdown.classList.remove('active');
            });

            document.addEventListener('click', (e) => {
                if (userDropdown && !userDropdown.contains(e.target) && e.target !== userBtn) {
                    userDropdown.classList.remove('active');
                }
                if (notifDropdown && !notifDropdown.contains(e.target) && e.target !== notifBtn) {
                    notifDropdown.classList.remove('active');
                }
            });
        }

        // Tabs
        if (hash === '#/project') {
            const tabs = document.querySelectorAll('.tab');
            tabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    tabs.forEach(t => t.classList.remove('active'));
                    document.querySelectorAll('.tab-content').forEach(c => {
                        c.style.display = 'none';
                        c.classList.remove('stagger-3');
                    });
                    
                    const target = e.target;
                    target.classList.add('active');
                    const targetId = 'tab-' + target.getAttribute('data-target');
                    const contentElement = document.getElementById(targetId);
                    contentElement.style.display = 'block';
                    
                    void contentElement.offsetWidth;
                    contentElement.classList.add('stagger-3');
                });
            });
        }
    }
}

// Initialize app instance globally
let appInstance;
document.addEventListener('DOMContentLoaded', () => {
    appInstance = new App();
});
