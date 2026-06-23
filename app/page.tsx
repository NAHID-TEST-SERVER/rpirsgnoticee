'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Printer,
  Settings,
  ClipboardPaste,
  ChevronLeft,
  ChevronRight,
  Upload,
} from 'lucide-react';

interface RowData {
  id: string;
  serial: string;
  name: string;
  subgroup: string;
  mobile: string;
  signature: string;
}

const toBengali = (num: string | number) => {
  const mapping: { [key: string]: string } = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
  };
  return num.toString().split('').map(d => mapping[d] || d).join('');
};

export default function RoverScoutListManagement() {
  const [data, setData] = useState<RowData[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [pasteData, setPasteData] = useState('');
  const [logoLeft, setLogoLeft] = useState<string | null>(null);
  const [logoRight, setLogoRight] = useState<string | null>(null);
  const [logoMiddle, setLogoMiddle] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [headers, setHeaders] = useState([
    { id: 'serial', label: 'ক্রমিক', width: 'w-12' },
    { id: 'name', label: 'নাম', width: 'w-auto' },
    { id: 'subgroup', label: 'উপদল', width: 'w-24' },
    { id: 'mobile', label: 'মোবাইল', width: 'w-32' },
    { id: 'signature', label: 'স্বাক্ষর', width: 'w-32' },
  ]);
  const rowsPerPage = 20;

  useEffect(() => {
    const saved = localStorage.getItem('rover_list_data');
    if (saved) setData(JSON.parse(saved));
    else setData(Array.from({ length: 40 }).map((_, i) => ({ id: `${i}`, serial: `${i + 1}`, name: '', subgroup: '', mobile: '', signature: '' })));
  }, []);

  useEffect(() => {
    localStorage.setItem('rover_list_data', JSON.stringify(data));
  }, [data]);

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const currentData = data.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const moveRow = (index: number, direction: 'up' | 'down') => {
    const newData = [...data];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newData.length) {
      [newData[index], newData[targetIndex]] = [newData[targetIndex], newData[index]];
      setData(newData.map((r, i) => ({ ...r, serial: (i + 1).toString() })));
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('type', 'row');
    e.dataTransfer.setData('index', index.toString());
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    if (e.dataTransfer.getData('type') === 'row') {
      const sourceIndex = parseInt(e.dataTransfer.getData('index'));
      if (sourceIndex === targetIndex) return;
      
      const newData = [...data];
      const [movedRow] = newData.splice(sourceIndex, 1);
      newData.splice(targetIndex, 0, movedRow);
      setData(newData.map((r, i) => ({ ...r, serial: (i + 1).toString() })));
    }
  };

  const handleHeaderDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('type', 'header');
    e.dataTransfer.setData('index', index.toString());
  };

  const handleHeaderDrop = (e: React.DragEvent, targetIndex: number) => {
    if (e.dataTransfer.getData('type') === 'header') {
      const sourceIndex = parseInt(e.dataTransfer.getData('index'));
      if (sourceIndex === targetIndex) return;

      const newHeaders = [...headers];
      const [movedHeader] = newHeaders.splice(sourceIndex, 1);
      newHeaders.splice(targetIndex, 0, movedHeader);
      setHeaders(newHeaders);
    }
  };

  const updateHeader = (index: number, value: string) => {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], label: value };
    setHeaders(newHeaders);
  };

  const handleBulkImport = () => {
    const rows = pasteData.trim().split('\n');
    const newRows: RowData[] = rows.map((row, index) => {
      const cols = row.split('\t');
      return {
        id: Math.random().toString(36).substr(2, 9),
        serial: (data.length + index + 1).toString(),
        name: cols[0] || '',
        subgroup: cols[1] || '',
        mobile: cols[2] || '',
        signature: cols[3] || '',
      };
    });
    setData([...data, ...newRows]);
    setPasteData('');
    setShowBulkImport(false);
  };

  const clearData = () => {
    if (confirm('Are you sure you want to clear all data?')) {
        setData([]);
        localStorage.removeItem('rover_list_data');
    }
  };

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      headers.map(h => h.label).join(",") + "\n" +
      data.map(row => headers.map(h => row[h.id as keyof RowData]).join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "rover_scout_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-100 font-sans text-slate-900 overflow-hidden">
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
        <h1 className="font-bold text-lg text-slate-800">রোভার স্কাউট ম্যানেজমেন্ট</h1>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 hover:bg-slate-100 rounded-lg"><Settings size={18} /></button>
          <button onClick={() => window.print()} className="bg-[#006a4e] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2">
            <Printer size={16} /> প্রিন্ট
          </button>
          <button onClick={exportData} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
            Export CSV
          </button>
        </div>
      </header>
      <main className="flex-1 p-8 flex justify-center items-start overflow-y-auto">
        <div className="w-[210mm] bg-white shadow-2xl p-[15mm] border border-slate-300 relative min-h-[297mm]">
          {logoMiddle && <div className="absolute inset-0 flex items-center justify-center opacity-[0.1] pointer-events-none"><img src={logoMiddle} className="w-64 h-64 object-contain" /></div>}
          <div className="relative z-10">
            {currentPage === 1 && (
              <div className="flex items-center justify-between mb-10">
                {logoLeft && <img src={logoLeft} alt="Logo Left" className="w-24 h-24 object-contain" />}
                <div className="text-center flex-1">
                  <h1 className="text-2xl font-bold text-[#006a4e]">রাজশাহী পলিটেকনিক ইনস্টিটিউট</h1>
                  <h2 className="text-xl font-bold">রোভার স্কাউট গ্রুপ</h2>
                  <h3 className="text-lg font-bold">দীক্ষা তালিকা - ২০২৬</h3>
                </div>
                {logoRight && <img src={logoRight} alt="Logo Right" className="w-24 h-24 object-contain" />}
              </div>
            )}
            <table className="w-full text-left border-collapse mb-10">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {headers.map((h, i) => (
                    <th 
                        key={h.id} 
                        draggable
                        onDragStart={(e) => handleHeaderDragStart(e, i)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleHeaderDrop(e, i)}
                        className={`p-2 border border-slate-300 text-sm font-bold text-center cursor-move ${h.width}`}
                      >
                        <input className="w-full bg-transparent text-center" value={h.label} onChange={(e) => updateHeader(i, e.target.value)} />
                      </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentData.map((row, index) => (
                    <tr 
                      key={row.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, index)}
                      className="cursor-move hover:bg-slate-50"
                    >
                      {headers.map(h => (
                        <td key={h.id} className="p-2 border border-slate-300">
                          <input 
                            className="w-full bg-white break-words" 
                            value={h.id === 'serial' ? toBengali(row[h.id as keyof RowData]) : row[h.id as keyof RowData]} 
                            onChange={(e) => setData(data.map(r => r.id === row.id ? {...r, [h.id]: e.target.value} : r))} 
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <footer className="absolute bottom-[5mm] left-[15mm] right-[15mm] text-center text-sm font-bold text-slate-500 tracking-[0.2em]">
            RAJSHAHI POLYTECHNIC INSTITUTE ROVER SCOUT GROUP
          </footer>
        </div>
      </main>
      <div className="fixed bottom-4 right-4 flex gap-2">
        <button disabled={currentPage === 1} onClick={() => setCurrentPage(c => c - 1)} className="p-2 bg-white rounded-lg shadow"><ChevronLeft /></button>
        <span className="p-2 bg-white rounded-lg shadow">{toBengali(currentPage)} / {toBengali(totalPages)}</span>
        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(c => c + 1)} className="p-2 bg-white rounded-lg shadow"><ChevronRight /></button>
      </div>
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 space-y-4">
            <h2 className="text-lg font-bold">Settings</h2>
            <div className="flex gap-4">
              <label className="flex-1 p-4 border rounded-lg cursor-pointer hover:bg-slate-50 text-center">
                <Upload className="mx-auto mb-2" /> Left Logo
                <input type="file" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setLogoLeft(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }} className="hidden" />
              </label>
              <label className="flex-1 p-4 border rounded-lg cursor-pointer hover:bg-slate-50 text-center">
                <Upload className="mx-auto mb-2" /> Right Logo
                <input type="file" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setLogoRight(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }} className="hidden" />
              </label>
              <label className="flex-1 p-4 border rounded-lg cursor-pointer hover:bg-slate-50 text-center">
                <Upload className="mx-auto mb-2" /> Middle Logo
                <input type="file" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setLogoMiddle(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }} className="hidden" />
              </label>
            </div>
            <button onClick={() => setShowBulkImport(true)} className="w-full p-2 bg-blue-100 rounded-lg flex items-center justify-center gap-2">
              <ClipboardPaste size={16} /> Bulk Import
            </button>
            <button onClick={clearData} className="w-full p-2 bg-red-100 text-red-700 rounded-lg">Clear All Data</button>
            <button onClick={() => setShowSettings(false)} className="w-full p-2 bg-gray-200 rounded-lg">Close</button>
          </div>
        </div>
      )}
      {showBulkImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[500px]">
            <h2 className="text-lg font-bold mb-4">Paste from Excel/Sheets</h2>
            <textarea 
              className="w-full h-40 p-2 border rounded-lg mb-4"
              value={pasteData}
              onChange={(e) => setPasteData(e.target.value)}
              placeholder="Paste rows here (Tab separated)..."
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowBulkImport(false)} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
              <button onClick={handleBulkImport} className="px-4 py-2 bg-[#006a4e] text-white rounded-lg text-sm">Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}