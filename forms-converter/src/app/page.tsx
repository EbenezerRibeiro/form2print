'use client';

import { useState } from 'react';
import { Globe, Settings, FileText, ArrowRight, Upload, Loader2, Download, FileType } from 'lucide-react';

const translations = {
  pt: {
    heroTitle: "Seus formulários,<br/>lindamente documentados.",
    heroSub: "Cole o link público do Google ou Microsoft Forms. Nós transformamos em PDF ou Word otimizado instantaneamente.",
    inputPlaceholder: "Cole a URL do formulário aqui...",
    generateBtn: "Extrair do Link",
    createZeroBtn: "Criar do Zero",
    loadingExt: "Extraindo com IA...",
    docHeader: "Cabeçalho do Documento",
    backBtn: "← Voltar",
    titlePlaceholder: "Título do Formulário",
    descPlaceholder: "Adicionar descrição opcional...",
    questionsExtracted: "perguntas",
    newOption: "+ Nova Opção",
    changeToMultiple: "Mudar Tipo de Pergunta",
    addQuestion: "Adicionar Pergunta",
    visualAesthetics: "Estética Visual",
    yourBrand: "Sua Marca",
    changeImage: "Trocar Imagem",
    upload: "Fazer Upload",
    fontSize: "Tamanho da Fonte",
    tight: "Apertado",
    spacious: "Espaçoso",
    cleanMode: "Modo Limpo",
    cleanModeDesc: "Exporta documento sem estilos.",
    export: "Exportar",
    pdfDoc: "Documento PDF",
    wordDoc: "Formatado Word",
    errorExtract: "Falha na extração",
    // Tipos de Pergunta
    typeShortText: "Resposta Curta",
    typeParagraph: "Parágrafo",
    typeMultipleChoice: "Múltipla Escolha (Única)",
    typeCheckboxes: "Caixas de Seleção (Várias)",
    typeDropdown: "Lista Suspensa",
    typeLinearScale: "Escala Linear (1 a 5)",
    typeDate: "Data",
    typeTime: "Horário"
  },
  en: {
    heroTitle: "Your forms,<br/>beautifully documented.",
    heroSub: "Paste the public link of Google or Microsoft Forms. We transform it into an optimized PDF or Word instantly.",
    inputPlaceholder: "Paste the form URL here...",
    generateBtn: "Extract from Link",
    createZeroBtn: "Create from Scratch",
    loadingExt: "Extracting with AI...",
    docHeader: "Document Header",
    backBtn: "← Back",
    titlePlaceholder: "Form Title",
    descPlaceholder: "Add optional description...",
    questionsExtracted: "questions",
    newOption: "+ New Option",
    changeToMultiple: "Change Question Type",
    addQuestion: "Add Question",
    visualAesthetics: "Visual Aesthetics",
    yourBrand: "Your Brand",
    changeImage: "Change Image",
    upload: "Upload",
    fontSize: "Font Size",
    tight: "Tight",
    spacious: "Spacious",
    cleanMode: "Clean Mode",
    cleanModeDesc: "Exports document without styles.",
    export: "Export",
    pdfDoc: "PDF Document",
    wordDoc: "Word Format",
    errorExtract: "Extraction failed",
    // Question Types
    typeShortText: "Short Text",
    typeParagraph: "Paragraph",
    typeMultipleChoice: "Multiple Choice",
    typeCheckboxes: "Checkboxes",
    typeDropdown: "Dropdown",
    typeLinearScale: "Linear Scale (1 to 5)",
    typeDate: "Date",
    typeTime: "Time"
  }
};

export type QuestionType = 'short_text' | 'paragraph' | 'multiple_choice' | 'checkboxes' | 'dropdown' | 'linear_scale' | 'date' | 'time';

export interface FormQuestion {
  title: string;
  type: QuestionType;
  options?: string[];
}

export interface FormData {
  title: string;
  description: string;
  questions: FormQuestion[];
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<FormData | null>(null);
  const [step, setStep] = useState(1);
  const [lang, setLang] = useState<'pt'|'en'>('pt');
  
  const t = translations[lang];

  // Customization State
  const [fontSize, setFontSize] = useState(12);
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [simpleMode, setSimpleMode] = useState(false);

  const handleCreateFromScratch = () => {
    setFormData({
      title: "Novo Formulário",
      description: "Este é um formulário criado nativamente no Form2Print.",
      questions: [
        {
           title: "Qual o seu nome?",
           type: "short_text"
        },
        {
           title: "Escolha uma opção",
           type: "multiple_choice",
           options: ["Opção 1", "Opção 2", "Opção 3"]
        }
      ]
    });
    setStep(2);
  };

  // Edição das perguntas
  const handleQuestionChange = (index: number, newTitle: string) => {
    if (!formData) return;
    const newQuestions = [...formData.questions];
    newQuestions[index].title = newTitle;
    setFormData({ ...formData, questions: newQuestions });
  };
  
  const handleQuestionTypeChange = (index: number, newType: QuestionType) => {
    if (!formData) return;
    const newQuestions = [...formData.questions];
    newQuestions[index].type = newType;
    // Se mudou para um tipo que requer opções e não tem, inicializa
    if (['multiple_choice', 'checkboxes', 'dropdown'].includes(newType)) {
       if (!newQuestions[index].options || newQuestions[index].options?.length === 0) {
           newQuestions[index].options = ["Opção 1"];
       }
    }
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleAddQuestion = () => {
    if (!formData) return;
    const prevQuestions = formData.questions || [];
    setFormData({
      ...formData,
      questions: [
        ...prevQuestions,
        { title: 'Nova Pergunta', type: 'short_text' }
      ]
    });
  };

  const handleRemoveQuestion = (index: number) => {
    if (!formData) return;
    const newQuestions = formData.questions.filter((_, i) => i !== index);
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleOptionChange = (qIndex: number, optIndex: number, newValue: string) => {
    if (!formData) return;
    const newQuestions = [...formData.questions];
    if (newQuestions[qIndex].options) {
      newQuestions[qIndex].options![optIndex] = newValue;
    }
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleAddOption = (qIndex: number) => {
    if (!formData) return;
    const newQuestions = [...formData.questions];
    if (!newQuestions[qIndex].options) newQuestions[qIndex].options = [];
    newQuestions[qIndex].options!.push('Nova Opção');
    // Força mudar o tipo para multiple choice se tentar adicionar opção a algo bruto
    if (!['multiple_choice', 'checkboxes', 'dropdown'].includes(newQuestions[qIndex].type)) {
       newQuestions[qIndex].type = 'multiple_choice';
    }
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    if (!formData) return;
    const newQuestions = [...formData.questions];
    if (newQuestions[qIndex].options) {
      newQuestions[qIndex].options = newQuestions[qIndex].options!.filter((_: any, i: number) => i !== optIndex);
      if (newQuestions[qIndex].options.length === 0) newQuestions[qIndex].type = 'short_text';
    }
    setFormData({ ...formData, questions: newQuestions });
  };

  const handleExtract = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Falha na extração');
      }

      setFormData(data.data);
      setStep(2);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExport = async (type: 'word' | 'pdf') => {
    try {
      setLoading(true);
      const res = await fetch(`/api/export/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          formData, 
          options: { fontSize, logoBase64, simpleMode } 
        })
      });

      if (!res.ok) throw new Error(`Falha ao gerar ${type.toUpperCase()}`);

      const blob = await res.blob();
      const urlDownload = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = urlDownload;
      
      const safeTitle = formData?.title ? formData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() : 'documento';
      a.download = `${safeTitle}.${type === 'word' ? 'docx' : 'pdf'}`;
      
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(urlDownload);
      
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFBF7] font-sans text-stone-800 selection:bg-stone-200">
      <header className="py-6 px-6 sm:px-12 flex items-center justify-between sticky top-0 z-10 bg-[#FDFBF7]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-stone-900 p-2 rounded-xl">
             <FileText className="w-5 h-5 text-[#FDFBF7]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">Form2<span className="text-stone-400 font-normal">Print</span></h1>
        </div>
        
        <button 
          onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')}
          className="flex items-center gap-2 bg-white border border-stone-200 px-3 py-1.5 rounded-full text-xs font-semibold text-stone-600 hover:bg-stone-50 transition-colors shadow-sm"
        >
          <Globe className="w-3.5 h-3.5" />
          {lang === 'pt' ? 'EN' : 'PT-BR'}
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 sm:py-16 flex flex-col md:flex-row gap-6 sm:gap-10">
        
        {/* Lado Esquerdo - Extração */}
        <div className="flex-1 w-full relative">
          {step === 1 && (
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 p-6 sm:p-12 transition-all h-full flex flex-col justify-center">
              <div className="w-20 h-20 bg-stone-50 rounded-2xl flex items-center justify-center mb-8 border border-stone-100">
                 <FileType className="w-10 h-10 text-stone-400 stroke-[1.5]" />
              </div>
              <h2 
                className="text-3xl sm:text-4xl font-semibold mb-4 tracking-tight text-stone-900 leading-tight"
                dangerouslySetInnerHTML={{ __html: t.heroTitle }}
              />
              <p className="text-stone-500 mb-10 max-w-sm text-base sm:text-lg leading-relaxed">
                {t.heroSub}
              </p>

              <div className="space-y-4 text-left w-full mt-auto sm:mt-0">
                <div className="relative group">
                  <input
                    type="url"
                    placeholder={t.inputPlaceholder}
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full pl-6 pr-4 py-5 rounded-2xl bg-stone-50 hover:bg-stone-100 border border-transparent focus:bg-white focus:border-stone-300 focus:ring-4 focus:ring-stone-100 transition-all outline-none text-base text-stone-800 placeholder:text-stone-400"
                  />
                </div>
                
                {error && <p className="text-red-500 text-sm ml-2 font-medium bg-red-50 w-fit px-3 py-1 rounded-lg">{error}</p>}

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleExtract}
                    disabled={loading || !url}
                    className="flex-1 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed text-white font-medium py-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-base shadow-sm active:scale-[0.98]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        {t.loadingExt}
                      </>
                    ) : (
                      <>
                        {t.generateBtn}
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleCreateFromScratch}
                    className="sm:w-auto px-6 bg-white border-2 border-stone-200 hover:border-stone-900 hover:bg-stone-50 text-stone-900 font-medium py-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-base active:scale-[0.98]"
                  >
                     {t.createZeroBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && formData && (
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 p-6 sm:p-10 h-full flex flex-col">
              <div className="flex flex-col gap-2 mb-8 border-b border-stone-100 pb-8">
                 <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-bold tracking-widest text-stone-400 uppercase">{t.docHeader}</span>
                    <button onClick={() => setStep(1)} className="text-sm font-medium text-stone-400 hover:text-stone-900 transition-colors flex items-center gap-1">
                        {t.backBtn}
                    </button>
                 </div>
                 
                 <input 
                   type="text" 
                   value={formData.title} 
                   onChange={(e) => setFormData({...formData, title: e.target.value})}
                   placeholder={t.titlePlaceholder}
                   className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 bg-transparent border-0 border-b border-transparent hover:border-stone-200 focus:border-stone-900 focus:ring-0 px-0 py-1 transition-colors w-full outline-none"
                 />
                 
                 <textarea 
                   value={formData.description || ''} 
                   onChange={(e) => setFormData({...formData, description: e.target.value})}
                   placeholder={t.descPlaceholder}
                   rows={2}
                   className="text-stone-500 text-sm sm:text-base leading-relaxed bg-transparent border-0 border-b border-transparent hover:border-stone-200 focus:border-stone-900 focus:ring-0 px-0 py-1 transition-colors w-full resize-none outline-none custom-scrollbar"
                 />
                 
                 <div className="flex mt-2">
                   <p className="text-stone-500 text-xs font-medium bg-stone-50 border border-stone-100 px-3 py-1.5 rounded-full inline-block">
                     {formData.questions?.length || 0} {t.questionsExtracted}
                   </p>
                 </div>
              </div>
              
              <div className="space-y-4 overflow-y-auto max-h-[50vh] pr-2 sm:pr-4 custom-scrollbar flex-1">
                {formData.questions?.map((q: any, i: number) => (
                  <div key={i} className="p-5 rounded-2xl bg-[#FCFAF8] border border-stone-100/50 transition-colors relative group">
                    <button 
                      onClick={() => handleRemoveQuestion(i)} 
                      className="absolute top-4 right-4 text-stone-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remover Pergunta"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                    
                    {/* Header da Pergunta & Seletor de Tipo */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 mb-5 pr-8">
                       <div className="flex-1 flex gap-2 w-full">
                          <span className="font-semibold text-stone-400 mt-1 flex-shrink-0">{i+1}.</span>
                          <textarea
                            value={q.title}
                            onChange={(e) => handleQuestionChange(i, e.target.value)}
                            className="font-semibold text-stone-800 text-sm sm:text-base leading-snug bg-transparent border-0 border-b border-transparent hover:border-stone-200 focus:border-stone-900 focus:ring-0 px-0 py-1 transition-colors w-full resize-none outline-none custom-scrollbar"
                            rows={1}
                          />
                       </div>
                       <select
                         value={q.type}
                         onChange={(e) => handleQuestionTypeChange(i, e.target.value as QuestionType)}
                         className="w-full sm:w-auto mt-2 sm:mt-0 max-w-[200px] text-xs font-semibold text-stone-600 bg-white border border-stone-200 rounded-lg py-1.5 px-3 focus:ring-0 focus:border-stone-400 outline-none shadow-sm cursor-pointer"
                       >
                         <option value="short_text">{t.typeShortText}</option>
                         <option value="paragraph">{t.typeParagraph}</option>
                         <option value="multiple_choice">{t.typeMultipleChoice}</option>
                         <option value="checkboxes">{t.typeCheckboxes}</option>
                         <option value="dropdown">{t.typeDropdown}</option>
                         <option value="linear_scale">{t.typeLinearScale}</option>
                         <option value="date">{t.typeDate}</option>
                         <option value="time">{t.typeTime}</option>
                       </select>
                    </div>

                    {/* Renderizador Múltipla Escolha / Checkboxes / Dropdown */}
                    {['multiple_choice', 'checkboxes', 'dropdown'].includes(q.type) && (
                      <div className="flex flex-col gap-3 pl-6">
                        {q.options?.map((opt: string, j: number) => (
                          <div key={j} className="flex items-center gap-3 text-sm text-stone-600 bg-white p-2 rounded-xl border border-stone-100 shadow-sm relative group/opt">
                             {q.type === 'multiple_choice' && <div className="w-4 h-4 border-2 border-stone-300 rounded-full flex-shrink-0"></div>}
                             {q.type === 'checkboxes' && <div className="w-4 h-4 border-2 border-stone-300 rounded-sm flex-shrink-0"></div>}
                             {q.type === 'dropdown' && <span className="text-xs font-bold text-stone-400 w-4 text-center">{j+1}.</span>}
                             
                             <input 
                               value={opt}
                               onChange={(e) => handleOptionChange(i, j, e.target.value)}
                               className="flex-1 bg-transparent border-none focus:ring-0 outline-none p-0 text-sm text-stone-700 font-medium"
                             />
                             <button
                               onClick={() => handleRemoveOption(i, j)}
                               className="text-stone-300 hover:text-red-400 opacity-0 group-hover/opt:opacity-100 transition-opacity px-2"
                             >
                               ✕
                             </button>
                          </div>
                        ))}
                        <button 
                           onClick={() => handleAddOption(i)}
                           className="text-xs font-semibold text-stone-500 hover:text-stone-800 w-fit mt-1 flex items-center gap-1 transition-colors py-1.5 px-3 bg-stone-100 rounded-lg hover:bg-stone-200"
                        >
                           {t.newOption}
                        </button>
                      </div>
                    )}

                    {/* Renderizador Resposta Curta / Parágrafo */}
                    {['short_text', 'paragraph'].includes(q.type) && (
                      <div className="pl-6 w-full max-w-[80%]">
                         <div className={`border-b-2 border-stone-200/80 w-full border-dashed ${q.type === 'short_text' ? 'w-[60%] h-8' : 'w-full h-16 border-b-[1px] rounded-bl-xl border-l-2'}`}></div>
                         <p className="text-[10px] text-stone-400 mt-2 font-medium uppercase tracking-wider">{q.type === 'short_text' ? t.typeShortText : t.typeParagraph}</p>
                      </div>
                    )}

                    {/* Renderizador Escala Linear */}
                    {q.type === 'linear_scale' && (
                      <div className="pl-6 pt-2 w-full">
                         <div className="flex items-center justify-between max-w-[300px] mb-2">
                            {[1,2,3,4,5].map(n => (
                              <div key={n} className="flex flex-col items-center gap-2">
                                <span className="text-[11px] font-bold text-stone-400">{n}</span>
                                <div className="w-5 h-5 rounded-full border-2 border-stone-200"></div>
                              </div>
                            ))}
                         </div>
                         <p className="text-[10px] text-stone-400 mt-3 font-medium uppercase tracking-wider">{t.typeLinearScale}</p>
                      </div>
                    )}

                    {/* Renderizador Data / Hora */}
                    {['date', 'time'].includes(q.type) && (
                      <div className="pl-6 w-full max-w-[200px]">
                         <div className="flex items-center justify-between border-b-2 border-stone-300 pb-2 mb-2">
                            <span className="text-stone-400 text-xs">{q.type === 'date' ? 'DD / MM / AAAA' : '-- : --'}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-stone-300"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                         </div>
                         <p className="text-[10px] text-stone-400 mt-2 font-medium uppercase tracking-wider">{q.type === 'date' ? t.typeDate : t.typeTime}</p>
                      </div>
                    )}
                  </div>
                ))}

                <button 
                  onClick={handleAddQuestion}
                  className="w-full py-4 border-2 border-dashed border-stone-200 rounded-2xl text-stone-500 font-medium hover:bg-stone-50 hover:border-stone-300 hover:text-stone-700 transition-all flex items-center justify-center gap-2"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                   {t.addQuestion}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Lado Direito - Settings & Export */}
        {step === 2 && (
          <div className="w-full md:w-80 flex flex-col gap-4 sm:gap-6">
            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-8">
                <Settings className="w-5 h-5 text-stone-400" />
                <h3 className="font-semibold text-stone-800">{t.visualAesthetics}</h3>
              </div>

              <div className="space-y-8">
                <div>
                  <label className="block text-sm font-semibold text-stone-700 mb-3">{t.yourBrand}</label>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-stone-200 border-dashed rounded-2xl cursor-pointer bg-stone-50/50 hover:bg-stone-50 hover:border-stone-300 transition-all overflow-hidden relative group">
                    {logoBase64 ? (
                      <>
                        <img src={logoBase64} alt="Logo" className="w-full h-full object-contain p-4 group-hover:opacity-40 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-xs font-semibold text-stone-800 bg-white px-3 py-1.5 rounded-full shadow-sm">{t.changeImage}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-stone-400">
                        <Upload className="w-6 h-6 mb-3 stroke-[1.5]" />
                        <p className="text-sm font-medium text-stone-600">{t.upload}</p>
                        <p className="text-xs mt-1">PNG, JPG</p>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-stone-700">{t.fontSize}</label>
                    <span className="text-xs font-bold text-stone-500 bg-stone-100 px-2 py-1 rounded-md">{fontSize}pt</span>
                  </div>
                  <input 
                    type="range" 
                    min="8" max="18" 
                    value={fontSize} 
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-stone-900 hover:accent-stone-800 transition-colors"
                  />
                  <div className="flex justify-between text-[11px] font-medium text-stone-400 mt-2">
                    <span>{t.tight}</span>
                    <span>{t.spacious}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-stone-700">{t.cleanMode}</span>
                    <span className="text-[11px] text-stone-400">{t.cleanModeDesc}</span>
                  </div>
                  <button 
                    onClick={() => setSimpleMode(!simpleMode)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${simpleMode ? 'bg-stone-900' : 'bg-stone-200'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${simpleMode ? 'translate-x-6' : 'translate-x-1.5'}`} />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-stone-100 p-6 sm:p-8 space-y-4">
               <h3 className="font-semibold text-stone-800 mb-2">{t.export}</h3>
               <button 
                 onClick={() => handleExport('pdf')}
                 disabled={loading}
                 className="w-full flex items-center justify-between px-5 py-4 bg-[#FFF8F6] text-[#A63C24] hover:bg-[#FFEAE4] disabled:opacity-50 rounded-2xl font-semibold transition-all group"
               >
                 <span className="flex items-center gap-3">
                   <div className="bg-white p-1.5 rounded-lg shadow-sm group-hover:scale-105 transition-transform text-[#A63C24]">
                      <Download className="w-4 h-4 stroke-[2.5]" />
                   </div>
                   {t.pdfDoc}
                 </span>
               </button>
               <button 
                 onClick={() => handleExport('word')}
                 disabled={loading}
                 className="w-full flex items-center justify-between px-5 py-4 bg-[#F2F7FF] text-[#1E4E9D] hover:bg-[#E0EEFF] disabled:opacity-50 rounded-2xl font-semibold transition-all group"
               >
                 <span className="flex items-center gap-3">
                    <div className="bg-white p-1.5 rounded-lg shadow-sm group-hover:scale-105 transition-transform text-[#1E4E9D]">
                      <FileText className="w-4 h-4 stroke-[2.5]" />
                   </div>
                   {t.wordDoc}
                 </span>
               </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
