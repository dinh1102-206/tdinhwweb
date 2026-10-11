import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Code2, 
  Crosshair, 
  Music, 
  Radio, 
  MessageSquare, 
  Image, 
  Zap, 
  CheckCircle2,
  Clock,
  ExternalLink,
  Users,
  Tv,
  Gamepad2,
  ShieldCheck,
  Monitor,
  AlertCircle,
  RefreshCw,
  Trash2,
  Play,
  Square,
  RotateCcw,
  Check,
  Eye,
  Smartphone,
  Bot,
  Key,
  UploadCloud,
  Download,
  Plus,
  FolderPlus,
  Layers,
  FileJson,
  X
} from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { resolveBackendUrl } from '../utils/backendConfig';

// Huy hiệu kính VR màu xanh chuẩn Discord Gateway Identify
function VrHeadsetBadge({ size = 18 }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      width={size} 
      height={size} 
      fill="none" 
      style={{ display: 'block' }}
    >
      <path 
        d="M4 8.5C4 6.567 5.567 5 7.5 5H16.5C18.433 5 20 6.567 20 8.5V13.5C20 15.433 18.433 17 16.5 17H14.5C14 17 13.5 16 12 16C10.5 16 10 17 9.5 17H7.5C5.567 17 4 15.433 4 13.5V8.5Z" 
        fill="#23a55a" 
        stroke="#0b0e14" 
        strokeWidth="1.6" 
      />
      <circle cx="8.5" cy="11" r="2.2" fill="#0b0e14" />
      <circle cx="15.5" cy="11" r="2.2" fill="#0b0e14" />
      <rect x="2" y="9.5" width="2" height="3" rx="0.5" fill="#23a55a" />
      <rect x="20" y="9.5" width="2" height="3" rx="0.5" fill="#23a55a" />
    </svg>
  );
}

// Indicator trạng thái trên Avatar (Hỗ trợ VR Goggles & các status chuẩn)
function AvatarStatusBadge({ status, size = 18 }) {
  if (status === 'vr') {
    return (
      <div 
        style={{
          position: 'absolute',
          bottom: '-3px',
          right: '-3px',
          width: `${size + 4}px`,
          height: `${size + 4}px`,
          background: '#0b0e14',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 10px rgba(35, 165, 90, 0.45)',
          border: '2px solid #0b0e14'
        }}
        title="Meta Quest / Discord VR Status (Kính VR Xanh)"
      >
        <VrHeadsetBadge size={size} />
      </div>
    );
  }

  const badgeMap = {
    online: { bg: '#23a55a', shape: 'circle' },
    idle: { bg: '#f0b232', shape: 'moon' },
    dnd: { bg: '#f23f43', shape: 'minus' },
    invisible: { bg: '#80848e', shape: 'ring' },
  };

  const curr = badgeMap[status] || badgeMap.online;

  return (
    <div 
      style={{
        position: 'absolute',
        bottom: '-2px',
        right: '-2px',
        width: `${size + 2}px`,
        height: `${size + 2}px`,
        borderRadius: '50%',
        background: '#0b0e14',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid #0b0e14'
      }}
    >
      {curr.shape === 'circle' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg }} />
      )}
      {curr.shape === 'minus' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: `${size - 8}px`, height: '2px', background: '#0b0e14', borderRadius: '1px' }} />
        </div>
      )}
      {curr.shape === 'moon' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-1px', left: '-1px', width: `${size - 6}px`, height: `${size - 6}px`, borderRadius: '50%', background: '#0b0e14' }} />
        </div>
      )}
      {curr.shape === 'ring' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', border: `2.5px solid ${curr.bg}` }} />
      )}
    </div>
  );
}

// Thư viện hình ảnh preview chuẩn cho các Asset Keys của VS Code Discord RPC
export const VSCODE_ASSET_ICONS = {
  vscode: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/vscode.svg',
  vscode_insiders: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/vscode.svg',
  js: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_js.svg',
  javascript: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_js.svg',
  python: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_python.svg',
  ts: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_typescript.svg',
  typescript: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_typescript.svg',
  react: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_reactjs.svg',
  html: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_html.svg',
  css: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_css.svg',
  cpp: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_cpp.svg',
  csharp: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_csharp.svg',
  c: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_c.svg',
  rust: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_rust.svg',
  go: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_go.svg',
  golang: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_go.svg',
  java: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_java.svg',
  docker: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_docker.svg',
  git: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_git.svg',
  github: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_git.svg',
  json: 'https://raw.githubusercontent.com/vscode-icons/vscode-icons/master/icons/file_type_json.svg'
};

export function resolvePreviewImage(src) {
  if (!src) return '';
  const s = String(src).trim();
  if (s.startsWith('http://') || s.startsWith('https://') || s.startsWith('data:')) {
    return s;
  }
  const low = s.toLowerCase();
  if (VSCODE_ASSET_ICONS[low]) {
    return VSCODE_ASSET_ICONS[low];
  }
  return s;
}

export default function StatusRpcView({ sessions, onRefresh }) {
  const { confirm, toast } = useModal();
  // Tab chính: Cấu hình Rich Presence (User Token) HOẶC Bot VR Riêng Biệt (Không lưu vào manager)
  const [activeSubTab, setActiveSubTab] = useState('userRpc'); // 'userRpc' | 'botVr'

  const [formData, setFormData] = useState({
    device: 'vr',
    status: 'vr', // 'vr' | 'online' | 'idle' | 'dnd' | 'invisible'
    customStatus: 'chill with tdintasked',
    rpcName: 'Claude Fable 5',
    rpcType: 0,
    rpcDetails: 'Generating Artifacts & Neural Code',
    rpcState: 'Prompt: Claude 3.5 Sonnet / Fable 5',
    rpcAppId: '1196417382218084422',
    rpcLargeImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop',
    rpcLargeText: 'Claude Fable 5 (Anthropic)',
    rpcSmallImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200&auto=format&fit=crop',
    rpcSmallText: 'Anthropic AI Model',
    rpcTimeMode: 'live', // 'none' | 'live' | 'custom_hours' | 'elapsed_custom' | 'countdown'
    rpcCustomHours: '12938194812',
    rpcHours: '0',
    rpcMinutes: '0',
    rpcSeconds: '0',
    rpcStreamUrl: 'https://twitch.tv/discord',
    rpcPartyCurrent: null,
    rpcPartyMax: null,
    rpcButton1Label: 'Trò Chuyện Claude',
    rpcButton1Url: 'https://claude.ai',
    rpcButton2Label: 'Anthropic Research',
    rpcButton2Url: 'https://anthropic.com',
    rpcRotateImages: false,
    rpcImageInterval: 5,
    rpcImageList: ''
  });

  const [clearFirst, setClearFirst] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // States tải ảnh lên & Quản lý Kho Mẫu (Templates)
  const [uploadingLarge, setUploadingLarge] = useState(false);
  const [uploadingSmall, setUploadingSmall] = useState(false);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [activeTemplateTab, setActiveTemplateTab] = useState('builtIn'); // 'builtIn' | 'custom'
  const [newTemplateName, setNewTemplateName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // States riêng biệt cho BOT TOKEN VR (Độc lập, không lưu vào sessions.json)
  const [botTokenInput, setBotTokenInput] = useState('');
  const [botStatusInput, setBotStatusInput] = useState('online');
  const [botTextInput, setBotTextInput] = useState('Discord VR Bot');
  const [botVrStatus, setBotVrStatus] = useState({
    state: 'idle',
    status: 'online',
    customText: 'Discord VR Bot',
    botInfo: null,
    lastError: '',
    hasToken: false,
    tokenPreview: ''
  });
  const [loadingBot, setLoadingBot] = useState(false);
  const [botFeedback, setBotFeedback] = useState('');

  // Lấy danh sách mẫu người dùng từ server hoặc localStorage
  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/rpc-templates');
      if (res.ok) {
        const d = await res.json();
        if (d.ok && Array.isArray(d.templates)) {
          setCustomTemplates(d.templates);
          return;
        }
      }
    } catch (_) {}
    try {
      const local = localStorage.getItem('neya_rpc_templates');
      if (local) setCustomTemplates(JSON.parse(local));
    } catch (_) {}
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Live cycle image khi bật xoay ảnh 5s
  useEffect(() => {
    if (!formData.rpcRotateImages) return;
    const list = String(formData.rpcImageList || '')
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);
    if (list.length <= 1) return;

    const intervalTime = Math.max(3, Number(formData.rpcImageInterval) || 5) * 1000;
    const timer = setInterval(() => {
      setCurrentSlideIndex(prev => (prev + 1) % list.length);
    }, intervalTime);
    return () => clearInterval(timer);
  }, [formData.rpcRotateImages, formData.rpcImageList, formData.rpcImageInterval]);

  // Ảnh hiển thị thực tế (nếu bật xoay ảnh thì hiển thị ảnh theo slide hiện tại)
  const displayLargeImage = (() => {
    if (formData.rpcRotateImages) {
      const list = String(formData.rpcImageList || '')
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
      if (list.length > 0) {
        return list[currentSlideIndex % list.length];
      }
    }
    return formData.rpcLargeImage;
  })();

  // Lấy trạng thái Bot VR Runner độc lập
  const fetchBotVr = async () => {
    try {
      const res = await fetch('/api/bot-vr');
      if (res.ok) {
        const d = await res.json();
        if (d.ok && d.data) {
          setBotVrStatus(d.data);
          if (d.data.status) setBotStatusInput(d.data.status);
          if (d.data.customText) setBotTextInput(d.data.customText);
        }
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchBotVr();
    const interval = setInterval(fetchBotVr, 4000);
    return () => clearInterval(interval);
  }, []);

  // Tự động nạp cấu hình đã lưu
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          const c = data.config;
          setFormData(prev => ({
            ...prev,
            device: c.device || prev.device,
            status: c.status || prev.status,
            customStatus: c.customStatus !== undefined ? c.customStatus : prev.customStatus,
            rpcName: c.rpcName || prev.rpcName,
            rpcType: c.rpcType !== undefined ? c.rpcType : prev.rpcType,
            rpcDetails: c.rpcDetails !== undefined ? c.rpcDetails : prev.rpcDetails,
            rpcState: c.rpcState !== undefined ? c.rpcState : prev.rpcState,
            rpcAppId: c.rpcAppId !== undefined ? c.rpcAppId : prev.rpcAppId,
            rpcLargeImage: c.rpcLargeImage || prev.rpcLargeImage,
            rpcLargeText: c.rpcLargeText || prev.rpcLargeText,
            rpcSmallImage: c.rpcSmallImage || prev.rpcSmallImage,
            rpcSmallText: c.rpcSmallText || prev.rpcSmallText,
            rpcTimeMode: c.rpcTimeMode || prev.rpcTimeMode,
            rpcCustomHours: c.rpcCustomHours != null ? String(c.rpcCustomHours) : prev.rpcCustomHours,
            rpcStreamUrl: c.rpcStreamUrl || prev.rpcStreamUrl,
            rpcPartyCurrent: c.rpcPartyCurrent != null ? c.rpcPartyCurrent : prev.rpcPartyCurrent,
            rpcPartyMax: c.rpcPartyMax != null ? c.rpcPartyMax : prev.rpcPartyMax,
            rpcButton1Label: c.rpcButton1Label || prev.rpcButton1Label,
            rpcButton1Url: c.rpcButton1Url || prev.rpcButton1Url,
            rpcButton2Label: c.rpcButton2Label || prev.rpcButton2Label,
            rpcButton2Url: c.rpcButton2Url || prev.rpcButton2Url,
            rpcRotateImages: Boolean(c.rpcRotateImages),
            rpcImageInterval: c.rpcImageInterval != null ? Number(c.rpcImageInterval) : prev.rpcImageInterval,
            rpcImageList: Array.isArray(c.rpcImageList) ? c.rpcImageList.join('\n') : (c.rpcImageList || prev.rpcImageList)
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSelectStatus = (st) => {
    if (st === 'vr') {
      setFormData(prev => ({ ...prev, status: 'vr', device: 'vr' }));
    } else {
      setFormData(prev => ({ ...prev, status: st }));
    }
  };

  // Upload hình ảnh lên máy chủ trực tiếp
  const handleImageUpload = async (e, targetField) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Vui lòng chọn file hình ảnh (PNG, JPG, GIF, WebP)!', 'error');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast('Dung lượng ảnh tối đa 15MB!', 'error');
      return;
    }

    if (targetField === 'rpcLargeImage') setUploadingLarge(true);
    else setUploadingSmall(true);
    toast(`Đang tải ảnh "${file.name}" lên CDN...`, 'info');

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64Data = event.target.result;
        const uploadUrl = resolveBackendUrl('/api/upload-image');
        const res = await fetch(uploadUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            image: base64Data,
            filename: file.name
          })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Tải ảnh lên thất bại');
        
        handleChange(targetField, data.url);
        toast(`✅ Đã tải ảnh lên CDN thành công!`, 'success');
      } catch (err) {
        toast('Lỗi tải ảnh: ' + err.message, 'error');
      } finally {
        if (targetField === 'rpcLargeImage') setUploadingLarge(false);
        else setUploadingSmall(false);
      }
    };
    reader.onerror = () => {
      toast('Không thể đọc file ảnh từ máy tính.', 'error');
      if (targetField === 'rpcLargeImage') setUploadingLarge(false);
      else setUploadingSmall(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Áp dụng mẫu cấu hình (Preset hoặc Mẫu cá nhân)
  const applyPreset = (preset) => {
    const listRaw = preset.rpcImageList;
    const listStr = Array.isArray(listRaw) ? listRaw.join('\n') : (typeof listRaw === 'string' ? listRaw : '');

    setFormData(prev => ({
      ...prev,
      status: preset.status || prev.status,
      device: preset.device || prev.device,
      rpcName: preset.rpcName || '',
      rpcType: preset.rpcType ?? 0,
      rpcDetails: preset.rpcDetails || '',
      rpcState: preset.rpcState || '',
      rpcAppId: preset.rpcAppId || '',
      rpcLargeImage: preset.rpcLargeImage || '',
      rpcLargeText: preset.rpcLargeText || '',
      rpcSmallImage: preset.rpcSmallImage || '',
      rpcSmallText: preset.rpcSmallText || '',
      rpcTimeMode: preset.rpcTimeMode || prev.rpcTimeMode,
      rpcCustomHours: preset.rpcCustomHours || prev.rpcCustomHours,
      rpcButton1Label: preset.rpcButton1Label || '',
      rpcButton1Url: preset.rpcButton1Url || '',
      rpcButton2Label: preset.rpcButton2Label || '',
      rpcButton2Url: preset.rpcButton2Url || '',
      rpcRotateImages: Boolean(preset.rpcRotateImages),
      rpcImageInterval: Number(preset.rpcImageInterval) || 5,
      rpcImageList: listStr
    }));
    setStatusMsg(`✨ Đã nạp mẫu: "${preset.label || preset.name}"! Nhấn "Lưu & Áp Dụng" để kích hoạt.`);
    setTimeout(() => setStatusMsg(''), 4500);
  };

  // Lưu cấu hình hiện tại thành mẫu tùy chỉnh
  const handleSaveCurrentAsTemplate = async () => {
    const name = newTemplateName.trim();
    if (!name) {
      toast('Vui lòng nhập tên cho mẫu của bạn!', 'warning');
      return;
    }

    const templateData = {
      name,
      config: { ...formData }
    };

    try {
      const res = await fetch('/api/rpc-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData)
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.templates)) {
        setCustomTemplates(data.templates);
      } else {
        const updated = [{ id: 'tpl_' + Date.now(), name, config: { ...formData } }, ...customTemplates];
        setCustomTemplates(updated);
        localStorage.setItem('neya_rpc_templates', JSON.stringify(updated));
      }
      setNewTemplateName('');
      setShowSaveModal(false);
      setActiveTemplateTab('custom');
      const msg = `🎉 Đã lưu thành công mẫu "${name}" vào Kho Mẫu Của Bạn!`;
      setStatusMsg(msg);
      toast(msg, 'success');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      toast('Lỗi lưu mẫu: ' + err.message, 'error');
    }
  };

  // Xóa mẫu cá nhân
  const handleDeleteTemplate = async (templateId, templateName) => {
    const ok = await confirm({
      title: 'Xóa Mẫu RPC',
      message: `Bạn có chắc muốn xóa mẫu "${templateName}" khỏi danh sách?`,
      confirmText: 'Xóa Mẫu',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    try {
      await fetch(`/api/rpc-templates/${templateId}`, { method: 'DELETE' });
      const updated = customTemplates.filter(t => t.id !== templateId);
      setCustomTemplates(updated);
      localStorage.setItem('neya_rpc_templates', JSON.stringify(updated));
      toast(`Đã xóa mẫu "${templateName}" thành công`, 'success');
    } catch (err) {
      toast('Lỗi xóa mẫu: ' + err.message, 'error');
    }
  };

  // Xuất file mẫu JSON về máy tính
  const handleExportTemplateFile = () => {
    const exportData = {
      app: 'tdintasked-web',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      template: {
        name: formData.rpcName || 'Custom Rich Presence',
        config: { ...formData }
      }
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rpc-template-${(formData.rpcName || 'neya').toLowerCase().replace(/[^a-z0-9]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('📥 Đã tải file mẫu .json về máy tính!');
    setTimeout(() => setStatusMsg(''), 3000);
  };

  // Xuất file cấu hình rpc_config.json tương thích 100% với tool Python GUI
  const handleExportRpcConfig = () => {
    const activityTypeNames = {
      0: 'Playing',
      1: 'Streaming',
      2: 'Listening',
      3: 'Watching',
      5: 'Competing'
    };

    let timerModeName = 'Bắt đầu từ bây giờ';
    if (formData.rpcTimeMode === 'none') timerModeName = 'Không hiển thị';
    else if (formData.rpcTimeMode === 'elapsed_custom') timerModeName = 'Tùy chỉnh thời gian đã chơi';
    else if (formData.rpcTimeMode === 'countdown') timerModeName = 'Đếm ngược (thời gian còn lại)';

    const rpcConfig = {
      client_id: String(formData.rpcAppId || '1196417382218084422').trim(),
      type: activityTypeNames[formData.rpcType] || 'Playing',
      details: formData.rpcDetails || '',
      state: formData.rpcState || '',
      large_image: formData.rpcLargeImage || '',
      large_text: formData.rpcLargeText || '',
      small_image: formData.rpcSmallImage || '',
      small_text: formData.rpcSmallText || '',
      btn1_label: formData.rpcButton1Label || '',
      btn1_url: formData.rpcButton1Url || '',
      btn2_label: formData.rpcButton2Label || '',
      btn2_url: formData.rpcButton2Url || '',
      timer: timerModeName,
      hh: String(formData.rpcHours || '0'),
      mm: String(formData.rpcMinutes || '0'),
      ss: String(formData.rpcSeconds || '0')
    };

    const blob = new Blob([JSON.stringify(rpcConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rpc_config.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('📥 Đã xuất file rpc_config.json thành công!', 'success');
  };

  // Tải file mã nguồn discord_rpc_gui.py (Python Custom RPC) trực tiếp về máy
  const handleDownloadPythonScript = () => {
    const pythonCode = `"""
Discord Custom RPC - GUI (tdintasked Edition)
Cài thư viện:  pip install customtkinter pypresence
Chạy:          python discord_rpc_gui.py
Yêu cầu: mở app Discord trên máy tính (không phải bản web).
"""
import json
import os
import queue
import threading
import time

import customtkinter as ctk
from pypresence import Presence

try:
    from pypresence import ActivityType
except ImportError:
    ActivityType = None

CONFIG_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "rpc_config.json")

ACTIVITY_TYPES = ["Playing", "Listening", "Watching", "Competing"]
TIMER_MODES = [
    "Không hiển thị",
    "Bắt đầu từ bây giờ",
    "Tùy chỉnh thời gian đã chơi",
    "Đếm ngược (thời gian còn lại)",
]

OK, WARN, ERR = "#2ecc71", "#f39c12", "#e74c3c"


class App(ctk.CTk):
    def __init__(self):
        super().__init__()
        ctk.set_appearance_mode("dark")
        ctk.set_default_color_theme("blue")
        self.title("Discord Custom RPC - tdintasked")
        self.geometry("540x780")
        self.minsize(500, 600)

        self.rpc = None
        self.rpc_client_id = None
        self.entries = {}
        self.tasks = queue.Queue()
        self.results = queue.Queue()

        self._build_ui()
        self._load_config()

        threading.Thread(target=self._worker, daemon=True).start()
        self.after(100, self._poll_results)
        self.protocol("WM_DELETE_WINDOW", self._on_close)

    def _build_ui(self):
        main = ctk.CTkScrollableFrame(self)
        main.pack(fill="both", expand=True, padx=12, pady=(12, 6))
        main.grid_columnconfigure(0, weight=1)
        self.main = main
        self.row = 0

        self._section("Ứng dụng")
        self._entry("client_id", "Application (Client) ID", "VD: 1196417382218084422")
        self.type_var = ctk.StringVar(value=ACTIVITY_TYPES[0])
        self._menu("Loại hoạt động", self.type_var, ACTIVITY_TYPES)

        self._section("Nội dung")
        self._entry("details", "Dòng 1 (details)", "VD: Đang code với tdintasked")
        self._entry("state", "Dòng 2 (state)", "VD: Python 3.12")

        self._section("Hình ảnh")
        self._entry("large_image", "Ảnh lớn (tên asset hoặc link)", "VD: logo hoặc URL")
        self._entry("large_text", "Chú thích ảnh lớn", "")
        self._entry("small_image", "Ảnh nhỏ (tên asset hoặc link)", "")
        self._entry("small_text", "Chú thích ảnh nhỏ", "")

        self._section("Nút bấm (tối đa 2)")
        self._entry("btn1_label", "Nút 1 - Tên", "")
        self._entry("btn1_url", "Nút 1 - Link", "https://...")
        self._entry("btn2_label", "Nút 2 - Tên", "")
        self._entry("btn2_url", "Nút 2 - Link", "https://...")

        self._section("Thời gian")
        self.timer_var = ctk.StringVar(value=TIMER_MODES[1])
        self._menu("Chế độ", self.timer_var, TIMER_MODES)

        box = ctk.CTkFrame(self.main, fg_color="transparent")
        box.grid(row=self.row, column=0, sticky="ew", pady=(2, 8))
        self.row += 1
        for i in range(3):
            box.grid_columnconfigure(i, weight=1)
        for i, (key, name) in enumerate([("hh", "Giờ"), ("mm", "Phút"), ("ss", "Giây")]):
            ctk.CTkLabel(box, text=name, anchor="w").grid(row=0, column=i, sticky="w", padx=4)
            e = ctk.CTkEntry(box, placeholder_text="0")
            e.grid(row=1, column=i, sticky="ew", padx=4)
            self.entries[key] = e
        ctk.CTkLabel(
            self.main,
            text="Dùng cho 'Tùy chỉnh thời gian đã chơi' (đã chơi bao lâu) "
                 "và 'Đếm ngược' (còn lại bao lâu).",
            text_color="gray",
            wraplength=440,
            justify="left",
            anchor="w",
        ).grid(row=self.row, column=0, sticky="w", padx=4)
        self.row += 1

        bar = ctk.CTkFrame(self, fg_color="transparent")
        bar.pack(fill="x", padx=12, pady=(0, 6))
        for i in range(3):
            bar.grid_columnconfigure(i, weight=1)
        ctk.CTkButton(bar, text="Cập nhật / Kết nối", command=self.on_update, height=38).grid(
            row=0, column=0, sticky="ew", padx=4)
        ctk.CTkButton(bar, text="Xóa hoạt động", command=self.on_clear, height=38,
                      fg_color="#444", hover_color="#555").grid(row=0, column=1, sticky="ew", padx=4)
        ctk.CTkButton(bar, text="Ngắt kết nối", command=self.on_disconnect, height=38,
                      fg_color="#8e2d2d", hover_color="#a33a3a").grid(row=0, column=2, sticky="ew", padx=4)

        self.status = ctk.CTkLabel(self, text="Chưa kết nối", text_color="gray", anchor="w")
        self.status.pack(fill="x", padx=18, pady=(0, 10))

    def _section(self, title):
        ctk.CTkLabel(self.main, text=title, font=ctk.CTkFont(size=15, weight="bold"),
                     anchor="w").grid(row=self.row, column=0, sticky="w", pady=(12, 4), padx=4)
        self.row += 1

    def _entry(self, key, label, placeholder):
        ctk.CTkLabel(self.main, text=label, anchor="w").grid(
            row=self.row, column=0, sticky="w", padx=4)
        self.row += 1
        e = ctk.CTkEntry(self.main, placeholder_text=placeholder)
        e.grid(row=self.row, column=0, sticky="ew", padx=4, pady=(0, 6))
        self.row += 1
        self.entries[key] = e

    def _menu(self, label, var, values):
        ctk.CTkLabel(self.main, text=label, anchor="w").grid(
            row=self.row, column=0, sticky="w", padx=4)
        self.row += 1
        ctk.CTkOptionMenu(self.main, variable=var, values=values).grid(
            row=self.row, column=0, sticky="ew", padx=4, pady=(0, 6))
        self.row += 1

    def _get(self, key):
        return self.entries[key].get().strip()

    def _set(self, key, value):
        e = self.entries[key]
        e.delete(0, "end")
        if value:
            e.insert(0, str(value))

    def _set_status(self, text, color="gray"):
        self.status.configure(text=text, text_color=color)

    def _save_config(self):
        data = {k: e.get() for k, e in self.entries.items()}
        data["type"] = self.type_var.get()
        data["timer"] = self.timer_var.get()
        try:
            with open(CONFIG_FILE, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except OSError:
            pass

    def _load_config(self):
        try:
            with open(CONFIG_FILE, encoding="utf-8") as f:
                data = json.load(f)
        except (OSError, ValueError):
            return
        for k in self.entries:
            self._set(k, data.get(k, ""))
        if data.get("type") in ACTIVITY_TYPES:
            self.type_var.set(data["type"])
        if data.get("timer") in TIMER_MODES:
            self.timer_var.set(data["timer"])

    def _collect(self):
        client_id = self._get("client_id")
        if not client_id.isdigit():
            raise ValueError("Client ID phải là một dãy số.")

        def text(key, name, min_len=2):
            v = self._get(key)
            if not v:
                return None
            if len(v) < min_len:
                raise ValueError(f"'{name}' phải có ít nhất {min_len} ký tự.")
            if len(v) > 128:
                raise ValueError(f"'{name}' tối đa 128 ký tự.")
            return v

        params = {
            "client_id": client_id,
            "type": self.type_var.get(),
            "details": text("details", "Dòng 1"),
            "state": text("state", "Dòng 2"),
            "large_image": self._get("large_image") or None,
            "large_text": text("large_text", "Chú thích ảnh lớn"),
            "small_image": self._get("small_image") or None,
            "small_text": text("small_text", "Chú thích ảnh nhỏ"),
        }

        buttons = []
        for n in (1, 2):
            label, url = self._get(f"btn{n}_label"), self._get(f"btn{n}_url")
            if not label and not url:
                continue
            if not label or not url:
                raise ValueError(f"Nút {n} cần có cả tên và link.")
            if len(label) > 32:
                raise ValueError(f"Tên nút {n} tối đa 32 ký tự.")
            if not url.startswith(("http://", "https://")):
                raise ValueError(f"Link nút {n} phải bắt đầu bằng http:// hoặc https://")
            buttons.append({"label": label, "url": url})
        params["buttons"] = buttons or None

        def num(key):
            v = self._get(key)
            if not v:
                return 0
            if not v.isdigit():
                raise ValueError("Giờ / Phút / Giây phải là số nguyên không âm.")
            return int(v)

        total = num("hh") * 3600 + num("mm") * 60 + num("ss")
        mode = self.timer_var.get()
        now = int(time.time())
        params["start"] = params["end"] = None
        if mode == TIMER_MODES[1]:
            params["start"] = now
        elif mode == TIMER_MODES[2]:
            params["start"] = now - total
        elif mode == TIMER_MODES[3]:
            if total <= 0:
                raise ValueError("Đếm ngược cần thời gian lớn hơn 0.")
            params["end"] = now + total

        if not any(params[k] for k in ("details", "state", "large_image", "small_image")):
            raise ValueError("Hãy điền ít nhất một nội dung (dòng 1/2 hoặc ảnh).")
        return params

    def on_update(self):
        try:
            params = self._collect()
        except ValueError as e:
            self._set_status(str(e), ERR)
            return
        self._save_config()
        self._set_status("Đang kết nối...", WARN)
        self.tasks.put(lambda: self._do_update(params))

    def on_clear(self):
        self._set_status("Đang xóa...", WARN)
        self.tasks.put(self._do_clear)

    def on_disconnect(self):
        self._set_status("Đang ngắt kết nối...", WARN)
        self.tasks.put(self._do_disconnect)

    def _on_close(self):
        self._save_config()
        self._close_rpc()
        self.destroy()

    def _worker(self):
        while True:
            fn = self.tasks.get()
            try:
                msg = fn()
                self.results.put((msg, OK))
            except Exception as e:
                self._close_rpc()
                self.results.put((self._explain(e), ERR))

    def _poll_results(self):
        try:
            while True:
                msg, color = self.results.get_nowait()
                self._set_status(msg, color)
        except queue.Empty:
            pass
        self.after(100, self._poll_results)

    def _close_rpc(self):
        if self.rpc is not None:
            try:
                self.rpc.close()
            except Exception:
                pass
        self.rpc = None
        self.rpc_client_id = None

    def _ensure_connected(self, client_id):
        if self.rpc is None or self.rpc_client_id != client_id:
            self._close_rpc()
            rpc = Presence(client_id)
            rpc.connect()
            self.rpc, self.rpc_client_id = rpc, client_id

    def _do_update(self, p):
        self._ensure_connected(p["client_id"])
        kwargs = {k: p[k] for k in (
            "details", "state", "start", "end", "large_image", "large_text",
            "small_image", "small_text", "buttons") if p.get(k) is not None}
        if ActivityType is not None:
            kwargs["activity_type"] = getattr(ActivityType, p["type"].upper())
        try:
            self.rpc.update(**kwargs)
        except TypeError:
            kwargs.pop("activity_type", None)
            self.rpc.update(**kwargs)
        return "Đã cập nhật ✅ (kiểm tra hồ sơ Discord của bạn)"

    def _do_clear(self):
        if self.rpc is None:
            return "Chưa kết nối."
        self.rpc.clear()
        return "Đã xóa hoạt động."

    def _do_disconnect(self):
        self._close_rpc()
        return "Đã ngắt kết nối."

    @staticmethod
    def _explain(e):
        name = type(e).__name__
        if name == "DiscordNotFound":
            return "Không tìm thấy Discord. Hãy mở app Discord trên máy tính (không phải bản web)."
        if name == "InvalidID":
            return "Client ID không hợp lệ. Kiểm tra lại trong Developer Portal."
        if name in ("PipeClosed", "BrokenPipeError", "ConnectionResetError"):
            return "Mất kết nối với Discord. Bấm Cập nhật để kết nối lại."
        return f"Lỗi: {name}: {e}"


if __name__ == "__main__":
    App().mainloop()
`;

    const blob = new Blob([pythonCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'discord_rpc_gui.py';
    a.click();
    URL.revokeObjectURL(url);
    toast('📥 Đã tải file discord_rpc_gui.py về máy tính!', 'success');
  };

  // Tải file mẫu JSON từ máy tính lên
  const handleImportTemplateFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const configToApply = parsed.template?.config || parsed.config || parsed;
        if (!configToApply || typeof configToApply !== 'object') {
          throw new Error('Định dạng file mẫu JSON không đúng!');
        }
        applyPreset({
          label: parsed.template?.name || parsed.name || file.name.replace('.json', ''),
          ...configToApply
        });
        const msg = `📥 Đã tải lên và áp dụng mẫu từ file "${file.name}"!`;
        setStatusMsg(msg);
        toast(msg, 'success');
        setTimeout(() => setStatusMsg(''), 4500);
      } catch (err) {
        toast('Không thể đọc file mẫu: ' + err.message, 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  // Xóa sạch RPC cũ / Reset Presence triệt để
  const handleClearAllRpc = async () => {
    const ok = await confirm({
      title: 'Xóa Sạch Toàn Bộ RPC & Activity',
      message: 'Bạn có chắc chắn muốn XÓA SẠCH toàn bộ Rich Presence & Game Activity đang treo trên Discord không? Hành động này sẽ gửi lệnh Opcode 3 rỗng để Discord Gateway gỡ bỏ ngay lập tức hoạt động chơi game / nghe nhạc trên các tài khoản.',
      confirmText: 'Xóa Sạch Ngay',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setClearing(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/sessions/clear-rpc', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearCustomStatus: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi khi xóa RPC');
      
      const emptyState = {
        customStatus: '',
        rpcName: '',
        rpcDetails: '',
        rpcState: '',
        rpcAppId: '',
        rpcLargeImage: '',
        rpcLargeText: '',
        rpcSmallImage: '',
        rpcSmallText: '',
        rpcButton1Label: '',
        rpcButton1Url: '',
        rpcButton2Label: '',
        rpcButton2Url: '',
        rpcTimeMode: 'none',
        rpcRotateImages: false,
        rpcImageList: ''
      };

      setFormData(prev => ({
        ...prev,
        ...emptyState
      }));

      // Đồng bộ xóa trắng vào config database
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emptyState)
      });

      // Gửi cập nhật trạng thái rỗng lập tức cho toàn bộ session
      await fetch('/api/sessions/update-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...emptyState, clearFirst: true })
      });

      if (onRefresh) await onRefresh();
      toast('✅ Đã xóa sạch toàn bộ Rich Presence cũ khỏi Discord Gateway & Database!', 'success');
      setStatusMsg('✅ Đã xóa sạch toàn bộ Rich Presence & Game Activity cũ khỏi Discord Gateway & Database!');
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      toast('Lỗi khi xóa RPC: ' + err.message, 'error');
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setClearing(false);
    }
  };

  // Áp dụng Status & RPC cho TẤT CẢ token của User
  const handleApplyAll = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      // Tính toán tổng số giây cho Custom Elapsed và Countdown Timer
      const totalSecs = (Number(formData.rpcHours) || 0) * 3600 + (Number(formData.rpcMinutes) || 0) * 60 + (Number(formData.rpcSeconds) || 0);
      const payloadToSend = {
        ...formData,
        rpcElapsedSeconds: formData.rpcTimeMode === 'elapsed_custom' ? totalSecs : undefined,
        rpcCountdownSeconds: formData.rpcTimeMode === 'countdown' ? totalSecs : undefined,
        clearFirst
      };

      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadToSend)
      });

      const res = await fetch('/api/sessions/update-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadToSend)
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');

      await fetch('/api/sessions/start-all', { method: 'POST' });

      if (onRefresh) await onRefresh();
      setStatusMsg(`✅ Đã gửi lệnh Rich Presence đến Discord Gateway cho ${sessions?.length || 0} token thành công!`);
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Kích hoạt Bot VR riêng biệt
  const handleStartBotVr = async () => {
    if (!botTokenInput.trim() && !botVrStatus.hasToken) {
      toast('Vui lòng paste Discord Bot Token vào ô nhập!', 'warning');
      return;
    }
    setLoadingBot(true);
    setBotFeedback('');
    try {
      const res = await fetch('/api/bot-vr/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botTokenInput.trim() || undefined,
          status: botStatusInput,
          customText: botTextInput
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error || 'Khởi động Bot VR thất bại');
      setBotVrStatus(data.data);
      setBotTokenInput('');
      const msg = '🚀 Đã kích hoạt Bot VR thành công! Bot đang mang huy hiệu kính VR xanh trên Discord.';
      setBotFeedback(msg);
      toast(msg, 'success');
      setTimeout(() => setBotFeedback(''), 6000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoadingBot(false);
    }
  };

  // Dừng Bot VR
  const handleStopBotVr = async () => {
    setLoadingBot(true);
    setBotFeedback('');
    try {
      const res = await fetch('/api/bot-vr/stop', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error || 'Dừng Bot VR thất bại');
      setBotVrStatus(data.data);
      const msg = '⏹️ Đã dừng Bot VR Gateway.';
      setBotFeedback(msg);
      toast(msg, 'info');
      setTimeout(() => setBotFeedback(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoadingBot(false);
    }
  };

  // Cập nhật trạng thái Bot VR
  const handleUpdateBotVr = async () => {
    setLoadingBot(true);
    try {
      const res = await fetch('/api/bot-vr/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: botStatusInput,
          customText: botTextInput
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error || 'Cập nhật Bot VR thất bại');
      setBotVrStatus(data.data);
      const msg = '✅ Đã cập nhật trạng thái hiển thị cho Bot VR';
      setBotFeedback(msg);
      toast(msg, 'success');
      setTimeout(() => setBotFeedback(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoadingBot(false);
    }
  };

  const presets = [
    {
      id: 'claude_fable_5',
      label: 'Claude Fable 5',
      desc: 'AI Neural Code & Artifacts',
      badge: 'Anthropic AI',
      badgeColor: '#a855f7',
      icon: <Bot size={14} color="#a855f7" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Claude Fable 5',
      rpcAppId: '1196417382218084422',
      rpcType: 0,
      rpcDetails: 'Generating Artifacts & Neural Code',
      rpcState: 'Prompt: Claude 3.5 Sonnet / Fable 5',
      rpcLargeImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop',
      rpcLargeText: 'Claude Fable 5 (Anthropic)',
      rpcSmallImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200&auto=format&fit=crop',
      rpcSmallText: 'Anthropic AI Model',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Trò Chuyện Claude',
      rpcButton1Url: 'https://claude.ai',
      rpcButton2Label: 'Anthropic AI',
      rpcButton2Url: 'https://anthropic.com',
      rpcRotateImages: false
    },
    {
      id: 'vs_code_dev',
      label: 'VS Code Dev',
      desc: 'Workspace: tdintasked-web',
      badge: 'Code Editor',
      badgeColor: '#38bdf8',
      icon: <Code2 size={14} color="#38bdf8" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Visual Studio Code',
      rpcAppId: '383226320970055681',
      rpcType: 0,
      rpcDetails: 'Workspace: tdintasked-web',
      rpcState: 'Editing server.js:450 (Node.js)',
      rpcLargeImage: 'vscode',
      rpcLargeText: 'Visual Studio Code',
      rpcSmallImage: 'js',
      rpcSmallText: 'Node.js / React 19',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Xem Repository',
      rpcButton1Url: 'https://github.com',
      rpcButton2Label: 'tdintasked Web',
      rpcButton2Url: 'https://neya.bar',
      rpcRotateImages: false
    },
    {
      id: 'tdinh_rotating_5s',
      label: 'tdinh (5s Đổi Ảnh 1 Lần)',
      desc: 'Slideshow đổi ảnh tự động mỗi 5s',
      badge: '5s Rotating Slideshow',
      badgeColor: '#22c55e',
      icon: <Sparkles size={14} color="#22c55e" />,
      status: 'vr',
      device: 'vr',
      rpcName: 'tdintasked Cyber Lounge',
      rpcAppId: '438122941302374400',
      rpcType: 0,
      rpcDetails: 'tdinh VIP Matrix Club',
      rpcState: 'Slideshow: 5s / Image Frame',
      rpcLargeImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop',
      rpcLargeText: 'tdinh Cyber Specials',
      rpcSmallImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=200&auto=format&fit=crop',
      rpcSmallText: 'tdintasked Verified VR',
      rpcTimeMode: 'custom_hours',
      rpcCustomHours: '12938194812',
      rpcButton1Label: 'Ghé Thăm tdinh',
      rpcButton1Url: 'https://discord.gg',
      rpcButton2Label: 'tdintasked Web',
      rpcButton2Url: 'https://neya.bar',
      rpcRotateImages: true,
      rpcImageInterval: 5,
      rpcImageList: [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1563089145-599997674d42?w=500&auto=format&fit=crop'
      ]
    },
    {
      id: 'vrchat_meta_quest',
      label: 'VRChat Meta Quest',
      desc: 'Oculus VR Cyber Lounge',
      badge: 'Meta VR Kính Xanh',
      badgeColor: '#23a55a',
      icon: <VrHeadsetBadge size={14} />,
      status: 'vr',
      device: 'vr',
      rpcName: 'VRChat',
      rpcAppId: '438122941302374400',
      rpcType: 0,
      rpcDetails: 'Oculus VR · Cyber Lounge',
      rpcState: 'In Party (5/10)',
      rpcLargeImage: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop',
      rpcLargeText: 'Meta Quest VR',
      rpcSmallImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=100&auto=format&fit=crop',
      rpcSmallText: 'Oculus Quest 2',
      rpcTimeMode: 'custom_hours',
      rpcCustomHours: '12938194812',
      rpcButton1Label: 'Vào Phòng VR',
      rpcButton1Url: 'https://discord.gg',
      rpcRotateImages: false
    },
    {
      id: 'valorant_radiant',
      label: 'VALORANT Radiant',
      desc: 'Competitive Ascent · Match Point',
      badge: 'Game Ranked',
      badgeColor: '#f43f5e',
      icon: <Crosshair size={13} color="#f43f5e" />,
      status: 'dnd',
      device: 'desktop',
      rpcName: 'VALORANT',
      rpcAppId: '700136079562375258',
      rpcType: 0,
      rpcDetails: 'Competitive · Ascent',
      rpcState: 'Match Point (12 - 11)',
      rpcLargeImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop',
      rpcLargeText: 'Valorant Ranked',
      rpcSmallImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=100&auto=format&fit=crop',
      rpcSmallText: 'Radiant #1',
      rpcTimeMode: 'custom_hours',
      rpcCustomHours: '999999',
      rpcButton1Label: 'Xem Trận Đấu',
      rpcButton1Url: 'https://discord.gg',
      rpcRotateImages: false
    },
    {
      id: 'black_myth_wukong',
      label: 'Black Myth: Wukong',
      desc: 'Chapter 3: White Snow, Yellow Spire',
      badge: 'Game AAA VIP',
      badgeColor: '#fbbf24',
      icon: <Gamepad2 size={13} color="#fbbf24" />,
      status: 'dnd',
      device: 'desktop',
      rpcName: 'Black Myth: Wukong',
      rpcAppId: '1275098236237877299',
      rpcType: 0,
      rpcDetails: 'Chapter 3: White Snow, Yellow Spire',
      rpcState: 'Boss: Kang-Jin Star (Trying #3)',
      rpcLargeImage: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop',
      rpcLargeText: 'Black Myth: Wukong',
      rpcSmallImage: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=200&auto=format&fit=crop',
      rpcSmallText: 'Destined One',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Xem Gameplay',
      rpcButton1Url: 'https://store.steampowered.com/app/2358720',
      rpcButton2Label: 'tdintasked OS',
      rpcButton2Url: 'https://discord.gg',
      rpcRotateImages: false
    },
    {
      id: 'twitch_streaming_pro',
      label: 'Twitch Live Stream',
      desc: 'Streaming: Ranked Matchmaking & Q&A',
      badge: 'Twitch Partner',
      badgeColor: '#a855f7',
      icon: <Tv size={13} color="#a855f7" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Twitch Streaming',
      rpcAppId: '1196417382218084422',
      rpcType: 1, // Streaming type
      rpcDetails: 'Live Ranked Grind 2026',
      rpcState: 'Rank 1 Asia Leaderboard',
      rpcStreamUrl: 'https://twitch.tv/discord',
      rpcLargeImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&auto=format&fit=crop',
      rpcLargeText: 'Twitch Live',
      rpcSmallImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop',
      rpcSmallText: 'Verified Partner',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Xem Kênh Trực Tiếp',
      rpcButton1Url: 'https://twitch.tv',
      rpcButton2Label: 'Ghé Server Discord',
      rpcButton2Url: 'https://discord.gg',
      rpcRotateImages: false
    },
    {
      id: 'spotify_phonk',
      label: 'Spotify Phonk',
      desc: 'tdintasked Dark Cyber Phonk',
      badge: 'Music Streaming',
      badgeColor: '#10b981',
      icon: <Music size={13} color="#10b981" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Spotify',
      rpcAppId: '',
      rpcType: 2,
      rpcDetails: 'tdintasked Dark Cyber Phonk',
      rpcState: 'album: obsidian darkness',
      rpcLargeImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop',
      rpcLargeText: 'Spotify Premium',
      rpcSmallImage: '',
      rpcSmallText: '',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Nghe Cùng Trên Spotify',
      rpcButton1Url: 'https://spotify.com',
      rpcRotateImages: false
    },
    {
      id: 'lofi_chill_beats',
      label: 'Lofi Girl 24/7 Chill',
      desc: 'Beats to relax / study to with tdintasked',
      badge: 'Lofi Aesthetic',
      badgeColor: '#ec4899',
      icon: <Music size={13} color="#ec4899" />,
      status: 'idle',
      device: 'desktop',
      rpcName: 'Lofi Hip Hop Radio',
      rpcAppId: '1196417382218084422',
      rpcType: 2,
      rpcDetails: 'Chillhop Music & Lofi Beats',
      rpcState: 'Relaxing & Coding in Dark Obsidian',
      rpcLargeImage: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop',
      rpcLargeText: 'Lofi Girl 24/7 Radio',
      rpcSmallImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop',
      rpcSmallText: 'Chill Vibes',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Nghe Trực Tiếp',
      rpcButton1Url: 'https://youtube.com',
      rpcButton2Label: 'Ghé Server Discord',
      rpcButton2Url: 'https://discord.gg',
      rpcRotateImages: false
    }
  ];

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const stoppedCount = sessions?.filter(s => s.state === 'stopped').length || 0;

  const firstSession = sessions && sessions.length > 0 ? sessions[0] : null;
  const previewUsername = firstSession?.username || 'tdintasked';
  const previewAvatar = firstSession?.avatar || 'https://cdn.discordapp.com/embed/avatars/0.png';

  const formatHours = (hoursStr) => {
    const n = Number(hoursStr);
    if (isNaN(n) || n <= 0) return '0';
    return n.toLocaleString('en-US');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Header & Sub-Tab Switcher */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Sparkles size={14} color="#38bdf8" />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#38bdf8', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Discord Gateway Presence
            </span>
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
            Tùy Chỉnh Rich Presence &amp; Meta VR Status
          </h3>
          <p style={{ fontSize: '12px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
            Cấu hình Rich Presence Game/Stream cho tài khoản &amp; Bot VR Status chạy độc lập.
          </p>
        </div>

        {/* Tab Switcher: User Accounts vs Dedicated Bot VR */}
        <div style={{ display: 'flex', background: '#07090e', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
          <button 
            type="button"
            onClick={() => setActiveSubTab('userRpc')}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeSubTab === 'userRpc' ? 'var(--neya-panel-border)' : 'transparent',
              color: activeSubTab === 'userRpc' ? '#38bdf8' : '#8b949e',
              transition: 'all 0.15s ease'
            }}
          >
            <Gamepad2 size={13} /> Rich Presence ({totalTokens} Token)
          </button>

          <button 
            type="button"
            onClick={() => setActiveSubTab('botVr')}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeSubTab === 'botVr' ? 'rgba(35, 165, 90, 0.2)' : 'transparent',
              color: activeSubTab === 'botVr' ? '#23a55a' : '#8b949e',
              transition: 'all 0.15s ease'
            }}
          >
            <VrHeadsetBadge size={14} /> Bot Token VR (Để Riêng)
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: DEDICATED BOT VR (CHẠY ĐỘC LẬP, KHÔNG LƯU VÀO TOKEN MANAGER)   */}
      {/* ==================================================================== */}
      {activeSubTab === 'botVr' && (
        <div className="rpc-responsive-layout">
          {/* Left: Bot VR Control Box */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <VrHeadsetBadge size={22} />
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  Bot Token VR Gateway (Chạy Độc Lập)
                </h4>
                <p style={{ fontSize: '11.5px', color: '#8b949e', margin: 0, marginTop: '2px' }}>
                  Paste Bot Token trực tiếp tại đây để treo kính VR xanh. <strong>Hoàn toàn không lưu vào Token Manager chung</strong>.
                </p>
              </div>
            </div>

            {botFeedback && (
              <div style={{ padding: '10px 12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={13} color="#10b981" /> {botFeedback}
              </div>
            )}

            {botVrStatus.lastError && (
              <div style={{ padding: '10px 12px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', fontSize: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={13} color="#f43f5e" /> {botVrStatus.lastError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Token Input */}
              <div>
                <label className="neya-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Nhập Discord Bot Token</span>
                  {botVrStatus.hasToken && (
                    <span style={{ color: '#10b981', fontSize: '11px' }}>
                      Đang giữ token: {botVrStatus.tokenPreview}
                    </span>
                  )}
                </label>
                <input 
                  type="password"
                  className="neya-input mono"
                  placeholder={botVrStatus.hasToken ? "Để trống nếu muốn dùng lại Bot Token cũ đang chạy" : "Paste Bot Token tại đây (VD: MTU...)"}
                  value={botTokenInput}
                  onChange={e => setBotTokenInput(e.target.value)}
                  style={{ fontSize: '12px' }}
                />
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Token được bảo mật trong bộ nhớ Gateway phiên hiện tại, không ghi vào database hoặc file sessions.json.
                </span>
              </div>

              {/* Status & Custom Text */}
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '12px' }}>
                <div>
                  <label className="neya-label">Trạng thái Bot</label>
                  <select 
                    className="neya-select"
                    value={botStatusInput}
                    onChange={e => setBotStatusInput(e.target.value)}
                    style={{ fontSize: '12px', padding: '7px 10px' }}
                  >
                    <option value="online">Online (VR Xanh)</option>
                    <option value="idle">Idle (Chờ)</option>
                    <option value="dnd">DND (Đừng làm phiền)</option>
                  </select>
                </div>

                <div>
                  <label className="neya-label">Dòng chữ hoạt động (Activity Text)</label>
                  <input 
                    type="text"
                    className="neya-input"
                    placeholder="VD: Discord VR Bot, VRChat Meta Quest"
                    value={botTextInput}
                    onChange={e => setBotTextInput(e.target.value)}
                    style={{ fontSize: '12px' }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                {botVrStatus.state !== 'online' ? (
                  <button 
                    type="button"
                    onClick={handleStartBotVr}
                    disabled={loadingBot}
                    className="btn-neya btn-neya-primary"
                    style={{ padding: '8px 20px', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Play size={13} /> {loadingBot ? 'Đang kết nối...' : 'Kích Hoạt Bot VR Gateway'}
                  </button>
                ) : (
                  <>
                    <button 
                      type="button"
                      onClick={handleUpdateBotVr}
                      disabled={loadingBot}
                      className="btn-neya btn-neya-primary"
                      style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <RefreshCw size={12} /> Cập nhật trạng thái
                    </button>

                    <button 
                      type="button"
                      onClick={handleStopBotVr}
                      disabled={loadingBot}
                      className="btn-neya btn-neya-danger"
                      style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Square size={12} /> Dừng Bot VR
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Live Bot Card Preview */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
              Trạng Thái Bot VR Realtime
            </span>

            <div style={{
              background: '#111214',
              borderRadius: '8px',
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                  <img 
                    src={botVrStatus.botInfo?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"}
                    alt="Bot Avatar"
                    style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  {/* Status Indicator Badge on Bot Avatar */}
                  <AvatarStatusBadge status="vr" size={18} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#f2f3f5' }}>
                      {botVrStatus.botInfo?.username || 'Discord Bot'}
                    </span>
                    <span style={{ fontSize: '9px', padding: '1px 4px', background: '#5865F2', color: '#fff', borderRadius: '3px', fontWeight: 700 }}>
                      BOT
                    </span>
                    <span style={{ fontSize: '9.5px', padding: '1px 5px', background: 'rgba(35, 165, 90, 0.15)', color: '#23a55a', border: '1px solid rgba(35, 165, 90, 0.35)', borderRadius: '3px', fontWeight: 600 }}>
                      VR Oculus
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#949ba4', marginTop: '2px' }}>
                    ID: {botVrStatus.botInfo?.id || 'Chưa kết nối'}
                  </div>
                </div>
              </div>

              {/* Status Badge Tag */}
              <div style={{
                padding: '8px 12px',
                borderRadius: '6px',
                background: botVrStatus.state === 'online' ? 'rgba(35, 165, 90, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: botVrStatus.state === 'online' ? '1px solid rgba(35, 165, 90, 0.3)' : '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontSize: '11.5px', color: '#8b949e' }}>Kết nối Gateway:</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: botVrStatus.state === 'online' ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: botVrStatus.state === 'online' ? '#10b981' : '#f59e0b' }} />
                  {botVrStatus.state === 'online' ? 'Đang Chạy VR (Online)' : botVrStatus.state === 'connecting' ? 'Đang kết nối...' : 'Chưa chạy'}
                </span>
              </div>

              {/* Bot Activity display */}
              <div style={{ padding: '8px 10px', borderRadius: '4px', background: 'rgba(0, 0, 0, 0.3)', fontSize: '11.5px', color: '#dbdee1' }}>
                <span style={{ color: '#8b949e', fontSize: '10.5px', display: 'block', marginBottom: '2px' }}>Hoạt động:</span>
                Playing <strong>{botVrStatus.customText || 'Discord VR Bot'}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: RICH PRESENCE CHO DANH SÁCH TOKEN (ĐÃ FIX TRIỆT ĐỂ LỖI RPC)     */}
      {/* ==================================================================== */}
      {activeSubTab === 'userRpc' && (
        <div className="rpc-responsive-layout">
          
          {/* LEFT: Controls & Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* SECTION 1: META STATUS & AVATAR BADGE */}
            <div className="glass-panel" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                    1. Trạng Thái Hiển Thị (Meta Status &amp; Avatar Badge)
                  </h4>
                  <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                    Chọn Meta VR để hiển thị kính VR xanh trên avatar tài khoản.
                  </p>
                </div>
              </div>

              {/* Status Selectors Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '8px', marginBottom: '14px' }}>
                {/* Meta VR Status */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('vr')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'vr' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                    background: formData.status === 'vr' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ marginBottom: '6px' }}>
                    <VrHeadsetBadge size={22} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: formData.status === 'vr' ? '#10b981' : '#f8fafc' }}>
                    Meta VR Status
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Kính VR Xanh
                  </span>
                </button>

                {/* Online */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('online')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'online' && formData.device !== 'vr' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                    background: formData.status === 'online' && formData.device !== 'vr' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#23a55a', marginBottom: '10px', marginTop: '4px' }} />
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'online' && formData.device !== 'vr' ? '#10b981' : '#f8fafc' }}>
                    Trực Tuyến
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Chấm Online
                  </span>
                </button>

                {/* Idle */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('idle')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'idle' ? '1px solid #f59e0b' : '1px solid var(--border-subtle)',
                    background: formData.status === 'idle' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#f0b232', marginBottom: '10px', marginTop: '4px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-1px', left: '-1px', width: '10px', height: '10px', borderRadius: '50%', background: '#0b0e14' }} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'idle' ? '#f59e0b' : '#f8fafc' }}>
                    Chờ Máy
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Mặt trăng Idle
                  </span>
                </button>

                {/* DND */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('dnd')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'dnd' ? '1px solid #f43f5e' : '1px solid var(--border-subtle)',
                    background: formData.status === 'dnd' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#f23f43', marginBottom: '10px', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '8px', height: '2px', background: '#0b0e14' }} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'dnd' ? '#f43f5e' : '#f8fafc' }}>
                    Đừng Làm Phiền
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    DND Trừ Đỏ
                  </span>
                </button>
              </div>

              {/* Custom Status Input & Platform Options */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label className="neya-label">
                    Dòng trạng thái tuỳ chỉnh (Custom Status Text)
                  </label>
                  <input 
                    type="text"
                    className="neya-input"
                    placeholder="Ví dụ: chill with tdintasked"
                    value={formData.customStatus}
                    onChange={e => handleChange('customStatus', e.target.value)}
                    style={{ fontSize: '12.5px' }}
                  />
                </div>

                <div>
                  <label className="neya-label">
                    Nền tảng Gateway
                  </label>
                  <select 
                    className="neya-select"
                    value={formData.device}
                    onChange={e => handleChange('device', e.target.value)}
                    style={{ fontSize: '12px', padding: '7px 10px' }}
                  >
                    <option value="vr">Discord VR (Oculus Meta)</option>
                    <option value="desktop">Desktop Client (Windows)</option>
                    <option value="mobile">Mobile App (Android/iOS)</option>
                    <option value="web">Web Browser (Chrome)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* MỤC MẪU RICH PRESENCE & MẪU CỦA BẠN */}
            <div className="glass-panel" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Layers size={16} color="#38bdf8" />
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                      Kho Mẫu Rich Presence (Templates)
                    </h4>
                  </div>
                  <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                    Chọn các mẫu dựng sẵn thịnh hành (Claude Fable 5, VS Code, tdinh đổi ảnh 5s,...) hoặc lưu và tải lên mẫu của bạn.
                  </p>
                </div>

                {/* Template Action Buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowSaveModal(true)}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '5px 10px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px' }}
                    title="Lưu cấu hình hiện tại thành mẫu của bạn"
                  >
                    <Plus size={12} /> Lưu Mẫu Hiện Tại
                  </button>

                  <button
                    type="button"
                    onClick={handleExportTemplateFile}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '5px 10px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px' }}
                    title="Xuất file .json mẫu về máy tính"
                  >
                    <Download size={12} /> Xuất Mẫu (.json)
                  </button>

                  <label
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '5px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '5px', cursor: 'pointer', margin: 0 }}
                    title="Tải file .json mẫu từ máy tính lên"
                  >
                    <UploadCloud size={12} /> Tải Mẫu Lên (.json)
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportTemplateFile}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>

              {/* Sub-Tabs: Mẫu Có Sẵn vs Mẫu Của Tôi */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => setActiveTemplateTab('builtIn')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                    background: activeTemplateTab === 'builtIn' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    color: activeTemplateTab === 'builtIn' ? '#38bdf8' : '#8b949e',
                    borderBottom: activeTemplateTab === 'builtIn' ? '2px solid #38bdf8' : '2px solid transparent'
                  }}
                >
                  🌟 Mẫu Hệ Thống ({presets.length} Mẫu)
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTemplateTab('custom')}
                  style={{
                    padding: '5px 12px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                    background: activeTemplateTab === 'custom' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                    color: activeTemplateTab === 'custom' ? '#38bdf8' : '#8b949e',
                    borderBottom: activeTemplateTab === 'custom' ? '2px solid #38bdf8' : '2px solid transparent'
                  }}
                >
                  💾 Mẫu Của Tôi ({customTemplates.length} Mẫu)
                </button>
              </div>

              {/* TAB 1: MẪU HỆ THỐNG CÓ SẴN */}
              {activeTemplateTab === 'builtIn' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px' }}>
                  {presets.map((p) => {
                    const isSelected = formData.rpcName === p.rpcName;
                    return (
                      <div
                        key={p.id}
                        style={{
                          padding: '12px',
                          borderRadius: '8px',
                          background: isSelected ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                          border: isSelected ? '1px solid #38bdf8' : '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '10px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                            <span style={{
                              fontSize: '9.5px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: `${p.badgeColor}18`,
                              color: p.badgeColor,
                              border: `1px solid ${p.badgeColor}35`
                            }}>
                              {p.badge}
                            </span>
                            {isSelected && (
                              <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <Check size={11} /> Đang chọn
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px' }}>
                            {p.icon}
                            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#f8fafc' }}>
                              {p.label}
                            </span>
                          </div>

                          <p style={{ fontSize: '11px', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>
                            {p.desc}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => applyPreset(p)}
                          className="btn-neya btn-neya-primary"
                          style={{
                            width: '100%',
                            padding: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            justifyContent: 'center',
                            background: isSelected ? 'rgba(56, 189, 248, 0.25)' : undefined
                          }}
                        >
                          <Zap size={11} /> {isSelected ? 'Áp Dụng Lại' : 'Dùng Mẫu Này'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: MẪU CỦA NGƯỜI DÙNG */}
              {activeTemplateTab === 'custom' && (
                <div>
                  {customTemplates.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '24px 12px', background: 'rgba(255, 255, 255, 0.01)', borderRadius: '8px', border: '1px dashed var(--border-subtle)' }}>
                      <FolderPlus size={28} color="#64748b" style={{ margin: '0 auto 8px', display: 'block' }} />
                      <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: '0 0 8px' }}>
                        Bạn chưa lưu mẫu nào trong danh sách.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowSaveModal(true)}
                        className="btn-neya btn-neya-ghost"
                        style={{ padding: '6px 14px', fontSize: '11.5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Plus size={12} /> Lưu Cấu Hình Hiện Tại Thành Mẫu
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '10px' }}>
                      {customTemplates.map((t) => (
                        <div
                          key={t.id}
                          style={{
                            padding: '12px',
                            borderRadius: '8px',
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '10px'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: '#f8fafc' }}>
                                {t.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteTemplate(t.id, t.name)}
                                style={{ background: 'transparent', border: 'none', color: '#f43f5e', cursor: 'pointer', padding: '2px' }}
                                title="Xóa mẫu này"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>

                            <p style={{ fontSize: '10.5px', color: '#94a3b8', margin: 0 }}>
                              {t.config?.rpcName || 'Chưa đặt tên game'} · {t.config?.rpcDetails || 'Tùy chỉnh'}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => applyPreset({ label: t.name, ...t.config })}
                            className="btn-neya btn-neya-primary"
                            style={{ width: '100%', padding: '6px', fontSize: '11px', fontWeight: 600, justifyContent: 'center' }}
                          >
                            <Zap size={11} /> Áp Dụng Mẫu
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* SECTION 2: RICH PRESENCE CONFIGURATION */}
            <div className="glass-panel" style={{ padding: '18px 20px' }}>
              <div style={{ marginBottom: '14px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  Chi Tiết Cấu Hình Rich Presence (Chỉnh Sửa)
                </h4>
                <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                  Tùy biến tên game, hoạt động, hình ảnh tải lên hoặc dán URL trực tiếp.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Row 1: Name, Type, AppId */}
                <div className="rpc-row-responsive" style={{ display: 'grid', gridTemplateColumns: '1fr 140px 140px', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Tên Game / Ứng Dụng (rpcName)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Claude Fable 5, Visual Studio Code, VRChat"
                      value={formData.rpcName}
                      onChange={e => handleChange('rpcName', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="neya-label">Loại Hoạt Động</label>
                    <select 
                      className="neya-select"
                      value={formData.rpcType}
                      onChange={e => handleChange('rpcType', Number(e.target.value))}
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    >
                      <option value={0}>Chơi Game (Playing)</option>
                      <option value={1}>Phát Live (Streaming)</option>
                      <option value={2}>Nghe Nhạc (Listening)</option>
                      <option value={3}>Xem (Watching)</option>
                      <option value={5}>Thi Đấu (Competing)</option>
                    </select>
                  </div>

                  <div>
                    <label className="neya-label">Discord App ID</label>
                    <input 
                      type="text"
                      className="neya-input mono"
                      placeholder="VD: 383226320970055681"
                      value={formData.rpcAppId}
                      onChange={e => handleChange('rpcAppId', e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 2: Details & State */}
                <div className="rpc-row-responsive" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Dòng 1: Chi tiết (Details)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Generating Neural Artifacts"
                      value={formData.rpcDetails}
                      onChange={e => handleChange('rpcDetails', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="neya-label">Dòng 2: Trạng thái (State)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Prompt: Claude Fable 5"
                      value={formData.rpcState}
                      onChange={e => handleChange('rpcState', e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 3: Time Counter & Custom Timer Modes */}
                <div className="rpc-row-responsive" style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '12px', alignItems: 'end' }}>
                  <div>
                    <label className="neya-label">Bộ đếm thời gian chơi</label>
                    <select 
                      className="neya-select"
                      value={formData.rpcTimeMode}
                      onChange={e => handleChange('rpcTimeMode', e.target.value)}
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    >
                      <option value="none">Không hiển thị</option>
                      <option value="live">Bắt đầu từ bây giờ (Live)</option>
                      <option value="elapsed_custom">Tùy chỉnh thời gian đã chơi (Giờ/Phút/Giây)</option>
                      <option value="countdown">Đếm ngược (thời gian còn lại)</option>
                      <option value="custom_hours">Số giờ ảo (12B tiếng)</option>
                    </select>
                  </div>

                  {formData.rpcTimeMode === 'custom_hours' ? (
                    <div>
                      <label className="neya-label">
                        Số giờ đã chơi (Hiện: <strong style={{ color: '#38bdf8' }}>{formatHours(formData.rpcCustomHours)} giờ</strong>)
                      </label>
                      <input 
                        type="text"
                        className="neya-input mono"
                        placeholder="12938194812"
                        value={formData.rpcCustomHours}
                        onChange={e => handleChange('rpcCustomHours', e.target.value)}
                      />
                    </div>
                  ) : (formData.rpcTimeMode === 'elapsed_custom' || formData.rpcTimeMode === 'countdown') ? (
                    <div>
                      <label className="neya-label">
                        {formData.rpcTimeMode === 'elapsed_custom' ? 'Thời gian đã chơi (Giờ / Phút / Giây)' : 'Thời gian đếm ngược còn lại (Giờ / Phút / Giây)'}
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                        <input
                          type="number"
                          min="0"
                          className="neya-input mono"
                          placeholder="Giờ (hh)"
                          value={formData.rpcHours}
                          onChange={e => handleChange('rpcHours', e.target.value)}
                          title="Số giờ"
                        />
                        <input
                          type="number"
                          min="0"
                          max="59"
                          className="neya-input mono"
                          placeholder="Phút (mm)"
                          value={formData.rpcMinutes}
                          onChange={e => handleChange('rpcMinutes', e.target.value)}
                          title="Số phút"
                        />
                        <input
                          type="number"
                          min="0"
                          max="59"
                          className="neya-input mono"
                          placeholder="Giây (ss)"
                          value={formData.rpcSeconds}
                          onChange={e => handleChange('rpcSeconds', e.target.value)}
                          title="Số giây"
                        />
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#64748b', paddingBottom: '8px' }}>
                      {formData.rpcTimeMode === 'live' ? 'Đồng hồ đếm giây từ lúc bắt đầu online' : 'Ẩn mốc thời gian trên profile'}
                    </div>
                  )}
                </div>

                {/* Streaming URL nếu chọn loại 1 */}
                {Number(formData.rpcType) === 1 && (
                  <div>
                    <label className="neya-label">Twitch / YouTube Stream URL</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="https://twitch.tv/discord"
                      value={formData.rpcStreamUrl}
                      onChange={e => handleChange('rpcStreamUrl', e.target.value)}
                    />
                  </div>
                )}

                {/* Row 4: Images with direct upload & thumbnail preview */}
                <div className="rpc-row-responsive" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {/* Large Image */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <label className="neya-label" style={{ margin: 0 }}>Hình ảnh lớn (Large Image)</label>
                      <label style={{ fontSize: '11px', color: '#38bdf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', margin: 0 }}>
                        <UploadCloud size={12} /> {uploadingLarge ? 'Đang tải...' : 'Tải ảnh lên'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingLarge}
                          onChange={(e) => handleImageUpload(e, 'rpcLargeImage')}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {formData.rpcLargeImage && (
                        <div style={{ position: 'relative', width: '38px', height: '38px', flexShrink: 0 }}>
                          <img
                            src={resolvePreviewImage(formData.rpcLargeImage)}
                            alt="Large Preview"
                            style={{ width: '38px', height: '38px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.3)' }}
                          />
                        </div>
                      )}
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Dán link ảnh hoặc Asset Key (VD: vscode, js)"
                        value={formData.rpcLargeImage}
                        onChange={e => handleChange('rpcLargeImage', e.target.value)}
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>

                  {/* Small Image */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <label className="neya-label" style={{ margin: 0 }}>Hình ảnh nhỏ góc dưới (Small Image)</label>
                      <label style={{ fontSize: '11px', color: '#38bdf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', margin: 0 }}>
                        <UploadCloud size={12} /> {uploadingSmall ? 'Đang tải...' : 'Tải ảnh lên'}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingSmall}
                          onChange={(e) => handleImageUpload(e, 'rpcSmallImage')}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      {formData.rpcSmallImage && (
                        <div style={{ position: 'relative', width: '38px', height: '38px', flexShrink: 0 }}>
                          <img
                            src={resolvePreviewImage(formData.rpcSmallImage)}
                            alt="Small Preview"
                            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.3)' }}
                          />
                        </div>
                      )}
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Dán link ảnh hoặc Asset Key (VD: js, python)"
                        value={formData.rpcSmallImage}
                        onChange={e => handleChange('rpcSmallImage', e.target.value)}
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>
                </div>

                {/* Chọn nhanh Biểu tượng VS Code khi dùng App ID VS Code */}
                {(formData.rpcAppId === '383226320970055681' || String(formData.rpcName).toLowerCase().includes('code')) && (
                  <div style={{
                    padding: '8px 10px',
                    borderRadius: '6px',
                    background: 'rgba(56, 189, 248, 0.05)',
                    border: '1px solid rgba(56, 189, 248, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Code2 size={13} /> Biểu tượng chính thức của Visual Studio Code (Bấm để chọn):
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {[
                        { key: 'vscode', label: 'VS Code' },
                        { key: 'js', label: 'JavaScript' },
                        { key: 'python', label: 'Python' },
                        { key: 'ts', label: 'TypeScript' },
                        { key: 'react', label: 'React' },
                        { key: 'html', label: 'HTML5' },
                        { key: 'css', label: 'CSS3' },
                        { key: 'cpp', label: 'C++' },
                        { key: 'csharp', label: 'C#' },
                        { key: 'rust', label: 'Rust' },
                        { key: 'go', label: 'Go' },
                        { key: 'java', label: 'Java' },
                        { key: 'docker', label: 'Docker' },
                        { key: 'git', label: 'Git' },
                        { key: 'json', label: 'JSON' }
                      ].map(item => (
                        <div key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'rgba(255, 255, 255, 0.04)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                          <img src={VSCODE_ASSET_ICONS[item.key]} alt={item.key} style={{ width: '13px', height: '13px', objectFit: 'contain' }} />
                          <span style={{ fontSize: '11px', color: '#cbd5e1' }}>{item.label}</span>
                          <button
                            type="button"
                            onClick={() => handleChange('rpcLargeImage', item.key)}
                            style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '10px', cursor: 'pointer', padding: '1px 3px', fontWeight: 600 }}
                            title="Đặt làm Ảnh Lớn"
                          >
                            [Lớn]
                          </button>
                          <button
                            type="button"
                            onClick={() => handleChange('rpcSmallImage', item.key)}
                            style={{ background: 'none', border: 'none', color: '#22c55e', fontSize: '10px', cursor: 'pointer', padding: '1px 3px', fontWeight: 600 }}
                            title="Đặt làm Ảnh Nhỏ"
                          >
                            [Nhỏ]
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hướng dẫn hiển thị ảnh Rich Presence chuẩn */}
                <div style={{
                  padding: '7px 10px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '11px',
                  lineHeight: '1.45',
                  color: '#94a3b8'
                }}>
                  <div>💡 <b>Lưu ý hiển thị ảnh Discord:</b></div>
                  <div>• <b>VS Code (App ID 383226320970055681):</b> Discord chỉ nhận Asset Key chính thức (<code style={{ color: '#38bdf8' }}>vscode</code>, <code style={{ color: '#38bdf8' }}>js</code>, <code style={{ color: '#38bdf8' }}>python</code>...). Nếu dán link web vào App này Discord sẽ hiện xúc xắc ❓. Hệ thống đã tự động bảo vệ và tối ưu hiển thị cho bạn.</div>
                  <div>• <b>Dùng ảnh từ máy tính / link web tự do:</b> Bấm <b>Tải ảnh lên</b> (hệ thống tự lưu ảnh lên CDN công khai vĩnh viễn) và <u>để trống ô Application ID</u> hoặc dùng App ID riêng của bạn từ Discord Developer Portal.</div>
                </div>

                {/* Tooltips / Chú thích ảnh lớn & nhỏ */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Chú thích ảnh lớn (Large Text)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Claude Fable 5 (Anthropic)"
                      value={formData.rpcLargeText}
                      onChange={e => handleChange('rpcLargeText', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="neya-label">Chú thích ảnh nhỏ (Small Text)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Anthropic AI Model"
                      value={formData.rpcSmallText}
                      onChange={e => handleChange('rpcSmallText', e.target.value)}
                    />
                  </div>
                </div>

                {/* SPECIAL: ROTATING IMAGES (ĐỔI ẢNH 5S / LẦN NHƯ MẪU TDINH) */}
                <div style={{
                  padding: '12px 14px',
                  borderRadius: '6px',
                  background: formData.rpcRotateImages ? 'rgba(34, 197, 94, 0.06)' : 'rgba(0, 0, 0, 0.2)',
                  border: formData.rpcRotateImages ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid var(--border-subtle)',
                  transition: 'all 0.15s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                      <input
                        type="checkbox"
                        checked={formData.rpcRotateImages}
                        onChange={e => handleChange('rpcRotateImages', e.target.checked)}
                        style={{ cursor: 'pointer', accentColor: '#22c55e' }}
                      />
                      <span style={{ fontSize: '12px', fontWeight: 700, color: formData.rpcRotateImages ? '#22c55e' : '#f8fafc' }}>
                        Đổi ảnh tự động luân phiên (Slideshow Animated RPC - như mẫu tdinh)
                      </span>
                    </label>

                    {formData.rpcRotateImages && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>Đổi sau mỗi:</span>
                        <input
                          type="number"
                          min={3}
                          max={60}
                          value={formData.rpcImageInterval || 5}
                          onChange={e => handleChange('rpcImageInterval', Number(e.target.value))}
                          style={{ width: '50px', padding: '3px 6px', fontSize: '11px', background: '#07090e', border: '1px solid var(--border-subtle)', color: '#22c55e', borderRadius: '4px', textAlign: 'center' }}
                        />
                        <span style={{ fontSize: '11px', color: '#22c55e', fontWeight: 600 }}>giây</span>
                      </div>
                    )}
                  </div>

                  {formData.rpcRotateImages && (
                    <div style={{ marginTop: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                          Danh sách URL ảnh (mỗi dòng 1 link ảnh):
                        </span>
                        <label style={{ fontSize: '11px', color: '#22c55e', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Plus size={11} /> Thêm ảnh từ máy
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              toast(`Đang tải ảnh "${file.name}" lên CDN...`, 'info');
                              const reader = new FileReader();
                              reader.onload = async (ev) => {
                                try {
                                  const uploadUrl = resolveBackendUrl('/api/upload-image');
                                  const res = await fetch(uploadUrl, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    credentials: 'include',
                                    body: JSON.stringify({ image: ev.target.result, filename: file.name })
                                  });
                                  const data = await res.json();
                                  if (data.ok && data.url) {
                                    const curr = String(formData.rpcImageList || '').trim();
                                    handleChange('rpcImageList', curr ? `${curr}\n${data.url}` : data.url);
                                    toast(`✅ Đã thêm ảnh vào danh sách đổi ảnh!`, 'success');
                                  } else {
                                    toast(data.error || 'Lỗi tải ảnh', 'error');
                                  }
                                } catch (err) {
                                  toast('Lỗi tải ảnh: ' + err.message, 'error');
                                }
                              };
                              reader.onerror = () => toast('Lỗi đọc file ảnh từ máy', 'error');
                              reader.readAsDataURL(file);
                              e.target.value = '';
                            }}
                            style={{ display: 'none' }}
                          />
                        </label>
                      </div>

                      <textarea
                        className="neya-textarea mono"
                        rows={3}
                        placeholder="https://images.unsplash.com/photo-1...&#10;https://images.unsplash.com/photo-2...&#10;https://images.unsplash.com/photo-3..."
                        value={formData.rpcImageList}
                        onChange={e => handleChange('rpcImageList', e.target.value)}
                        style={{ fontSize: '11px', width: '100%' }}
                      />
                    </div>
                  )}
                </div>

                {/* Row 5: Buttons */}
                <div className="rpc-row-responsive" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Nút bấm 1 (Nhãn &amp; Link)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Nhãn nút 1"
                        style={{ width: '130px' }}
                        value={formData.rpcButton1Label}
                        onChange={e => handleChange('rpcButton1Label', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="https://discord.gg/..."
                        value={formData.rpcButton1Url}
                        onChange={e => handleChange('rpcButton1Url', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="neya-label">Nút bấm 2 (Nhãn &amp; Link)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Nhãn nút 2"
                        style={{ width: '130px' }}
                        value={formData.rpcButton2Label}
                        onChange={e => handleChange('rpcButton2Label', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="https://..."
                        value={formData.rpcButton2Url}
                        onChange={e => handleChange('rpcButton2Url', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons & Clear-Old Checkbox */}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                  <input 
                    type="checkbox"
                    checked={clearFirst}
                    onChange={e => setClearFirst(e.target.checked)}
                    style={{ cursor: 'pointer', accentColor: '#38bdf8' }}
                  />
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Tự động xóa sạch RPC cũ trước khi áp dụng (khuyên dùng để tránh kẹt Game cũ)
                  </span>
                </label>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button 
                    type="button"
                    onClick={handleExportRpcConfig}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '7px 12px', fontSize: '11.5px', color: '#e2e8f0' }}
                    title="Xuất file rpc_config.json để dùng cho tool Python Desktop"
                  >
                    <Download size={12} /> Xuất rpc_config.json
                  </button>

                  <button 
                    type="button"
                    onClick={handleDownloadPythonScript}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '7px 12px', fontSize: '11.5px', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)' }}
                    title="Tải mã nguồn discord_rpc_gui.py về máy"
                  >
                    <Code2 size={12} color="#38bdf8" /> Tải Tool Python (.py)
                  </button>

                  <button 
                    type="button"
                    onClick={handleClearAllRpc}
                    disabled={clearing}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '7px 14px', fontSize: '12px' }}
                  >
                    <Trash2 size={12} /> Xóa trắng RPC
                  </button>

                  <button 
                    type="button"
                    onClick={handleApplyAll}
                    disabled={saving}
                    className="btn-neya btn-neya-primary"
                    style={{ padding: '7px 20px', fontSize: '12.5px', fontWeight: 600 }}
                  >
                    <Zap size={13} /> {saving ? 'Đang gửi gói lệnh...' : `Lưu & Áp Dụng Cho Tất Cả (${totalTokens} Token)`}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Realistic Discord Profile Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="glass-panel" style={{ padding: '16px', position: 'sticky', top: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Xem Trước Discord Profile
                </span>
                <span style={{ fontSize: '10.5px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                  Realtime Gateway Preview
                </span>
              </div>

              {/* Realistic Discord User Card */}
              <div style={{
                background: '#111214',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                {/* Banner */}
                <div style={{
                  height: '70px',
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
                  position: 'relative'
                }} />

                {/* Avatar + Status Indicator */}
                <div style={{ padding: '0 16px', position: 'relative' }}>
                  <div style={{
                    position: 'relative',
                    width: '68px',
                    height: '68px',
                    marginTop: '-34px',
                    marginBottom: '10px'
                  }}>
                    <img 
                      src={previewAvatar}
                      alt="Discord Avatar"
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '50%',
                        border: '5px solid #111214',
                        background: '#1e1f22',
                        objectFit: 'cover'
                      }}
                    />
                    {/* Status Indicator Badge: VR Goggles or Standard Dot */}
                    <AvatarStatusBadge status={formData.status} size={20} />
                  </div>
                </div>

                {/* User Names */}
                <div style={{ padding: '0 16px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#f2f3f5' }}>
                      {previewUsername}
                    </span>
                    {formData.status === 'vr' && (
                      <span style={{ fontSize: '9.5px', padding: '1px 5px', background: 'rgba(35, 165, 90, 0.15)', color: '#23a55a', border: '1px solid rgba(35, 165, 90, 0.35)', borderRadius: '3px', fontWeight: 600 }}>
                        VR Oculus
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '11px', color: '#949ba4', marginTop: '1px' }}>
                    @{previewUsername.toLowerCase()}
                  </div>

                  {/* Custom Status Bubble */}
                  {formData.customStatus && (
                    <div style={{
                      marginTop: '8px',
                      fontSize: '11.5px',
                      color: '#dbdee1',
                      background: 'rgba(255, 255, 255, 0.04)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(255, 255, 255, 0.06)'
                    }}>
                      {formData.customStatus}
                    </div>
                  )}

                  {/* Activity Box (Game / Rich Presence) */}
                  {formData.rpcName && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: '6px',
                      border: '1px solid rgba(255, 255, 255, 0.06)'
                    }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#b5bac1', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                        {formData.rpcType === 1 ? 'Streaming' : formData.rpcType === 2 ? 'Listening to Spotify' : formData.status === 'vr' ? 'Playing in VR' : 'Playing a Game'}
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        {/* Image Asset */}
                        <div style={{ position: 'relative', width: '48px', height: '48px', flexShrink: 0 }}>
                          <img 
                            src={resolvePreviewImage(displayLargeImage) || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100"} 
                            alt="RPC Large"
                            style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                          />
                          {formData.rpcRotateImages && (
                            <div style={{
                              position: 'absolute',
                              top: '2px',
                              left: '2px',
                              background: 'rgba(0, 0, 0, 0.75)',
                              color: '#22c55e',
                              fontSize: '8.5px',
                              fontWeight: 700,
                              padding: '1px 4px',
                              borderRadius: '3px',
                              border: '1px solid rgba(34, 197, 94, 0.4)',
                              lineHeight: 1
                            }}>
                              {formData.rpcImageInterval || 5}s
                            </div>
                          )}
                          {formData.rpcSmallImage && (
                            <img 
                              src={resolvePreviewImage(formData.rpcSmallImage)} 
                              alt="RPC Small"
                              style={{
                                position: 'absolute',
                                bottom: '-4px',
                                right: '-4px',
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                border: '2px solid #111214',
                                objectFit: 'cover'
                              }}
                            />
                          )}
                        </div>

                        {/* Text info */}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#f2f3f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {formData.rpcName}
                          </div>
                          {formData.rpcDetails && (
                            <div style={{ fontSize: '11px', color: '#b5bac1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {formData.rpcDetails}
                            </div>
                          )}
                          {formData.rpcState && (
                            <div style={{ fontSize: '11px', color: '#b5bac1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {formData.rpcState}
                            </div>
                          )}
                          {formData.rpcTimeMode === 'custom_hours' && (
                            <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 600, marginTop: '2px' }}>
                              {formatHours(formData.rpcCustomHours)}h elapsed
                            </div>
                          )}
                          {formData.rpcTimeMode === 'live' && (
                            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600, marginTop: '2px' }}>
                              00:15 elapsed
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {(formData.rpcButton1Label || formData.rpcButton2Label) && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '10px' }}>
                          {formData.rpcButton1Label && (
                            <div style={{
                              padding: '5px 10px',
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              textAlign: 'center',
                              color: '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px'
                            }}>
                              {formData.rpcButton1Label} <ExternalLink size={10} />
                            </div>
                          )}
                          {formData.rpcButton2Label && (
                            <div style={{
                              padding: '5px 10px',
                              background: 'rgba(255, 255, 255, 0.04)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              textAlign: 'center',
                              color: '#94a3b8',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px'
                            }}>
                              {formData.rpcButton2Label} <ExternalLink size={10} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Sessions List Mini */}
              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '8px' }}>
                  Trạng thái kết nối ({sessions?.length || 0} tài khoản)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '140px', overflowY: 'auto' }}>
                  {sessions && sessions.length > 0 ? (
                    sessions.map((s, idx) => (
                      <div 
                        key={s.id} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          background: 'rgba(255, 255, 255, 0.02)',
                          fontSize: '11px' 
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: s.state === 'online' ? '#10b981' : s.state === 'connecting' ? '#38bdf8' : '#64748b'
                          }} />
                          <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                            {s.username || s.label}
                          </span>
                        </div>
                        <span className="mono" style={{ fontSize: '10px', color: '#64748b' }}>
                          {s.state}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                      Chưa có token nào trong kho.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL LƯU MẪU TÙY CHỈNH */}
      {showSaveModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '16px'
        }}>
          <div style={{
            background: '#0d1117',
            border: '1px solid var(--border-subtle)',
            borderRadius: '10px',
            width: '100%',
            maxWidth: '440px',
            padding: '20px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.8)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FolderPlus size={18} color="#38bdf8" />
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc' }}>
                  Lưu Vào Kho Mẫu Của Bạn
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 16px', lineHeight: 1.5 }}>
              Toàn bộ thông tin cấu hình Rich Presence hiện tại (tên game, chi tiết, trạng thái, ảnh, các nút bấm, xoay ảnh) sẽ được lưu lại để bạn có thể tái sử dụng bất cứ lúc nào chỉ với 1 click.
            </p>

            <div style={{ marginBottom: '16px' }}>
              <label className="neya-label">Tên mẫu cấu hình:</label>
              <input
                type="text"
                className="neya-input"
                placeholder="VD: My Custom Valorant / Coding Workspace"
                value={newTemplateName}
                onChange={e => setNewTemplateName(e.target.value)}
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSaveCurrentAsTemplate();
                  if (e.key === 'Escape') setShowSaveModal(false);
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '7px 16px', fontSize: '12px' }}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleSaveCurrentAsTemplate}
                className="btn-neya btn-neya-primary"
                style={{ padding: '7px 18px', fontSize: '12px', fontWeight: 600 }}
              >
                <Plus size={13} /> Lưu mẫu ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
