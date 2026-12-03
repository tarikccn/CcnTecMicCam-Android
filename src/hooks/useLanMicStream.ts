import { useEffect, useRef, useState } from "react";

export type ConnectionMode = "wifi" | "usb";
export type FacingMode = "user" | "environment";
export type FpsOption = 24 | 30 | 60;
export type VideoResolution = "360p" | "480p" | "720p" | "1080p";
export type AudioQuality = "low" | "medium" | "high";

const RESOLUTION_MAP: Record<VideoResolution, { w: number; h: number; q: number }> = {
  "360p": { w: 640, h: 360, q: 0.50 },
  "480p": { w: 854, h: 480, q: 0.55 },
  "720p": { w: 1280, h: 720, q: 0.58 },
  "1080p": { w: 1920, h: 1080, q: 0.60 },
};

export function useLanMicStream() {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState("Hazır");
  const [audioLevel, setAudioLevel] = useState(0);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [fps, setFpsState] = useState<FpsOption>(30);
  const [resolution, setResolutionState] = useState<VideoResolution>("480p");
  const [audioQuality, setAudioQualityState] = useState<AudioQuality>("high");
  const [rotation, setRotationState] = useState<number>(0);

  const isEncodingRef = useRef(false);
  const lastFrameTimeRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const connectTimeoutRef = useRef<number | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);

  const mutedRef = useRef(false);
  const fpsRef = useRef<FpsOption>(30);
  const resRef = useRef<VideoResolution>("480p");
  const audioQualityRef = useRef<AudioQuality>("high");
  const rotationRef = useRef<number>(0);
  const isWifiRef = useRef(true);

  const setFps = (next: FpsOption) => {
    fpsRef.current = next;
    setFpsState(next);
  };

  const setResolution = (next: VideoResolution) => {
    resRef.current = next;
    setResolutionState(next);
  };

  const setAudioQuality = (next: AudioQuality) => {
    audioQualityRef.current = next;
    setAudioQualityState(next);
  };

  const rotateCamera = () => {
    const next = (rotationRef.current + 90) % 360;
    rotationRef.current = next;
    setRotationState(next);
  };

  const toggleMute = () => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
  };

  const stopVideoCapture = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    isEncodingRef.current = false;
    videoStreamRef.current?.getTracks().forEach((t) => t.stop());
    videoStreamRef.current = null;
    setCameraStream(null);
  };

  const stopStreaming = (nextStatus = "Durduruldu") => {
    if (connectTimeoutRef.current !== null) {
      window.clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }

    stopVideoCapture();

    audioStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioStreamRef.current = null;

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.onmessage = null;
      try {
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }

    setAudioLevel(0);
    setConnecting(false);
    setConnected(false);
    setStatus(nextStatus);
  };

  useEffect(() => {
    return () => stopStreaming("Durduruldu");
  }, []);

  const openMicrophoneStream = async (): Promise<MediaStream> => {
    const useNoiseFilter = audioQualityRef.current === "low";
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 48000,
          echoCancellation: useNoiseFilter,
          noiseSuppression: useNoiseFilter,
          autoGainControl: audioQualityRef.current !== "high",
        },
        video: false,
      });
    } catch {
      return await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
    }
  };

  const createAndResumeAudioContext = async (): Promise<AudioContext> => {
    let ctx: AudioContext;
    try {
      ctx = new AudioContext({
        sampleRate: 48000,
        latencyHint: isWifiRef.current ? "balanced" : "interactive",
      });
    } catch {
      ctx = new AudioContext();
    }

    if (ctx.state === "suspended") {
      await ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const startVideoLoop = (stream: MediaStream, ws: WebSocket) => {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    video.play().catch(() => {});

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const render = (now: number) => {
      if (ws.readyState !== WebSocket.OPEN) return;
      rafIdRef.current = requestAnimationFrame(render);

      const frameInterval = 1000 / fpsRef.current;
      if (now - lastFrameTimeRef.current < frameInterval) return;
      if (isEncodingRef.current || video.readyState < 2 || !ctx) return;

      const maxBuffered = isWifiRef.current ? 24 * 1024 : 128 * 1024;
      if (ws.bufferedAmount > maxBuffered) return;

      lastFrameTimeRef.current = now;
      isEncodingRef.current = true;

      const preset = RESOLUTION_MAP[resRef.current];
      const srcW = video.videoWidth || preset.w;
      const srcH = video.videoHeight || preset.h;
      const targetW = Math.min(preset.w, srcW);
      const targetH = Math.round((srcH / srcW) * targetW);
      const rot = rotationRef.current;
      const swapped = rot === 90 || rot === 270;

      canvas.width = swapped ? targetH : targetW;
      canvas.height = swapped ? targetW : targetH;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.drawImage(video, -targetW / 2, -targetH / 2, targetW, targetH);
      ctx.restore();

      const quality = fpsRef.current === 60 ? Math.max(0.4, preset.q - 0.1) : preset.q;
      canvas.toBlob(
        (blob) => {
          if (!blob || ws.readyState !== WebSocket.OPEN) {
            isEncodingRef.current = false;
            return;
          }
          blob.arrayBuffer().then((buf) => {
            if (ws.readyState === WebSocket.OPEN && ws.bufferedAmount <= maxBuffered * 1.5) {
              const payload = new Uint8Array(buf.byteLength + 1);
              payload[0] = 0x02;
              payload.set(new Uint8Array(buf), 1);
              ws.send(payload.buffer);
            }
            isEncodingRef.current = false;
          });
        },
        "image/jpeg",
        quality
      );
    };

    rafIdRef.current = requestAnimationFrame(render);
  };

  const startStreaming = async (
    host: string,
    port: string,
    cameraEnabled: boolean,
    facingMode: FacingMode,
    mode: ConnectionMode
  ) => {
    stopStreaming("Bağlanıyor...");

    const cleanHost = host.trim().replace(/^wss?:\/\//i, "").replace(/\/.*$/, "");
    const cleanPort = port.trim();

    if (!cleanHost || !cleanPort) {
      setStatus("Geçersiz adres veya port");
      return;
    }

    isWifiRef.current = mode === "wifi";
    setConnecting(true);

    try {
      const url = `ws://${cleanHost}:${cleanPort}`;
      const ws = new WebSocket(url);
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      connectTimeoutRef.current = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          stopStreaming("Bağlantı zaman aşımına uğradı (Modları kontrol edin)");
        }
      }, 5000);

      ws.onmessage = (ev) => {
        if (typeof ev.data !== "string") return;
        if (ev.data.startsWith("fps:")) {
          const val = Number(ev.data.split(":")[1]);
          if (val === 24 || val === 30 || val === 60) setFps(val);
        } else if (ev.data.startsWith("res:")) {
          const val = ev.data.split(":")[1] as VideoResolution;
          if (val in RESOLUTION_MAP) setResolution(val);
        }
      };

      ws.onopen = async () => {
        if (connectTimeoutRef.current !== null) {
          window.clearTimeout(connectTimeoutRef.current);
          connectTimeoutRef.current = null;
        }

        try {
          const audioStream = await openMicrophoneStream();
          audioStreamRef.current = audioStream;

          const audioCtx = await createAndResumeAudioContext();
          audioCtxRef.current = audioCtx;

          await audioCtx.audioWorklet.addModule("./pcm-processor.js");
          if (audioCtx.state === "suspended") {
            await audioCtx.resume().catch(() => {});
          }

          const source = audioCtx.createMediaStreamSource(audioStream);
          const workletNode = new AudioWorkletNode(audioCtx, "pcm-processor");

          workletNode.port.onmessage = (event) => {
            if (ws.readyState !== WebSocket.OPEN || mutedRef.current) {
              setAudioLevel(0);
              return;
            }

            const pcmBytes = new Uint8Array(event.data);
            const int16 = new Int16Array(event.data);
            let peak = 0;
            for (let i = 0; i < int16.length; i += 8) {
              const v = Math.abs(int16[i] / 32768);
              if (v > peak) peak = v;
            }
            setAudioLevel(Math.min(1, peak * 1.8));

            const packet = new Uint8Array(pcmBytes.byteLength + 1);
            packet[0] = 0x01;
            packet.set(pcmBytes, 1);
            ws.send(packet.buffer);
          };

          source.connect(workletNode);

          if (cameraEnabled) {
            const preset = RESOLUTION_MAP[resRef.current];
            const vStream = await navigator.mediaDevices.getUserMedia({
              video: {
                facingMode,
                width: { ideal: preset.w },
                height: { ideal: preset.h },
                frameRate: { ideal: fpsRef.current },
              },
              audio: false,
            });
            videoStreamRef.current = vStream;
            setCameraStream(vStream);
            startVideoLoop(vStream, ws);
          }

          setConnecting(false);
          setConnected(true);
          setStatus(cameraEnabled ? "Ses ve kamera aktarılıyor" : "Ses aktarılıyor");
        } catch (err) {
          const name = err instanceof DOMException ? `${err.name}: ` : "";
          const msg = err instanceof Error ? err.message : String(err);
          stopStreaming(`Cihaz hatası: ${name}${msg}`);
        }
      };

      ws.onclose = (ev) => stopStreaming(`Bağlantı kesildi (kod: ${ev.code})`);
      ws.onerror = () => stopStreaming(`Bağlantı hatası (${url})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      stopStreaming(`Hata: ${msg}`);
    }
  };

  return {
    connected,
    connecting,
    muted,
    status,
    audioLevel,
    cameraStream,
    fps,
    resolution,
    audioQuality,
    rotation,
    setFps,
    setResolution,
    setAudioQuality,
    rotateCamera,
    startStreaming,
    stopStreaming: () => stopStreaming("Durduruldu"),
    toggleMute,
  };
}
