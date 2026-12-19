import React, { useState, useEffect } from 'react';
import { supabase } from "./supabaseClient.js";
import {
  BookOpen, Calculator, ChartNoAxesColumnIncreasing, ChevronRight,
  CircleHelp, ClipboardList, Home, LogOut, Menu, Medal, Settings,
  ShieldCheck, Sparkles, Star, Trophy, UserRound, Users, X, Check,
  RotateCcw, ArrowLeft, LockKeyhole
} from "lucide-react";

const initialCards = [
  "Budi mempunyai 7 buah apel.",
  "Ibu memberikan 3 buah apel lagi.",
  "Sekarang Budi mempunyai 10 buah apel.",
  "Budi mempunyai 5 buah jeruk.",
  "Budi memakan 2 buah apel."
];

const levels = [
  { id: 1, title: "Ayo Mulai!", subtitle: "Penjumlahan sederhana", difficulty: "Mudah", color: "green", icon: "🌱", questions: 10 },
  { id: 2, title: "Makin Pintar", subtitle: "Penjumlahan & pengurangan", difficulty: "Sedang", color: "yellow", icon: "⭐", questions: 10 },
  { id: 3, title: "Jago Matematika", subtitle: "Soal cerita campuran", difficulty: "Sulit", color: "pink", icon: "🏆", questions: 10 }
];

function App() {
  const [page, setPage] = useState("student-form");
  const [student, setStudent] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [sessionError, setSessionError] = useState("");
  const [savingSession, setSavingSession] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [role, setRole] = useState("student");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [chosen, setChosen] = useState([]);
  const [checked, setChecked] = useState(false);
  const [questionNo, setQuestionNo] = useState(1);

  // Simpan identitas sebagai sesi baru setiap kali siswa akan bermain.
  const startStudentSession = async (formData) => {
    setSessionError("");
    if (!supabase) {
      setSessionError("Koneksi Supabase belum diatur. Lengkapi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY terlebih dahulu.");
      return;
    }

    setSavingSession(true);
    const newSessionId = globalThis.crypto?.randomUUID?.();
    if (!newSessionId) {
      setSavingSession(false);
      setSessionError("Browser tidak mendukung pembuatan ID sesi. Coba gunakan browser versi terbaru.");
      return;
    }
    const { error } = await supabase.from("student_sessions").insert({
      id: newSessionId,
      full_name: formData.fullName.trim(),
      nickname: formData.nickname.trim(),
      grade: Number(formData.grade),
      school: formData.school.trim()
    });
    setSavingSession(false);

    if (error) {
      setSessionError(`Data belum berhasil disimpan: ${error.message}`);
      return;
    }

    setStudent(formData);
    setSessionId(newSessionId);
    setPage("dashboard");
  };

  const navigate = (next) => {
    setPage(next);
    setMobileMenu(false);
    setChosen([]);
    setChecked(false);
  };

  const selectCard = (card) => {
    if (chosen.includes(card) || chosen.length >= 3) return;
    setChosen([...chosen, card]);
    setChecked(false);
  };

  const removeCard = (index) => {
    setChosen(chosen.filter((_, i) => i !== index));
    setChecked(false);
  };

  const correct = chosen.join("|") === initialCards.slice(0, 3).join("|");

  const checkAnswer = async () => {
    setChecked(true);
    setResultMessage("");
    if (!supabase || !sessionId) {
      setResultMessage("Hasil belum tersimpan. Periksa koneksi Supabase.");
      return;
    }

    const isCorrect = chosen.join("|") === initialCards.slice(0, 3).join("|");
    const { error } = await supabase.from("game_results").insert({
      session_id: sessionId,
      level_no: selectedLevel,
      question_no: questionNo,
      selected_cards: chosen,
      is_correct: isCorrect,
      score: isCorrect ? 10 : 0
    });
    setResultMessage(error ? `Hasil gagal disimpan: ${error.message}` : "Hasil permainan berhasil disimpan!");
  };

  // Form identitas menjadi halaman pertama sebelum menu permainan dibuka.
  if (page === "student-form") {
    return <StudentRegistration onSubmit={startStudentSession} loading={savingSession} error={sessionError} />;
  }

  const menuItems = role === "student"
    ? [
        { id: "dashboard", label: "Dashboard", icon: Home },
        { id: "levels", label: "Permainan", icon: Calculator },
        { id: "ranking", label: "Ranking", icon: Trophy },
        { id: "profile", label: "Profil Saya", icon: UserRound }
      ]
    : [
        { id: "admin", label: "Dashboard Guru", icon: Home },
        { id: "manage", label: "Kelola Soal", icon: ClipboardList },
        { id: "students", label: "Data Siswa", icon: Users }
      ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Calculator size={23} /></div>
          <div><strong>monsakun</strong><span>Math Adventure</span></div>
          <button className="icon-button close-menu" onClick={() => setMobileMenu(false)} aria-label="Tutup menu"><X size={19}/></button>
        </div>

        <div className="sidebar-label">MENU UTAMA</div>
        <nav className="side-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = page === item.id || (item.id === "levels" && page === "game");
            return (
              <button key={item.id} className={`nav-item ${active ? "active" : ""}`} onClick={() => navigate(item.id)}>
                <Icon size={19} /><span>{item.label}</span>
                {active && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18}/></div>
            <strong>Butuh bantuan?</strong>
            <p>Tanyakan kepada guru jika kamu mengalami kesulitan.</p>
          </div>
          <button className="nav-item logout" onClick={() => { setRole("student"); navigate("login"); }}>
            <LogOut size={19}/><span>Keluar</span>
          </button>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-backdrop" onClick={() => setMobileMenu(false)} aria-label="Tutup menu" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-toggle" onClick={() => setMobileMenu(true)} aria-label="Buka menu"><Menu size={21}/></button>
            <div><span className="breadcrumb">Monsakun</span><span className="breadcrumb-separator">/</span><strong>{pageTitle(page, role)}</strong></div>
          </div>
          <div className="topbar-right">
            <button className="role-switch" onClick={() => { if (role === "student") { setStudent(null); setSessionId(null); setSessionError(""); setPage("student-form"); } else { setRole("student"); navigate("dashboard"); } }}>
              <ShieldCheck size={16}/>{role === "student" ? "Ganti Siswa" : "Mode Siswa"}
            </button>
            <div className="avatar">{role === "student" ? (student?.nickname?.[0] || "S").toUpperCase() : "G"}</div>
            <div className="user-info"><strong>{role === "student" ? (student?.nickname || "Siswa") : "Guru"}</strong><span>{role === "student" ? `Kelas ${student?.grade || "-"} SD` : "Administrator"}</span></div>
          </div>
        </header>

        <div className="page-content">
          {page === "dashboard" && <Dashboard studentName={student?.nickname || student?.fullName || "Teman"} onPlay={() => navigate("levels")} onRanking={() => navigate("ranking")} />}
          {page === "levels" && <Levels onChoose={(id) => { setSelectedLevel(id); setQuestionNo(1); navigate("game"); }} />}
          {page === "game" && <Game level={selectedLevel} questionNo={questionNo} chosen={chosen} checked={checked} correct={correct} resultMessage={resultMessage} onSelect={selectCard} onRemove={removeCard} onCheck={checkAnswer} onReset={() => {setChosen([]);setChecked(false);setResultMessage("");}} onNext={() => {setQuestionNo(questionNo + 1);setChosen([]);setChecked(false);setResultMessage("");}} />}
          {page === "ranking" && <Ranking />}
          {page === "profile" && <Profile student={student} />}
          {page === "admin" && <Admin />}
          {page === "manage" && <ManageQuestions />}
          {page === "students" && <Students />}
          {page === "login" && <Login onLogin={() => navigate("dashboard")} />}
        </div>
      </main>
    </div>
  );
}

function StudentRegistration({ onSubmit, loading, error }) {
  const [formData, setFormData] = useState({ fullName: "", nickname: "", grade: "", school: "" });
  const [validation, setValidation] = useState("");

  const update = (field, value) => setFormData(current => ({ ...current, [field]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (!formData.fullName.trim() || !formData.nickname.trim() || !formData.grade || !formData.school.trim()) {
      setValidation("Semua data wajib diisi sebelum mulai bermain.");
      return;
    }
    setValidation("");
    onSubmit(formData);
  };

  return <div className="student-entry-page">
    <div className="student-entry-card">
      <div className="student-entry-brand"><div className="brand-mark"><Calculator size={25}/></div><div><strong>monsakun</strong><span>Math Adventure</span></div></div>
      <span className="eyebrow">SELAMAT DATANG</span>
      <h1>Siapa yang akan bermain?</h1>
      <p className="student-entry-description">Isi identitasmu terlebih dahulu agar hasil permainan bisa dicatat oleh guru.</p>
      <form onSubmit={submit} className="student-entry-form">
        <label htmlFor="fullName">Nama lengkap</label>
        <input id="fullName" value={formData.fullName} onChange={e => update("fullName", e.target.value)} placeholder="Contoh: Aditya Pratama" maxLength={100}/>
        <label htmlFor="nickname">Nama panggilan</label>
        <input id="nickname" value={formData.nickname} onChange={e => update("nickname", e.target.value)} placeholder="Contoh: Adit" maxLength={40}/>
        <label htmlFor="grade">Kelas</label>
        <select id="grade" value={formData.grade} onChange={e => update("grade", e.target.value)}>
          <option value="">Pilih kelas</option><option value="4">Kelas 4 SD</option><option value="5">Kelas 5 SD</option><option value="6">Kelas 6 SD</option>
        </select>
        <label htmlFor="school">Asal sekolah</label>
        <input id="school" value={formData.school} onChange={e => update("school", e.target.value)} placeholder="Nama sekolah" maxLength={120}/>
        {(validation || error) && <div className="student-entry-error">{validation || error}</div>}
        <button className="btn btn-primary full-btn" type="submit" disabled={loading}>{loading ? "Menyimpan data..." : "Simpan dan Mulai Bermain"}<ChevronRight size={18}/></button>
      </form>
      <small className="student-entry-note">Data digunakan untuk mencatat hasil belajar Monsakun. Akun dan kata sandi tidak diperlukan.</small>
    </div>
  </div>;
}

function pageTitle(page, role) {
  const titles = { dashboard: "Dashboard", levels: "Pilih Permainan", game: "Permainan", ranking: "Ranking", profile: "Profil Saya", admin: "Dashboard Guru", manage: "Kelola Soal", students: "Data Siswa", login: "Masuk" };
  return titles[page] || (role === "student" ? "Dashboard" : "Dashboard Guru");
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard({ studentName, onPlay, onRanking }) {
  return <>
    <section className="welcome-banner">
      <div className="welcome-copy">
        <span className="welcome-tag"><Sparkles size={14}/> Waktunya belajar!</span>
        <h1>Halo, {studentName}! <span>👋</span></h1>
        <p>Siap mengasah kemampuan matematikamu hari ini?</p>
        <button className="btn btn-primary" onClick={onPlay}>Mulai Bermain <ChevronRight size={18}/></button>
      </div>
      <div className="welcome-art" aria-hidden="true"><div className="art-circle">＋</div><div className="art-card art-card-one">7 + 3</div><div className="art-card art-card-two">⭐</div><div className="art-mascot">🧮</div></div>
    </section>

    <div className="section-title-row"><div><h2>Ringkasan Belajarmu</h2><p>Terus semangat, kamu pasti bisa!</p></div></div>
    <section className="stats-grid">
      <StatCard icon={<Star size={21}/>} color="yellow" value="120" label="Total Bintang" note="+20 minggu ini"/>
      <StatCard icon={<BookOpen size={21}/>} color="blue" value="12 / 30" label="Soal Diselesaikan" note="40% selesai"/>
      <StatCard icon={<Trophy size={21}/>} color="green" value="85%" label="Jawaban Benar" note="Pertahankan!"/>
    </section>

    <div className="content-grid">
      <section className="panel level-panel">
        <div className="panel-heading"><div><h2>Level Permainan</h2><p>Pilih level dan mulai tantanganmu.</p></div><button className="text-button" onClick={onPlay}>Lihat semua <ChevronRight size={16}/></button></div>
        <div className="mini-levels">
          {levels.map(level => <div className={`mini-level ${level.color}`} key={level.id}><div className="level-emoji">{level.icon}</div><div className="mini-level-info"><strong>Level {level.id}</strong><span>{level.subtitle}</span></div><span className="level-status">{level.id === 1 ? "Mulai" : "Terkunci"}</span></div>)}
        </div>
      </section>
      <section className="panel progress-panel">
        <div className="panel-heading"><div><h2>Progres Belajar</h2><p>Perkembanganmu sejauh ini.</p></div><ChartNoAxesColumnIncreasing size={20} className="muted-icon"/></div>
        <div className="progress-number"><strong>12</strong><span>/ 30 soal</span></div>
        <div className="progress-track"><div style={{width:"40%"}}/></div>
        <div className="progress-foot"><span>40% terselesaikan</span><strong>Semangat! 💪</strong></div>
        <button className="btn btn-light full-btn" onClick={onRanking}>Lihat Ranking <Trophy size={16}/></button>
      </section>
    </div>
    <div className="tip-box"><div className="tip-icon">💡</div><div><strong>Tips hari ini</strong><p>Baca setiap kartu dengan teliti sebelum menyusunnya. Tidak perlu terburu-buru!</p></div></div>
  </>;
}

function StatCard({ icon, color, value, label, note }) {
  return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div><strong className="stat-value">{value}</strong><span className="stat-label">{label}</span><span className="stat-note">{note}</span></div></div>;
}

function Levels({ onChoose }) {
  return <>
    <PageHeading eyebrow="PETUALANGAN MATEMATIKA" title="Pilih Level Permainan" description="Selesaikan tantangan satu per satu dan kumpulkan bintang!" />
    <div className="level-list">
      {levels.map(level => <div className={`level-card ${level.color}`} key={level.id}>
        <div className="level-card-icon">{level.icon}</div>
        <div className="level-card-content"><span className="level-kicker">LEVEL {level.id}</span><h2>{level.title}</h2><p>{level.subtitle}</p><div className="level-meta"><span><BookOpen size={15}/> {level.questions} soal</span><span><Medal size={15}/> {level.difficulty}</span></div></div>
        <button className={`btn ${level.id === 1 ? "btn-primary" : "btn-disabled"}`} disabled={level.id !== 1} onClick={() => onChoose(level.id)}>{level.id === 1 ? "Mulai Level" : "Segera Hadir"} <ChevronRight size={17}/></button>
      </div>)}
    </div>
    <div className="tip-box"><div className="tip-icon">🎯</div><div><strong>Mulai dari level pertama</strong><p>Selesaikan semua soal di satu level untuk membuka tantangan berikutnya.</p></div></div>
  </>;
}

function Game({ level, questionNo, chosen, checked, correct, resultMessage, onSelect, onRemove, onCheck, onReset, onNext }) {
  const [showHint, setShowHint] = useState(false);
  return <>
    <div className="game-topline"><button className="back-button" onClick={() => window.history.length > 1 ? window.history.back() : null}><ArrowLeft size={17}/> Level permainan</button><span className="game-level-label">LEVEL {level} <span>•</span> SOAL {questionNo}/10</span></div>
    <div className="game-progress"><div style={{width:`${questionNo*10}%`}}/></div>
    <div className="game-layout">
      <section className="game-main panel">
        <div className="game-title"><span className="game-badge">🧩 Tantangan {questionNo}</span><h1>Susun Cerita Matematikanya!</h1><p>Pilih 3 kartu yang tepat untuk membuat cerita sesuai operasi berikut.</p></div>
        <div className="math-question"><span>OPERASI MATEMATIKA</span><strong>7 + 3 = 10</strong><p>Buat cerita penjumlahan yang sesuai!</p></div>
        <div className="answer-area">
          <div className="answer-heading"><strong>Susunan Jawabanmu</strong><span>{chosen.length}/3 kartu</span></div>
          {[0,1,2].map((slot) => <button className={`answer-slot ${chosen[slot] ? "filled" : ""}`} key={slot} onClick={() => chosen[slot] && onRemove(slot)}>
            <span className="slot-number">{slot+1}</span><span>{chosen[slot] || "Pilih kartu di bawah ini"}</span>{chosen[slot] && <X size={16}/>}
          </button>)}
        </div>
        <div className="cards-area">
          <div className="answer-heading"><strong>Pilih Kartu Kalimat</strong><span>Klik kartu untuk memilih</span></div>
          <div className="sentence-cards">{initialCards.map((card, index) => <button key={index} disabled={chosen.includes(card) || chosen.length >= 3 || checked} className={`sentence-card ${chosen.includes(card) ? "selected" : ""}`} onClick={() => onSelect(card)}><span className="card-letter">{String.fromCharCode(65+index)}</span><span>{card}</span></button>)}</div>
        </div>
        {checked && <div className={`feedback ${correct ? "success" : "try-again"}`}><strong>{correct ? "Hebat! Jawabanmu benar 🎉" : "Belum tepat, coba lagi ya!"}</strong><p>{correct ? "Kamu berhasil menyusun cerita matematika yang sesuai." : "Perhatikan jumlah awal, perubahan jumlah, dan jumlah akhirnya."}</p>{resultMessage && <small>{resultMessage}</small>}</div>}
        <div className="game-actions"><button className="btn btn-light" onClick={onReset}><RotateCcw size={16}/> Ulangi</button><button className="btn btn-primary" disabled={chosen.length !== 3 || checked} onClick={onCheck}>Periksa Jawaban <Check size={17}/></button>{checked && correct && <button className="btn btn-success" onClick={onNext}>Soal Berikutnya <ChevronRight size={17}/></button>}</div>
      </section>
      <aside className="game-side">
        <div className="panel side-help"><div className="side-help-icon">💡</div><h3>Butuh Petunjuk?</h3><p>Susun cerita mulai dari kondisi awal, apa yang terjadi, lalu hasil akhirnya.</p><button className="text-button" onClick={() => setShowHint(!showHint)}>{showHint ? "Sembunyikan petunjuk" : "Lihat petunjuk"}</button>{showHint && <div className="hint-detail">Petunjuk: kalimat pertama menjelaskan jumlah apel Budi sebelum diberi apel lagi.</div>}</div>
        <div className="panel score-card"><span>SKOR SEMENTARA</span><strong>⭐ 120</strong><small>Terus kumpulkan bintang!</small></div>
      </aside>
    </div>
  </>;
}

function Ranking() {
  const people = [{name:"Nadia Putri",score:180,rank:1,emoji:"🥇",initial:"N"},{name:"Rafi Ahmad",score:150,rank:2,emoji:"🥈",initial:"R"},{name:"Adit Pratama",score:120,rank:3,emoji:"🥉",initial:"A"},{name:"Salsa",score:100,rank:4,emoji:"",initial:"S"},{name:"Dimas",score:90,rank:5,emoji:"",initial:"D"}];
  return <><PageHeading eyebrow="PAPAN PERINGKAT" title="Ranking Siswa" description="Terus belajar dan kumpulkan bintang untuk naik peringkat!" /><section className="panel ranking-panel"><div className="panel-heading"><div><h2>Ranking Minggu Ini</h2><p>Kelas 5 SD • Contoh data tampilan</p></div><Trophy className="muted-icon" size={23}/></div>{people.map(p=><div className={`ranking-row ${p.rank===3?"my-rank":""}`} key={p.rank}><div className="rank-number">{p.emoji || p.rank}</div><div className="person-avatar">{p.initial}</div><strong>{p.name} {p.rank===3 && <span className="you-tag">Kamu</span>}</strong><span className="rank-score"><Star size={15} fill="currentColor"/> {p.score}</span></div>)}</section></>;
}

function Profile({ student }) {
  return <><PageHeading eyebrow="IDENTITAS SISWA" title="Profil Siswa" description="Data yang kamu isi sebelum memulai sesi permainan."/><section className="panel profile-panel"><div className="profile-avatar">{(student?.nickname?.[0] || "S").toUpperCase()}</div><h2>{student?.fullName || "Siswa"}</h2><p className="profile-subtitle">Siswa • Kelas {student?.grade || "-"} SD</p><div className="profile-details"><div><span>Nama panggilan</span><strong>{student?.nickname || "-"}</strong></div><div><span>Kelas</span><strong>{student?.grade || "-"} SD</strong></div><div><span>Asal sekolah</span><strong>{student?.school || "-"}</strong></div><div><span>Status</span><strong>Sesi aktif</strong></div></div></section></>;
}

function Admin() {
  return <><PageHeading eyebrow="AREA GURU" title="Dashboard Guru" description="Pantau aktivitas belajar dan perkembangan siswa."/><div className="stats-grid"><StatCard icon={<Users size={21}/>} color="blue" value="28" label="Total Siswa" note="Terdaftar"/><StatCard icon={<ClipboardList size={21}/>} color="yellow" value="30" label="Total Soal" note="3 level"/><StatCard icon={<Trophy size={21}/>} color="green" value="82%" label="Rata-rata" note="Jawaban benar"/></div><section className="panel admin-shortcuts"><h2>Menu Pengelolaan</h2><div className="shortcut-grid"><div><ClipboardList/><strong>Kelola Soal</strong><span>Tambah dan edit soal</span></div><div><Users/><strong>Data Siswa</strong><span>Lihat daftar siswa</span></div><div><ChartNoAxesColumnIncreasing/><strong>Laporan Belajar</strong><span>Pantau hasil belajar</span></div></div></section></>;
}

function ManageQuestions() {
  return <><PageHeading eyebrow="PENGELOLAAN KONTEN" title="Kelola Soal" description="Daftar soal Monsakun yang tersedia." action={<button className="btn btn-primary">+ Tambah Soal</button>}/><section className="panel table-panel"><div className="table-row table-head"><span>Soal</span><span>Level</span><span>Jumlah kartu</span><span>Status</span></div>{["Cerita apel Budi","Kelereng milik Rani","Buku di perpustakaan","Pensil milik Dika"].map((q,i)=><div className="table-row" key={q}><strong>{q}</strong><span>Level {i<2?1:2}</span><span>5 kartu</span><span className="status-active">Aktif</span></div>)}</section></>;
}

function Students() {
  return <><PageHeading eyebrow="DATA AKADEMIK" title="Data Siswa" description="Daftar siswa yang menggunakan Monsakun."/><section className="panel table-panel"><div className="table-row table-head"><span>Nama</span><span>Kelas</span><span>Progres</span><span>Skor</span></div>{[["Adit Pratama","5 SD","12/30","120"],["Nadia Putri","5 SD","18/30","180"],["Rafi Ahmad","5 SD","15/30","150"],["Salsa","5 SD","10/30","100"]].map(row=><div className="table-row" key={row[0]}>{row.map((v,i)=><span key={i}>{i===0?<strong>{v}</strong>:v}</span>)}</div>)}</section></>;
}

function Login({ onLogin }) {
  return <div className="login-wrap"><div className="login-card"><div className="brand-mark login-mark"><Calculator size={25}/></div><span className="eyebrow">SELAMAT DATANG</span><h1>Masuk ke Monsakun</h1><p>Yuk, lanjutkan petualangan matematikamu!</p><label>Nama pengguna</label><input placeholder="Masukkan nama pengguna"/><label>Kata sandi</label><input type="password" placeholder="Masukkan kata sandi"/><button className="btn btn-primary full-btn" onClick={onLogin}>Masuk <ChevronRight size={17}/></button><small>Demo tampilan: tombol masuk belum terhubung ke autentikasi.</small></div></div>;
}

export default App;
