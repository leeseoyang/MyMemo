/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  X, 
  Calendar,
  Hash,
  LayoutGrid,
  ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

type NoteFormData = {
  title: string;
  body: string;
  tags: string;
};

const STORAGE_KEY = 'mymemo.notes';

// --- Initial Seed Data ---
const SEED_DATA: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "디자인 시안 작업 시 폰트 크기는 16px을 기준으로 하며, 여백은 8px 배수를 사용합니다. 색상 팔레트는 브랜드 가이드라인을 엄격히 준수해야 합니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩터링\n3. 디자인 패턴의 아름다움\n4. 실용주의 프로그래머",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "사용자의 목소리를 텍스트로 변환하여 자동으로 태그를 달아주는 스마트 메모장 애플리케이션 개발. React와 Web Speech API 활용 고려.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  // --- State ---
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  
  // Note Form State
  const [formData, setFormData] = useState<NoteFormData>({
    title: '',
    body: '',
    tags: ''
  });

  // --- Effects ---
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        setNotes(SEED_DATA);
      }
    } else {
      setNotes(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    }
  }, []);

  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  // --- Derived State ---
  const allTags = useMemo(() => {
    const tagMap: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
    });
    return Object.entries(tagMap).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = !selectedTag || note.tags.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  // --- Handlers ---
  const handleOpenModal = (note: Note | null = null) => {
    if (note) {
      setEditingNote(note);
      setFormData({
        title: note.title,
        body: note.body,
        tags: note.tags.join(', ')
      });
    } else {
      setEditingNote(null);
      setFormData({ title: '', body: '', tags: '' });
    }
    setIsModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const tagsArray = formData.tags
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    if (editingNote) {
      setNotes(prev => prev.map(n => 
        n.id === editingNote.id 
          ? { ...n, ...formData, tags: tagsArray, updatedAt: new Date().toISOString() }
          : n
      ));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: formData.title,
        body: formData.body,
        tags: tagsArray,
        updatedAt: new Date().toISOString()
      };
      setNotes(prev => [newNote, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteNote = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('이 메모를 삭제할까요?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  // --- Render Helpers ---
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white border-b border-[#E5E7EB] px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#4F46E5] rounded-xl flex items-center justify-center text-white shadow-sm">
              <LayoutGrid size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-xl w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" size={18} />
            <input 
              type="text" 
              placeholder="제목, 내용, 태그로 검색..."
              className="w-full bg-[#F3F4F6] border-none rounded-full py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-[#4F46E5] outline-none text-sm transition-all shadow-inner"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white px-5 py-2.5 rounded-full font-medium transition-colors shadow-md active:scale-95"
          >
            <Plus size={20} />
            새 메모
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <nav className="space-y-1">
            <button 
              onClick={() => setSelectedTag(null)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                selectedTag === null ? 'bg-[#4F46E5] text-white shadow-lg' : 'hover:bg-white text-[#4B5563]'
              }`}
            >
              <div className="flex items-center gap-3">
                <LayoutGrid size={18} />
                <span className="font-medium">전체</span>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                selectedTag === null ? 'bg-white/20' : 'bg-[#F3F4F6]'
              }`}>
                {notes.length}
              </span>
            </button>

            <div className="pt-6 pb-2 px-4">
              <h2 className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">주요 태그</h2>
            </div>

            {allTags.map(([tag, count]) => (
              <button 
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  selectedTag === tag ? 'bg-[#4F46E5] text-white shadow-lg font-medium' : 'hover:bg-white text-[#4B5563]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Hash size={18} className={selectedTag === tag ? 'text-white' : 'text-[#9CA3AF]'} />
                  <span>{tag}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  selectedTag === tag ? 'bg-white/20' : 'bg-[#F3F4F6]'
                }`}>
                  {count}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <section className="flex-1">
          {filteredNotes.length === 0 ? (
            <div className="h-[400px] flex flex-col items-center justify-center text-[#9CA3AF] bg-white rounded-3xl border-2 border-dashed border-[#E5E7EB]">
              <Search size={48} strokeWidth={1.5} className="mb-4 opacity-20" />
              <p>검색 결과가 없습니다.</p>
              <button 
                onClick={() => {setSearchQuery(''); setSelectedTag(null);}}
                className="mt-4 text-[#4F46E5] hover:underline text-sm font-medium"
              >
                필터 초기화
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map(note => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    key={note.id}
                    onClick={() => handleOpenModal(note)}
                    className="group relative bg-white p-6 rounded-2xl border border-[#E5E7EB] hover:border-[#4F46E5] hover:shadow-xl transition-all cursor-pointer flex flex-col h-full"
                  >
                    <button 
                      onClick={(e) => handleDeleteNote(e, note.id)}
                      className="absolute top-4 right-4 p-2 text-[#9CA3AF] hover:text-red-500 hover:bg-red-50 transition-all rounded-lg opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                    
                    <div className="mb-4">
                      <h3 className="text-lg font-bold text-[#111827] line-clamp-1 mb-2 group-hover:text-[#4F46E5] transition-colors">{note.title}</h3>
                      <p className="text-[#6B7280] text-sm leading-relaxed line-clamp-3 whitespace-pre-wrap">{note.body}</p>
                    </div>

                    <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
                      {note.tags.map(tag => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 bg-[#EEF2FF] text-[#4F46E5] rounded-full font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#F3F4F6] flex items-center justify-between text-[#9CA3AF]">
                      <div className="flex items-center gap-1.5 text-xs">
                        <Calendar size={14} />
                        <span>{formatDate(note.updatedAt)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#111827]/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <form onSubmit={handleSaveNote} className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-[#111827]">
                    {editingNote ? '메모 수정' : '새 메모 작성'}
                  </h2>
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 text-[#9CA3AF] hover:bg-[#F3F4F6] rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">제목</label>
                    <input 
                      autoFocus
                      required
                      type="text" 
                      placeholder="제목을 입력하세요"
                      className="w-full text-lg font-medium border-b-2 border-[#F3F4F6] focus:border-[#4F46E5] py-2 outline-none transition-colors"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2">내용</label>
                    <textarea 
                      required
                      rows={6}
                      placeholder="메모의 내용을 자유롭게 적어보세요..."
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-4 focus:ring-2 focus:ring-[#4F46E5] focus:bg-white outline-none transition-all resize-none text-sm leading-relaxed shadow-inner"
                      value={formData.body}
                      onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-2 flex items-center gap-1">
                      <TagIcon size={12} />
                      태그
                    </label>
                    <div className="relative mt-2">
                      <input 
                        type="text" 
                        placeholder="태그를 쉼표(,)로 구분하여 입력하세요"
                        className="w-full bg-[#F3F4F6] border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-[#4F46E5] outline-none text-sm transition-all"
                        value={formData.tags}
                        onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 px-6 py-3.5 rounded-xl text-[#4B5563] bg-[#F3F4F6] hover:bg-[#E5E7EB] font-semibold transition-all"
                  >
                    취소
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3.5 rounded-xl text-white bg-[#4F46E5] hover:bg-[#4338CA] font-semibold shadow-lg shadow-[#4F46E5]/30 transition-all active:scale-[0.98]"
                  >
                    {editingNote ? '수정 완료' : '메모 저장'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
