// client/src/utils/api.js — helper dùng chung cho việc gọi API
// Trước đây nhiều component bỏ qua res.ok nên vẫn báo "thành công" khi API trả 401/403/500.
export async function readApiError(res, fallback = 'Thao tác thất bại') {
  try {
    const data = await res.json();
    if (data && typeof data === 'object' && data.error) return String(data.error);
  } catch (_) {}
  return fallback;
}

/**
 * Gọi API và trả về JSON, ném lỗi kèm thông điệp của server khi HTTP không phải 2xx.
 */
export async function fetchJson(url, options = {}, fallback = 'Yêu cầu thất bại') {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(await readApiError(res, fallback));
  }
  return res.json();
}
