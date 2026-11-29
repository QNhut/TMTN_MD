import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Khóa các API xuất dữ liệu ảnh từ Canvas chống tải ảnh qua DevTools Console
(() => {
  const blocked = () => {
    throw new DOMException('Canvas export is disabled.', 'SecurityError');
  };

  try {
    Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
      value: blocked,
      writable: false,
      configurable: false,
    });
    Object.defineProperty(HTMLCanvasElement.prototype, 'toBlob', {
      value: (cb: BlobCallback) => {
        if (typeof cb === 'function') cb(null);
      },
      writable: false,
      configurable: false,
    });
    if ('captureStream' in HTMLCanvasElement.prototype) {
      Object.defineProperty(HTMLCanvasElement.prototype, 'captureStream', {
        value: blocked,
        writable: false,
        configurable: false,
      });
    }
    Object.defineProperty(CanvasRenderingContext2D.prototype, 'getImageData', {
      value: blocked,
      writable: false,
      configurable: false,
    });
  } catch {
    // Ignore if environment already froze prototypes
  }
})();

createRoot(document.getElementById('root')!).render(<App />);
