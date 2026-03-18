
import CryptoJS from 'crypto-js';

// --- CONFIGURATION ---
const ALLOWED_DOMAINS = [
  'thuongvd0411.github.io',
  'localhost',
  '127.0.0.1'
];

const SECRET_SALT = "ESDM_SECURE_2024_!@#$";

// --- HELPERS ---

/**
 * Kiểm tra xem ứng dụng có đang chạy trên domain hợp lệ không.
 */
export const checkDomainLock = (): boolean => {
  const hostname = window.location.hostname;
  if (ALLOWED_DOMAINS.includes(hostname)) {
    return true;
  }
  
  // Cảnh báo và tự hủy nếu chạy sai domain
  console.error("CRITICAL ERROR: Unauthorized Domain Access detected.");
  return false;
};

/**
 * Phát hiện nếu DevTools đang mở.
 */
export const detectDevTools = (callback: () => void) => {
  let devtoolsOpen = false;
  
  // Method 1: Check window size difference
  const threshold = 160;
  const isOuterInnerDiff = window.outerWidth - window.innerWidth > threshold || 
                          window.outerHeight - window.innerHeight > threshold;
  
  if (isOuterInnerDiff) {
    devtoolsOpen = true;
  }

  // Method 2: Check standard console behavior (Safer than debugger)
  const devtools = {
    isOpen: false,
    orientation: undefined as string | undefined
  };
  const threshold2 = 160;
  
  const emit = () => {
    if (devtools.isOpen) {
      callback();
    }
  };

  // Logic kiểm tra kích thước lần nữa nhưng chi tiết hơn
  if (
    ((window as any).Firebug && (window as any).Firebug.chrome && (window as any).Firebug.chrome.isInitialized) || 
    isOuterInnerDiff
  ) {
    devtools.isOpen = true;
    emit();
  }
};

/**
 * Tạo fingerprint bảo mật từ các thông số hệ thống.
 */
export const generateAppFingerprint = async (): Promise<string> => {
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.colorDepth.toString(),
    new Date().getTimezoneOffset().toString(),
    !!window.sessionStorage,
    !!window.localStorage,
    SECRET_SALT
  ];
  const rawString = components.join('###');
  return CryptoJS.SHA256(rawString).toString();
};

/**
 * Fingerprint cũ (giữ lại nếu cần cho mục đích khác hoặc xóa nếu không dùng).
 */
export const generateSecureFingerprint = async (integrityHashes: string[]): Promise<string> => {
  const components = [
    navigator.userAgent,
    navigator.platform,
    screen.width.toString(),
    screen.height.toString(),
    integrityHashes.join('|'),
    SECRET_SALT
  ];
  
  const rawString = components.join('::');
  return CryptoJS.SHA256(rawString).toString();
};

/**
 * Tự hủy (Self-destruct) bằng cách xóa session và làm loạn nội dung.
 */
export const selfDestruct = () => {
  localStorage.clear();
  sessionStorage.clear();
  
  // Ghi đè body để treo app
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.backgroundColor = 'black';
  overlay.style.color = 'red';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '999999';
  overlay.innerHTML = `
    <h1 style="font-size: 3rem; margin-bottom: 2rem;">CẢNH BÁO BẢO MẬT</h1>
    <p style="font-size: 1.5rem;">Phát hiện hành vi can thiệp trái phép hoặc License không hợp lệ.</p>
    <p style="font-size: 1rem; color: #666;">Vui lòng liên hệ quản trị viên để được hỗ trợ.</p>
  `;
  document.body.appendChild(overlay);
  
  // Xóa mọi scripts còn lại sau 5s
  setTimeout(() => {
    document.querySelectorAll('script').forEach(s => s.remove());
  }, 5000);
};
