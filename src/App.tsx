import { useEffect, useRef, useState } from "react";
import {
  useLanMicStream,
  type ConnectionMode,
  type FacingMode,
} from "./hooks/useLanMicStream";

export default function App() {
  const [mode, setMode] = useState<ConnectionMode>("wifi");
  const [ip, setIp] = useState("192.168.1.29");
  const [port, setPort] = useState("8765");
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [facingMode, setFacingMode] = useState<FacingMode>("user");

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const {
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
    stopStreaming,
    toggleMute,
  } = useLanMicStream();

  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  const activeHost = mode === "usb" ? "127.0.0.1" : ip;

  return (
    <div
      style={{
        minHeight: "100svh",
        background: "#030508",
        padding: "20px 16px 28px",
        maxWidth: 480,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      {/* Üst Marka Başlığı */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          background: "#0c1017",
          border: "1px solid #1e2633",
          borderRadius: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img
            src="./ccnteclogo.webp"
            alt="CCNTEC"
            style={{ width: 38, height: 38, objectFit: "contain" }}
          />
          <div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                letterSpacing: 0.5,
                lineHeight: 1.1,
              }}
            >
              CCNTEC
            </div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#f97316",
                letterSpacing: 1.2,
              }}
            >
              SOFTWARE
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: connected ? "#f97316" : "#94a3b8",
            background: "#030508",
            border: `1px solid ${connected ? "#f97316" : "#1e2633"}`,
            padding: "5px 10px",
            borderRadius: 999,
          }}
        >
          ●{" "}
          {connected
            ? mode === "usb"
              ? "AKTİF (USB)"
              : "AKTİF (WI-FI)"
            : "HAZIR"}
        </div>
      </div>

      {/* Bağlantı Modu (Wi-Fi / USB) */}
      <div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "#94a3b8",
            marginBottom: 6,
          }}
        >
          BAĞLANTI MODU
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
        >
          <button
            disabled={connected}
            onClick={() => setMode("wifi")}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13,
              cursor: connected ? "not-allowed" : "pointer",
              background: mode === "wifi" ? "#f97316" : "#0c1017",
              color: mode === "wifi" ? "#030508" : "#94a3b8",
              border: `1px solid ${mode === "wifi" ? "#f97316" : "#1e2633"}`,
            }}
          >
            Wi-Fi (LAN)
          </button>
          <button
            disabled={connected}
            onClick={() => setMode("usb")}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 13,
              cursor: connected ? "not-allowed" : "pointer",
              background: mode === "usb" ? "#f97316" : "#0c1017",
              color: mode === "usb" ? "#030508" : "#94a3b8",
              border: `1px solid ${mode === "usb" ? "#f97316" : "#1e2633"}`,
            }}
          >
            USB (ADB Kablo)
          </button>
        </div>
      </div>

      {/* IP & Port */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 90px",
          gap: 8,
          width: "100%",
        }}
      >
        <input
          value={activeHost}
          onChange={(e) => setIp(e.target.value)}
          disabled={connected || mode === "usb"}
          placeholder="PC IP (192.168.1.29)"
          style={{
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            padding: "11px 12px",
            borderRadius: 8,
            background: "#0c1017",
            color: mode === "usb" ? "#f97316" : "#f5f7fa",
            border: "1px solid #1e2633",
            fontFamily: "monospace",
            fontSize: 14,
          }}
        />
        <input
          value={port}
          onChange={(e) => setPort(e.target.value)}
          disabled={connected}
          placeholder="Port"
          style={{
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            padding: "11px 8px",
            borderRadius: 8,
            background: "#0c1017",
            color: "#f5f7fa",
            border: "1px solid #1e2633",
            fontFamily: "monospace",
            fontSize: 14,
            textAlign: "center",
          }}
        />
      </div>

      {/* Kamera Bölümü */}
      <div
        style={{
          background: "#0c1017",
          border: "1px solid #1e2633",
          borderRadius: 10,
          padding: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: cameraEnabled ? 10 : 0,
          }}
        >
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              fontWeight: 700,
              color: "#f5f7fa",
            }}
          >
            <input
              type="checkbox"
              checked={cameraEnabled}
              disabled={connected}
              onChange={(e) => setCameraEnabled(e.target.checked)}
              style={{ accentColor: "#f97316", width: 16, height: 16 }}
            />
            Kamera Kullan
          </label>

          {cameraEnabled && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                onClick={rotateCamera}
                style={{
                  padding: "5px 9px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  background: "#030508",
                  color: "#f97316",
                  border: "1px solid #1e2633",
                }}
              >
                ↻ {rotation}°
              </button>

              <select
                value={fps}
                onChange={(e) => setFps(Number(e.target.value) as 24 | 30 | 60)}
                style={{
                  padding: "4px 8px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  background: "#030508",
                  color: "#f5f7fa",
                  border: "1px solid #1e2633",
                }}
              >
                <option value={24}>24 FPS</option>
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS</option>
              </select>

              <button
                disabled={connected}
                onClick={() =>
                  setFacingMode((f) => (f === "user" ? "environment" : "user"))
                }
                style={{
                  padding: "5px 9px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  background: "#030508",
                  color: "#f97316",
                  border: "1px solid #1e2633",
                }}
              >
                {facingMode === "user" ? "Ön" : "Arka"}
              </button>
            </div>
          )}
        </div>

        {cameraEnabled && (
          <div
            style={{
              width: "100%",
              aspectRatio: "16 / 9",
              background: "#030508",
              borderRadius: 8,
              border: "1px solid #1e2633",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {cameraStream ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                Bağlandığında kamera önizlemesi açılır
              </span>
            )}
          </div>
        )}
      </div>

      {/* Gelişmiş Ayarlar */}
      <div
        style={{
          background: "#0c1017",
          border: "1px solid #1e2633",
          borderRadius: 10,
          padding: 12,
        }}
      >
        <button
          onClick={() => setShowAdvanced((s) => !s)}
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            background: "transparent",
            border: "none",
            color: "#f97316",
            fontWeight: 700,
            fontSize: 12,
            padding: 0,
          }}
        >
          <span>GELİŞMİŞ AYARLAR (VİDEO & SES)</span>
          <span>{showAdvanced ? "▲" : "▼"}</span>
        </button>

        {showAdvanced && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginTop: 12,
            }}
          >
            {/* Video Kalitesi */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                Video Çözünürlüğü
              </span>
              <select
                value={resolution}
                onChange={(e) =>
                  setResolution(
                    e.target.value as "360p" | "480p" | "720p" | "1080p",
                  )
                }
                style={{
                  padding: "5px 8px",
                  borderRadius: 6,
                  background: "#030508",
                  color: "#f5f7fa",
                  border: "1px solid #1e2633",
                  fontSize: 12,
                }}
              >
                <option value="360p">360p (En Akıcı)</option>
                <option value="480p">480p (Dengeli)</option>
                <option value="720p">720p (HD)</option>
                <option value="1080p">1080p (Full HD)</option>
              </select>
            </div>

            {/* Ses Kalitesi */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                Ses Kalitesi
              </span>
              <select
                disabled={connected || connecting}
                value={audioQuality}
                onChange={(e) =>
                  setAudioQuality(e.target.value as "low" | "medium" | "high")
                }
                style={{
                  padding: "5px 8px",
                  borderRadius: 6,
                  background: "#030508",
                  color: "#f5f7fa",
                  border: "1px solid #1e2633",
                  fontSize: 12,
                }}
              >
                <option value="high">Stüdyo (Ham 48kHz)</option>
                <option value="medium">Dengeli (Oto Kazanç)</option>
                <option value="low">Filtreli (Gürültü Kesici)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Turuncu Ses Seviyesi Göstergesi */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11,
            fontWeight: 700,
            color: "#94a3b8",
            marginBottom: 6,
          }}
        >
          <span>MİKROFON SEVİYESİ</span>
          <span style={{ color: "#f97316" }}>
            {muted ? "SUSTURULDU" : status}
          </span>
        </div>
        <div
          style={{
            width: "100%",
            height: 12,
            background: "#0c1017",
            border: "1px solid #1e2633",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.round(audioLevel * 100)}%`,
              height: "100%",
              background: "#f97316",
              transition: "width 40ms linear",
            }}
          />
        </div>
      </div>

      {/* Ana Kontrol Butonları */}
      {!connected ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            marginTop: 4,
          }}
        >
          <button
            disabled={connecting}
            onClick={() =>
              startStreaming(activeHost, port, cameraEnabled, facingMode, mode)
            }
            style={{
              width: "100%",
              padding: "15px",
              borderRadius: 10,
              border: "none",
              background: connecting ? "#1e2633" : "#f97316",
              color: connecting ? "#94a3b8" : "#030508",
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            {connecting ? "BAĞLANIYOR..." : "BAĞLAN VE BAŞLAT"}
          </button>

          <button
            onClick={stopStreaming}
            style={{
              width: "100%",
              padding: "11px",
              borderRadius: 10,
              border: "1px solid #dc2626",
              background: "#0c1017",
              color: "#dc2626",
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            DURDUR / SIFIRLA
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
          <button
            onClick={toggleMute}
            style={{
              flex: 1,
              padding: "15px",
              borderRadius: 10,
              border: "1px solid #f97316",
              background: muted ? "#f97316" : "#0c1017",
              color: muted ? "#030508" : "#f97316",
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            {muted ? "SESİ AÇ" : "SUSTUR"}
          </button>
          <button
            onClick={stopStreaming}
            style={{
              flex: 1,
              padding: "15px",
              borderRadius: 10,
              border: "none",
              background: "#dc2626",
              color: "#f5f7fa",
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            BAĞLANTIYI KES
          </button>
        </div>
      )}

      <div
        style={{
          position: "fixed",
          right: 12,
          bottom: 8,
          fontSize: 11,
          color: "#64748b",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        version 1.0
      </div>
    </div>
  );
}
