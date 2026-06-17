import React, { useState, useCallback } from 'react'
import { 
  Upload, FileText, Image, Trash2, Download, Eye, 
  Loader2, CheckCircle2, AlertCircle, FileUp, X,
  Building2, Ruler, Weight, HardHat, BarChart3, Layers,
  StickyNote, Pin
} from 'lucide-react'
import {
  extractPdfPages,
  hasEmbeddedText,
  extractPdfText,
  ocrPage,
  processImageFile,
  generateCroppedSnippet,
  parseEngineeringData,
  ensureUniqueItems
} from './utils/ocrUtils'

/* ═══════════════════════════════════════════════════════════════
   FOCUS BOX COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function FocusBox({ focusNotes, setFocusNotes, focusColor, setFocusColor }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [newNote, setNewNote] = useState('')

  const colors = [
    { name: 'Blue', bg: '#dbeafe', border: '#2563eb', text: '#1e40af' },
    { name: 'Green', bg: '#d1fae5', border: '#10b981', text: '#065f46' },
    { name: 'Amber', bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
    { name: 'Red', bg: '#fee2e2', border: '#ef4444', text: '#991b1b' },
    { name: 'Purple', bg: '#ede9fe', border: '#8b5cf6', text: '#5b21b6' },
  ]

  const addNote = () => {
    if (!newNote.trim()) return
    setFocusNotes(prev => [...prev, {
      id: Date.now(),
      text: newNote.trim(),
      created: new Date().toLocaleTimeString(),
      pinned: false
    }])
    setNewNote('')
  }

  const removeNote = (id) => {
    setFocusNotes(prev => prev.filter(n => n.id !== id))
  }

  const togglePin = (id) => {
    setFocusNotes(prev => prev.map(n => 
      n.id === id ? { ...n, pinned: !n.pinned } : n
    ))
  }

  const currentColor = colors.find(c => c.name.toLowerCase() === focusColor) || colors[0]

  return (
    <div className="card" style={{ 
      marginBottom: '24px',
      border: `2px solid ${currentColor.border}`,
      background: currentColor.bg
    }}>
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        style={{ 
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          borderBottom: isExpanded ? `1px solid ${currentColor.border}40` : 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <StickyNote size={20} color={currentColor.text} />
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: currentColor.text, margin: 0 }}>
            Focus Box
          </h3>
          <span className="badge" style={{ 
            background: currentColor.border + '20',
            color: currentColor.text,
            fontSize: '11px'
          }}>
            {focusNotes.length} notes
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {colors.map(c => (
              <button
                key={c.name}
                onClick={(e) => { e.stopPropagation(); setFocusColor(c.name.toLowerCase()) }}
                title={c.name}
                style={{
                  width: '18px', height: '18px', borderRadius: '50%',
                  border: focusColor === c.name.toLowerCase() ? '2px solid var(--gray-800)' : '2px solid transparent',
                  background: c.border, cursor: 'pointer'
                }}
              />
            ))}
          </div>
          <span style={{ 
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s', color: currentColor.text
          }}>▼</span>
        </div>
      </div>

      {isExpanded && (
        <div style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addNote()}
              placeholder="Type a constraint, note, or focus point..."
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 'var(--radius)',
                border: `1px solid ${currentColor.border}60`, background: 'white',
                fontSize: '14px', outline: 'none', color: 'var(--gray-800)'
              }}
            />
            <button 
              onClick={addNote}
              className="btn btn-primary"
              style={{ background: currentColor.border, padding: '10px 18px' }}
            >
              Add
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {focusNotes.length === 0 && (
              <p style={{ 
                textAlign: 'center', color: currentColor.text + '80',
                fontSize: '13px', padding: '12px', fontStyle: 'italic'
              }}>
                No focus notes yet. Add constraints, requirements, or reminders here.
              </p>
            )}

            {[...focusNotes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).map(note => (
              <div key={note.id} className="animate-fade-in" style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 14px', background: 'white',
                borderRadius: 'var(--radius)',
                border: `1px solid ${currentColor.border}40`,
                boxShadow: 'var(--shadow-sm)'
              }}>
                <button
                  onClick={() => togglePin(note.id)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '4px', color: note.pinned ? currentColor.border : 'var(--gray-300)'
                  }}
                  title={note.pinned ? 'Unpin' : 'Pin to top'}
                >
                  <Pin size={14} style={{ transform: note.pinned ? 'rotate(-45deg)' : 'none' }} />
                </button>

                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--gray-800)', fontWeight: note.pinned ? '600' : '400' }}>
                    {note.text}
                  </p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--gray-400)' }}>
                    {note.created} {note.pinned && '• Pinned'}
                  </p>
                </div>

                <button
                  onClick={() => removeNote(note.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--gray-400)' }}
                  title="Remove note"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '12px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['Critical', 'Review', 'Dimension Check', 'Material Spec', 'Client Request'].map(tag => (
              <button
                key={tag}
                onClick={() => {
                  setFocusNotes(prev => [...prev, {
                    id: Date.now(), text: `[${tag}] `,
                    created: new Date().toLocaleTimeString(), pinned: false
                  }])
                }}
                style={{
                  padding: '4px 10px', borderRadius: '9999px',
                  border: `1px solid ${currentColor.border}50`, background: 'white',
                  fontSize: '12px', color: currentColor.text, cursor: 'pointer'
                }}
              >
                + {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   HEADER COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function Header() {
  return (
    <header className="card" style={{ marginBottom: '24px', padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ 
          width: '56px', height: '56px', borderRadius: '14px', 
          background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Building2 size={28} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--gray-900)', marginBottom: '4px' }}>
            AI Document Analyzer
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--gray-500)' }}>
            Client-side OCR & Engineering Data Extraction — No API Keys Required
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-green"><CheckCircle2 size={12} /> 100% Private</span>
          <span className="badge badge-blue"><Layers size={12} /> Runs in Browser</span>
          <span className="badge badge-amber"><HardHat size={12} /> Engineering Focus</span>
        </div>
      </div>
    </header>
  )
}

/* ═══════════════════════════════════════════════════════════════
   DROP ZONE COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function DropZone({ onFilesDrop, disabled }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = React.useRef(null)

  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragOver(true); }, [])
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setIsDragOver(false); }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    onFilesDrop(files)
  }, [onFilesDrop])

  const handleFileInput = useCallback((e) => {
    const files = Array.from(e.target.files)
    onFilesDrop(files)
    e.target.value = ''
  }, [onFilesDrop])

  return (
    <div
      className={`drop-zone ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1 }}
    >
      <input ref={fileInputRef} type="file" multiple
        accept=".pdf,.png,.jpg,.jpeg,.webp,.bmp,.tiff"
        onChange={handleFileInput} style={{ display: 'none' }} disabled={disabled} />
      <div style={{ 
        width: '72px', height: '72px', borderRadius: '50%', 
        background: 'var(--primary-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px'
      }}>
        <FileUp size={32} color="var(--primary)" />
      </div>
      <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--gray-800)', marginBottom: '8px' }}>
        Drop your documents here
      </h3>
      <p style={{ fontSize: '14px', color: 'var(--gray-500)', marginBottom: '16px' }}>
        Supports PDF, PNG, JPG, WEBP, BMP, TIFF
      </p>
      <button className="btn btn-primary" disabled={disabled}>
        <Upload size={16} /> Browse Files
      </button>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   FILE LIST COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function FileList({ files, onRemove, processingFile }) {
  if (files.length === 0) return null
  return (
    <div className="card" style={{ marginTop: '24px', padding: '20px' }}>
      <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <FileText size={18} /> Uploaded Files ({files.length})
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {files.map((file, idx) => (
          <div key={idx} className="animate-fade-in" style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '12px 16px', background: 'var(--gray-50)',
            borderRadius: 'var(--radius)', border: '1px solid var(--gray-200)'
          }}>
            {file.type.includes('pdf') ? <FileText size={20} color="var(--danger)" /> : <Image size={20} color="var(--primary)" />}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '14px', fontWeight: '500', color: 'var(--gray-800)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {file.name}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--gray-400)' }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            {processingFile === file.name && <Loader2 size={18} className="animate-spin" color="var(--primary)" />}
            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => onRemove(idx)} title="Remove file">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   PROGRESS BAR COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function ProgressBar({ label, progress, subLabel, stage }) {
  const stageColors = { rendering: '#3b82f6', ocr: '#8b5cf6', parsing: '#10b981', complete: '#10b981' }
  return (
    <div className="animate-fade-in" style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--gray-700)' }}>{label}</span>
        <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{subLabel}</span>
      </div>
      <div className="progress-container">
        <div className="progress-bar" style={{ 
          width: `${Math.min(100, Math.max(0, progress))}%`,
          background: `linear-gradient(90deg, ${stageColors[stage] || stageColors.rendering}, ${stageColors[stage] || stageColors.rendering}dd)`
        }} />
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   PAGE THUMBNAIL COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function PageThumbnail({ pageData, isSelected, onClick }) {
  return (
    <div onClick={onClick} className="card-hover" style={{
      cursor: 'pointer', border: isSelected ? '2px solid var(--primary)' : '2px solid transparent',
      borderRadius: 'var(--radius)', overflow: 'hidden', transition: 'var(--transition)',
      width: '140px', flexShrink: 0
    }}>
      <div style={{ position: 'relative', paddingTop: '129%' }}>
        <img src={pageData.imageUrl} alt={`Page ${pageData.pageNum}`} style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover'
        }} />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'rgba(0,0,0,0.7)', color: 'white',
          padding: '4px 8px', fontSize: '12px', fontWeight: '600', textAlign: 'center'
        }}>
          Page {pageData.pageNum}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   DATA ITEM CARD COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function DataItemCard({ item, pageImage }) {
  const [expanded, setExpanded] = useState(false)
  const [snippetUrl, setSnippetUrl] = useState(null)
  const [loadingSnippet, setLoadingSnippet] = useState(false)

  const handleViewSnippet = async () => {
    if (!pageImage || !item.bbox) return
    if (snippetUrl) { setExpanded(!expanded); return }

    setLoadingSnippet(true)
    try {
      const url = await generateCroppedSnippet(pageImage, item.bbox, item.pageWidth || 800, item.pageHeight || 1100)
      setSnippetUrl(url)
      setExpanded(true)
    } catch (err) { console.error('Failed to generate snippet:', err) }
    setLoadingSnippet(false)
  }

  const typeIcons = {
    'Dimension': <Ruler size={16} />, 'Area': <BarChart3 size={16} />, 'Volume': <Layers size={16} />,
    'Load/Force': <Weight size={16} />, 'Pressure/Stress': <HardHat size={16} />,
    'Material Spec': <Building2 size={16} />, 'Column/Beam ID': <Building2 size={16} />,
    'Elevation': <Layers size={16} />, 'Rebar Detail': <Ruler size={16} />, 'Drawing Reference': <FileText size={16} />
  }

  const typeColors = {
    'Dimension': '#3b82f6', 'Area': '#10b981', 'Volume': '#8b5cf6', 'Load/Force': '#f59e0b',
    'Pressure/Stress': '#ef4444', 'Material Spec': '#06b6d4', 'Column/Beam ID': '#ec4899',
    'Elevation': '#6366f1', 'Rebar Detail': '#14b8a6', 'Drawing Reference': '#84cc16'
  }

  return (
    <tr className="animate-fade-in">
      <td><span style={{ fontWeight: '600', color: 'var(--gray-900)' }}>#{item.sequenceNumber}</span></td>
      <td>
        <span className="badge" style={{ 
          background: `${typeColors[item.type] || '#6b7280'}15`, 
          color: typeColors[item.type] || '#6b7280', fontSize: '11px'
        }}>
          {typeIcons[item.type]}{item.type}
        </span>
      </td>
      <td>
        <div style={{ fontWeight: '500', color: 'var(--gray-800)' }}>
          {item.value || item.material || item.element || item.quantity || item.type || 'N/A'}
          {item.unit && <span style={{ color: 'var(--gray-500)', marginLeft: '4px' }}>{item.unit}</span>}
          {item.identifier && <span style={{ color: 'var(--gray-500)', marginLeft: '4px' }}>({item.identifier})</span>}
          {item.grade && <span style={{ color: 'var(--gray-500)', marginLeft: '4px' }}>Grade {item.grade}</span>}
          {item.diameter && <span style={{ color: 'var(--gray-500)', marginLeft: '4px' }}>Ø{item.diameter}{item.unit}</span>}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '2px' }}>
          Raw: "{item.raw}"
        </div>
      </td>
      <td><span className="badge badge-blue" style={{ fontSize: '11px' }}>Page {item.pageNum}</span></td>
      <td><span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{item.confidence}%</span></td>
      <td>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '12px' }}
            onClick={handleViewSnippet} disabled={loadingSnippet}>
            {loadingSnippet ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
            {expanded ? 'Hide' : 'View'} Snippet
          </button>
        </div>
        {expanded && snippetUrl && (
          <div className="animate-fade-in" style={{ marginTop: '12px' }}>
            <div className="image-preview" style={{ maxWidth: '400px' }}>
              <img src={snippetUrl} alt="Detected snippet" style={{ width: '100%', display: 'block' }} />
            </div>
            <p style={{ fontSize: '11px', color: 'var(--gray-400)', marginTop: '6px' }}>
              <AlertCircle size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              Red box indicates the detected data region on the original page
            </p>
          </div>
        )}
      </td>
    </tr>
  )
}

/* ═══════════════════════════════════════════════════════════════
   RESULTS PANEL COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function ResultsPanel({ results, pages, onExport, onClear }) {
  const [selectedPage, setSelectedPage] = useState(null)
  const [filterType, setFilterType] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  if (!results || results.length === 0) return null

  const allTypes = ['All', ...new Set(results.map(r => r.type))]

  const filtered = results.filter(item => {
    const matchesType = filterType === 'All' || item.type === filterType
    const matchesSearch = !searchTerm || 
      item.raw?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.value?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.material?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.identifier?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesType && matchesSearch
  })

  const selectedPageData = selectedPage ? pages.find(p => p.pageNum === selectedPage) : null

  return (
    <div className="animate-fade-in">
      <div className="card" style={{ marginBottom: '24px', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={20} /> Extraction Results
          </h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={onExport}><Download size={16} /> Export JSON</button>
            <button className="btn btn-danger" onClick={onClear}><Trash2 size={16} /> Clear All</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div style={{ background: 'var(--gray-50)', padding: '16px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--primary)' }}>{results.length}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>Total Items</div>
          </div>
          <div style={{ background: 'var(--gray-50)', padding: '16px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--success)' }}>{new Set(results.map(r => r.type)).size}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>Data Types</div>
          </div>
          <div style={{ background: 'var(--gray-50)', padding: '16px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: 'var(--warning)' }}>{new Set(results.map(r => r.pageNum)).size}</div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>Pages Scanned</div>
          </div>
          <div style={{ background: 'var(--gray-50)', padding: '16px', borderRadius: 'var(--radius)', textAlign: 'center' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>
              {Math.round(results.reduce((acc, r) => acc + (r.confidence || 0), 0) / results.length)}%
            </div>
            <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '4px' }}>Avg Confidence</div>
          </div>
        </div>

        {pages.length > 0 && (
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--gray-600)', marginBottom: '12px' }}>
              <Image size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
              Page Thumbnails
            </h4>
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {pages.map(page => (
                <PageThumbnail key={page.pageNum} pageData={page} 
                  isSelected={selectedPage === page.pageNum}
                  onClick={() => setSelectedPage(selectedPage === page.pageNum ? null : page.pageNum)} />
              ))}
            </div>
          </div>
        )}

        {selectedPageData && (
          <div className="animate-fade-in" style={{ marginTop: '16px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--gray-600)', marginBottom: '8px' }}>
              Full Page {selectedPageData.pageNum} View
            </h4>
            <div className="image-preview" style={{ maxHeight: '600px', overflow: 'auto' }}>
              <img src={selectedPageData.imageUrl} alt={`Full page ${selectedPageData.pageNum}`} style={{ width: '100%', display: 'block' }} />
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--gray-200)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>
              Extracted Data Items ({filtered.length} of {results.length})
            </h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <input type="text" placeholder="Search data..." value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)',
                  fontSize: '14px', outline: 'none', minWidth: '180px'
                }} />
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
                style={{
                  padding: '8px 14px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)',
                  fontSize: '14px', outline: 'none', background: 'white', cursor: 'pointer'
                }}>
                {allTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Data</th>
                <th>Source</th>
                <th>Confidence</th>
                <th>Visual Proof</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <DataItemCard key={item.id} item={item} 
                  pageImage={pages.find(p => p.pageNum === item.pageNum)?.imageUrl} />
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--gray-400)' }}>
            <AlertCircle size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
            <p>No items match your filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════════ */
export default function App() {
  const [focusNotes, setFocusNotes] = useState([
    { id: 1, text: 'Zero API keys - keep everything client-side', created: 'Auto', pinned: true },
    { id: 2, text: 'No deduplication - every item must be independent', created: 'Auto', pinned: true },
    { id: 3, text: 'Visual proof required for all extractions', created: 'Auto', pinned: true }
  ])
  const [focusColor, setFocusColor] = useState('blue')

  const [files, setFiles] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState({})
  const [results, setResults] = useState([])
  const [pages, setPages] = useState([])
  const [error, setError] = useState(null)
  const [logs, setLogs] = useState([])

  const addLog = useCallback((message) => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), message }])
  }, [])

  const handleFilesDrop = useCallback((newFiles) => {
    const validFiles = newFiles.filter(f => {
      const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/bmp', 'image/tiff']
      const validExts = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tiff']
      const ext = f.name.toLowerCase().substring(f.name.lastIndexOf('.'))
      return validTypes.includes(f.type) || validExts.includes(ext)
    })

    if (validFiles.length === 0) {
      setError('Please upload valid PDF or image files.')
      return
    }

    setFiles(prev => [...prev, ...validFiles])
    setError(null)
    addLog(`Added ${validFiles.length} file(s) to queue`)
  }, [addLog])

  const removeFile = useCallback((index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const processFiles = useCallback(async () => {
    if (files.length === 0) return

    setIsProcessing(true)
    setError(null)
    setResults([])
    setPages([])
    addLog('Starting document processing...')

    const allResults = []
    const allPages = []

    try {
      for (let fileIndex = 0; fileIndex < files.length; fileIndex++) {
        const file = files[fileIndex]
        const fileKey = `file_${fileIndex}`

        setProgress(prev => ({
          ...prev,
          [fileKey]: { label: file.name, progress: 0, subLabel: 'Initializing...', stage: 'rendering' }
        }))

        addLog(`Processing: ${file.name}`)

        let filePages = []
        let fileResults = []

        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          const hasText = await hasEmbeddedText(file)
          addLog(`PDF has embedded text: ${hasText}`)

          if (hasText) {
            const textResults = await extractPdfText(file, (pageNum, totalPages) => {
              setProgress(prev => ({
                ...prev,
                [fileKey]: { label: file.name, progress: (pageNum / totalPages) * 100, subLabel: `Extracting text from page ${pageNum} of ${totalPages}...`, stage: 'parsing' }
              }))
            })
            fileResults = textResults.map((res, idx) => ({ ...res, id: `${fileKey}_text_${idx}` }))
            addLog(`Extracted ${textResults.length} items using PDF.js text layer`)
          } else {
            const renderResults = await extractPdfPages(file, (pageNum, totalPages) => {
              setProgress(prev => ({
                ...prev,
                [fileKey]: { label: file.name, progress: (pageNum / totalPages) * 100, subLabel: `Rendering page ${pageNum} of ${totalPages}...`, stage: 'rendering' }
              }))
            })

            filePages = renderResults.pages || renderResults || []
            fileResults = renderResults.results || []
            addLog(`Rendered ${filePages.length} pages from PDF`)
          }

          allPages.push(...filePages.map(p => ({ ...p, sourceFile: file.name })))
          allResults.push(...fileResults.map(r => ({ ...r, id: r.id || `${fileKey}_${Math.random().toString(36).slice(2,9)}`, sourceFile: file.name })))
        }
      }
    } catch (err) {
      console.error(err)
      setError(err?.message || 'Processing failed')
      addLog(`Error: ${err?.message || String(err)}`)
    } finally {
      setResults(prev => ensureUniqueItems(prev.concat(allResults)))
      setPages(prev => prev.concat(allPages))
      setIsProcessing(false)
      addLog('Processing complete')
    }
  }, [files, addLog])

  return (
    <div style={{ padding: '24px' }}>
      <Header />
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', marginTop: '24px' }}>
        <div>
          <FocusBox focusNotes={focusNotes} setFocusNotes={setFocusNotes} focusColor={focusColor} setFocusColor={setFocusColor} />
          <DropZone onFilesDrop={handleFilesDrop} disabled={isProcessing} />
          <FileList files={files} onRemove={removeFile} processingFile={isProcessing ? files[0]?.name : null} />
        </div>

        <div>
          <div style={{ marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={processFiles} disabled={isProcessing || files.length === 0}>
              {isProcessing ? 'Processing...' : 'Start Processing'}
            </button>
          </div>
          <ResultsPanel results={results} pages={pages} onExport={() => {}} onClear={() => { setResults([]); setPages([]) }} />
        </div>
      </div>
    </div>
  )
}