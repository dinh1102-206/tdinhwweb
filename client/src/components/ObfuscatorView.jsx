import React, { useState } from 'react';
import { 
  Shield, 
  Code2, 
  UploadCloud, 
  Download, 
  Copy, 
  Check, 
  Zap, 
  FileCode, 
  Cpu, 
  AlertTriangle,
  RefreshCw,
  Terminal
} from 'lucide-react';

export default function ObfuscatorView() {
  const [inputCode, setInputCode] = useState(`def secret_task():
    key = "winter-voice-token-key"
    print(f"Executing stealth payload with {key}")
    return 1337

if __name__ == '__main__':
    secret_task()`);
  
  const [fileName, setFileName] = useState('payload.py');
  const [moreObf, setMoreObf] = useState(true);
  const [antiDebug, setAntiDebug] = useState(false);
  const [antiRequests, setAntiRequests] = useState(false);
  
  const [outputCode, setOutputCode] = useState('');
  const [outputFileName, setOutputFileName] = useState('');
  const [stats, setStats] = useState(null);
  const [toolMode, setToolMode] = useState('obf'); // 'obf' | 'beautify'
  
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setInputCode(event.target?.result || '');
      setErrorMsg('');
    };
    reader.readAsText(file);
  };

  const handleBeautify = async () => {
    if (!inputCode.trim()) {
      setErrorMsg('Vui lòng nhập code Python cần làm đẹp/định dạng');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setOutputCode('');
    setStats(null);

    try {
      const res = await fetch('/api/obfuscate/beautify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inputCode })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Làm đẹp code thất bại');
      }

      setOutputCode(data.result);
      setOutputFileName('beautified-' + fileName);
      setStats({
        before: inputCode.length,
        after: data.result.length
      });
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi làm đẹp code');
    } finally {
      setLoading(false);
    }
  };

  const handleObfuscate = async () => {
    if (!inputCode.trim()) {
      setErrorMsg('Vui lòng nhập hoặc tải file Python cần Obfuscate');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setOutputCode('');
    setStats(null);

    try {
      const res = await fetch('/api/obfuscate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: inputCode,
          fileName,
          moreObf,
          antiDebug,
          antiRequests
        })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Obfuscation thất bại');
      }

      setOutputCode(data.result);
      setOutputFileName(data.fileName || ('obf-' + fileName));
      setStats({
        before: data.sizeBefore || inputCode.length,
        after: data.sizeAfter || data.result.length
      });
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi obfuscate code');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!outputCode) return;
    navigator.clipboard.writeText(outputCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!outputCode) return;
    const blob = new Blob([outputCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = outputFileName || 'obf-script.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div className="pill-badge active" style={{ marginBottom: '8px' }}>
          <Shield size={12} color="#00f2fe" /> PYTHON TSUNAMI / PYMEOMEO OBFUSCATOR
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#f5f7fc', letterSpacing: '-0.02em', marginBottom: '4px' }}>
          {toolMode === 'obf' ? 'Công Cụ Mã Hóa Python (Python File Obfuscator)' : 'Công Cụ Làm Đẹp & Định Dạng Python (De-obf / Beautifier)'}
        </h2>
        <p style={{ fontSize: '13px', color: '#848e9f', marginBottom: '14px' }}>
          {toolMode === 'obf'
            ? 'Bảo vệ mã nguồn Python tối đa chống decompiler, pycdc, uncompyle6 với nhiều tầng AST Confusion, Anti-Debug và Marshal Bytecode.'
            : 'Chuẩn hóa định dạng AST, làm sạch thụt lề, giải mã các chuỗi ký tự cơ bản giúp code Python trở nên sạch sẽ, dễ đọc và tối ưu.'}
        </p>

        {/* Mode Selector Tabs */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setToolMode('obf')}
            className={`btn-neya ${toolMode === 'obf' ? 'btn-neya-primary' : 'btn-neya-ghost'}`}
            style={{ padding: '6px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Shield size={13} /> Mã Hóa AST (Obfuscator)
          </button>
          <button
            type="button"
            onClick={() => setToolMode('beautify')}
            className={`btn-neya ${toolMode === 'beautify' ? 'btn-neya-primary' : 'btn-neya-ghost'}`}
            style={{ padding: '6px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Code2 size={13} /> Làm Đẹp & Định Dạng (De-obf)
          </button>
        </div>
      </div>

      {errorMsg && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(255, 75, 75, 0.12)',
          border: '1px solid rgba(255, 75, 75, 0.35)',
          color: '#ff4b4b',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '18px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertTriangle size={16} /> {errorMsg}
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1fr)', gap: '20px' }}>
        {/* Left Column: Input Source Code */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileCode size={15} color="#00f2fe" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#f5f7fc' }}>
                Mã Nguồn Đầu Vào ({fileName})
              </span>
            </div>

            {/* Upload File Input */}
            <label className="btn-neya btn-neya-ghost" style={{ padding: '5px 10px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <UploadCloud size={13} color="#00f2fe" /> Tải file .py
              <input 
                type="file" 
                accept=".py,.txt" 
                onChange={handleFileUpload} 
                style={{ display: 'none' }} 
              />
            </label>
          </div>

          <textarea
            className="neya-textarea mono"
            style={{ 
              flex: 1, 
              minHeight: '280px', 
              fontSize: '12px', 
              lineHeight: 1.5,
              resize: 'vertical' 
            }}
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="# Dán code Python của bạn vào đây..."
            spellCheck={false}
          />

          {/* Options Switches */}
          {toolMode === 'obf' ? (
            <div style={{ 
              marginTop: '16px', 
              padding: '12px', 
              background: 'rgba(255, 255, 255, 0.02)', 
              border: '1px solid rgba(255, 255, 255, 0.06)', 
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#848e9f', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Cấu hình bảo vệ (Obfuscation Options)
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#dbdee1' }}>
                <input 
                  type="checkbox" 
                  checked={moreObf} 
                  onChange={(e) => setMoreObf(e.target.checked)} 
                  style={{ accentColor: '#00f2fe' }}
                />
                <span><strong>More OBF Layers</strong> — Phức tạp hóa AST cấu trúc lặp nâng cao (Khuyên dùng)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#dbdee1' }}>
                <input 
                  type="checkbox" 
                  checked={antiDebug} 
                  onChange={(e) => setAntiDebug(e.target.checked)} 
                  style={{ accentColor: '#00f2fe' }}
                />
                <span><strong>Anti Debug &amp; Tamper</strong> — Khóa traceback inspect &amp; chống sửa đổi file</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', color: '#dbdee1' }}>
                <input 
                  type="checkbox" 
                  checked={antiRequests} 
                  onChange={(e) => setAntiRequests(e.target.checked)} 
                  style={{ accentColor: '#00f2fe' }}
                />
                <span><strong>Anti Requests Sniffer</strong> — Chống bắt gói Wireshark/Fiddler/Burp</span>
              </label>
            </div>
          ) : (
            <div style={{
              marginTop: '16px',
              padding: '14px',
              background: 'rgba(0, 242, 254, 0.04)',
              border: '1px solid rgba(0, 242, 254, 0.15)',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#9ba4b5',
              lineHeight: 1.6
            }}>
              <strong style={{ color: '#00f2fe', display: 'block', marginBottom: '4px' }}>✨ Chế độ Làm Đẹp & Chuẩn Hóa Code:</strong>
              Hệ thống sẽ chạy phân tích trừu tượng AST (Abstract Syntax Tree), tự động căn chỉnh thụt dòng tiêu chuẩn PEP8, loại bỏ các ký tự rác và định dạng code Python sáng sủa nhất có thể.
            </div>
          )}

          <div style={{ marginTop: '16px' }}>
            <button
              type="button"
              onClick={toolMode === 'obf' ? handleObfuscate : handleBeautify}
              disabled={loading || !inputCode.trim()}
              className="btn-neya btn-neya-cyan glow-effect"
              style={{ width: '100%', padding: '11px', fontSize: '13px' }}
            >
              <Zap size={14} /> 
              {loading 
                ? (toolMode === 'obf' ? 'Đang mã hóa mã nguồn...' : 'Đang làm đẹp mã nguồn...') 
                : (toolMode === 'obf' ? 'Thực Hiện Obfuscate (Mã Hóa File)' : 'Thực Hiện Làm Đẹp / Định Dạng Code')}
            </button>
          </div>
        </div>

        {/* Right Column: Output Protected Code */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Terminal size={15} color="#38ef7d" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#f5f7fc' }}>
                Kết Quả Bảo Mật {outputFileName && `(${outputFileName})`}
              </span>
            </div>

            {outputCode && (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '5px 9px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  title="Sao chép toàn bộ code"
                >
                  {copied ? <Check size={12} color="#38ef7d" /> : <Copy size={12} />}
                  <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '5px 9px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', color: '#00f2fe' }}
                  title="Tải file Python về máy"
                >
                  <Download size={12} />
                  <span>Tải file</span>
                </button>
              </div>
            )}
          </div>

          {stats && (
            <div style={{
              display: 'flex',
              gap: '12px',
              padding: '8px 12px',
              background: 'rgba(56, 239, 125, 0.08)',
              border: '1px solid rgba(56, 239, 125, 0.25)',
              borderRadius: '6px',
              fontSize: '11px',
              color: '#38ef7d',
              fontWeight: 700,
              marginBottom: '10px'
            }}>
              <span>Kích thước gốc: {stats.before} bytes</span>
              <span>•</span>
              <span>Sau mã hóa: {stats.after.toLocaleString()} bytes</span>
              <span>•</span>
              <span>Độ bảo mật: 100% Armor</span>
            </div>
          )}

          <textarea
            className="neya-textarea mono"
            readOnly
            style={{ 
              flex: 1, 
              minHeight: '380px', 
              fontSize: '11px', 
              lineHeight: 1.4,
              resize: 'vertical',
              color: outputCode ? '#38ef7d' : '#616a7d'
            }}
            value={outputCode || (loading ? '>> Đang biên dịch mã nguồn và nén AST multi-layer...\n>> Vui lòng đợi trong giây lát...' : '# Kết quả sau khi Obfuscate sẽ hiển thị ở đây.\n# Nhấn nút "Thực Hiện Obfuscate" ở cột trái.')}
            spellCheck={false}
          />

          {outputCode && (
            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={handleDownload}
                className="btn-neya btn-neya-discord glow-effect"
                style={{ padding: '9px 18px', fontSize: '13px' }}
              >
                <Download size={14} /> Tải {outputFileName} về máy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
