'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  KeyRound,
  X,
  AlertTriangle,
  ShieldCheck,
  QrCode,
  Loader2,
} from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  mode: 'check-in' | 'check-out';
  onClose: () => void;
  onVerifyPayload: (payload: string) => { success: boolean; error?: string };
}

export function QrScannerModal({
  isOpen,
  mode,
  onClose,
  onVerifyPayload,
}: QrScannerModalProps) {
  const [scanTab, setScanTab] = useState<'camera' | 'desktop'>('camera');
  const [manualCode, setManualCode] = useState('');
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [cameraStatus, setCameraStatus] = useState<'starting' | 'active' | 'unavailable'>('starting');
  const [isScanningFile, setIsScanningFile] = useState(false);

  const scannerRef = useRef<any>(null);
  const scanLockedRef = useRef(false);

  const stopCameraSafely = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) return;
    try {
      const state = instance.getState?.();
      // 2 = SCANNING, 3 = PAUSED in html5-qrcode
      if (state === 2 || state === 3) {
        await instance.stop();
      }
    } catch {
      // Ignore stop errors
    }
    try {
      await instance.clear();
    } catch {
      // Ignore clear errors
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setInlineError(null);
      setManualCode('');
      scanLockedRef.current = false;
      stopCameraSafely();
      return;
    }

    if (scanTab !== 'camera') {
      stopCameraSafely();
      return;
    }

    let cancelled = false;
    scanLockedRef.current = false;
    setCameraStatus('starting');
    setInlineError(null);

    const startCamera = async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        if (cancelled) return;

        const containerEl = document.getElementById('sriif-qr-camera-reader');
        if (!containerEl) return;

        const html5QrCode = new Html5Qrcode('sriif-qr-camera-reader');
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
          },
          (decodedText: string) => {
            if (scanLockedRef.current) return;
            scanLockedRef.current = true;
            const res = onVerifyPayload(decodedText);
            if (!res.success) {
              setInlineError(
                res.error ||
                  'Invalid or Expired Lab QR Code. Please scan the official QR displayed at the SRIIF Lab entrance.'
              );
              // Unlock after brief delay so user can reposition camera on valid QR
              setTimeout(() => {
                scanLockedRef.current = false;
              }, 1600);
            } else {
              stopCameraSafely();
              onClose();
            }
          },
          () => {
            // Frame scan miss — silent
          }
        );

        if (!cancelled) {
          setCameraStatus('active');
        }
      } catch {
        if (!cancelled) {
          setCameraStatus('unavailable');
        }
      }
    };

    const timer = setTimeout(startCamera, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      stopCameraSafely();
    };
  }, [isOpen, scanTab]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInlineError(null);
    setIsScanningFile(true);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const fileScanner = new Html5Qrcode('sriif-qr-file-hidden');
      const decodedText = await fileScanner.scanFile(file, false);
      try {
        await fileScanner.clear();
      } catch {}

      const res = onVerifyPayload(decodedText);
      if (!res.success) {
        setInlineError(
          res.error ||
            'Invalid or Expired Lab QR Code. Please scan the official QR displayed at the SRIIF Lab entrance.'
        );
      } else {
        await stopCameraSafely();
        onClose();
      }
    } catch {
      setInlineError(
        'Could not decode a valid QR code from this image. Please upload the clear official SRIIF Lab Gate QR PNG or enter the Lab Gate Code below.'
      );
    } finally {
      setIsScanningFile(false);
      e.target.value = '';
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineError(null);
    if (!manualCode.trim()) {
      setInlineError('Please enter the Lab Gate Code displayed below the SRIIF entrance QR poster.');
      return;
    }

    const res = onVerifyPayload(manualCode);
    if (!res.success) {
      setInlineError(
        res.error ||
          'Invalid or Expired Lab QR Code. Please scan the official QR displayed at the SRIIF Lab entrance.'
      );
    } else {
      await stopCameraSafely();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a1630]/80 backdrop-blur-xs">
      <div className="bg-white border-2 border-[#0a1630] rounded-2xl w-full max-w-lg max-h-[92dvh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Top Masthead */}
        <div className="bg-[#0a1630] px-4 sm:px-6 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                mode === 'check-in' ? 'bg-[#009767]' : 'bg-[#1b60b1]'
              }`}
            >
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-anton text-xl tracking-wide uppercase">
                {mode === 'check-in' ? 'Scan Lab Entrance QR' : 'Scan Lab Exit QR'}
              </h3>
              <p className="font-mono-code text-[11px] text-white/75 uppercase tracking-wider">
                Mandatory Gate Verification • SRIIF BIRAC-BioNEST
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCameraSafely();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Close QR scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-4 sm:px-6 pt-4 pb-2 bg-[#f8fafc] border-b border-[#d3dde8] flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              setInlineError(null);
              setScanTab('camera');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-anton uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              scanTab === 'camera'
                ? 'bg-[#0a1630] text-white shadow-xs'
                : 'bg-white border border-[#d3dde8] text-[#0a1630]/75 hover:bg-[#eef4fb]'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Live Camera Scan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setInlineError(null);
              setScanTab('desktop');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-anton uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              scanTab === 'desktop'
                ? 'bg-[#0a1630] text-white shadow-xs'
                : 'bg-white border border-[#d3dde8] text-[#0a1630]/75 hover:bg-[#eef4fb]'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload QR / Gate Code</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {inlineError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-[#c0202a]/35 text-[#c0202a] flex items-start gap-2.5 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{inlineError}</span>
            </div>
          )}

          {scanTab === 'camera' ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#0a1630] bg-[#0a1630] min-h-[250px] flex flex-col items-center justify-center">
                <div id="sriif-qr-camera-reader" className="w-full" />

                {cameraStatus === 'starting' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a1630] text-white p-6 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#3d7fd6] mb-2" />
                    <p className="text-xs font-mono-code uppercase tracking-wider">
                      Initializing Device Camera...
                    </p>
                  </div>
                )}

                {cameraStatus === 'unavailable' && (
                  <div className="p-6 text-center text-white space-y-3">
                    <Camera className="w-9 h-9 text-amber-300 mx-auto" />
                    <div>
                      <p className="font-anton text-base uppercase tracking-wide">
                        Camera Unavailable or Blocked
                      </p>
                      <p className="text-xs text-white/75 mt-1 max-w-xs mx-auto">
                        Desktop browser without webcam or camera permission denied. Use QR image upload or Lab Gate Code fallback.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScanTab('desktop')}
                      className="px-4 py-2 rounded-xl bg-[#1b60b1] hover:bg-[#3d7fd6] text-white text-xs font-anton uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Switch to Upload QR / Gate Code
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#62748e] text-center">
                Point your camera at the printed <strong>SRIIF Lab Digital Entry &amp; Exit QR Poster</strong> at the laboratory entrance door.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Hidden node used strictly by html5-qrcode scanFile */}
              <div id="sriif-qr-file-hidden" className="hidden" />

              {/* Upload QR Image */}
              <div className="p-4 rounded-xl bg-[#eef4fb] border border-[#d3dde8] space-y-2.5">
                <label className="text-xs font-anton uppercase tracking-wider text-[#0a1630] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#1b60b1]" />
                  <span>Option A: Upload Downloaded Lab QR Image</span>
                </label>
                <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#1b60b1]/50 bg-white hover:bg-[#f8fafc] text-xs font-semibold text-[#1b60b1] cursor-pointer transition-colors">
                  {isScanningFile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Decoding QR Image...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Select Official Lab QR PNG / JPG</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={isScanningFile}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Manual Lab Gate Code Fallback */}
              <form
                onSubmit={handleManualSubmit}
                className="p-4 rounded-xl bg-[#f8fafc] border border-[#d3dde8] space-y-3"
              >
                <label className="text-xs font-anton uppercase tracking-wider text-[#0a1630] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#1b60b1]" />
                  <span>Option B: Enter Lab Gate Code (Desktop Testing)</span>
                </label>
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. SRIIF-GATE-2026-V01"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#d3dde8] text-sm font-mono-code font-bold text-[#0a1630] focus:outline-none focus:ring-2 focus:ring-[#1b60b1]"
                />
                <button
                  type="submit"
                  className={`w-full py-3 rounded-xl text-white font-anton uppercase tracking-wider text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    mode === 'check-in'
                      ? 'bg-[#009767] hover:bg-[#007a53]'
                      : 'bg-[#1b60b1] hover:bg-[#0a1630]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {mode === 'check-in' ? 'Verify QR & Check In to Lab' : 'Verify QR & Check Out of Lab'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
