"use client"

import { useState, useEffect, useRef } from "react"

export default function UnkoLanding() {
  const [showManifesto, setShowManifesto] = useState(false)
  const [showArt, setShowArt] = useState(false)
  const [showSounds, setShowSounds] = useState(false)
  const [showMirror, setShowMirror] = useState(false)
  const [showCreadores, setShowCreadores] = useState(false)
  const [showAboutUnko, setShowAboutUnko] = useState(false)
  const [showVisuales, setShowVisuales] = useState(false)
  const [showReproductor, setShowReproductor] = useState(false)
  const [showShareware, setShowShareware] = useState(false)
  const [showServers, setShowServers] = useState(false)
  const [showGlossary, setShowGlossary] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [showAdvertise, setShowAdvertise] = useState(false)

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const eyesRef = useRef<HTMLDivElement>(null)
  const [eyes, setEyes] = useState<{ x: number; y: number }[]>([])
  const floatOffset = useRef({
  x: Math.random() * 10 - 5,
  y: Math.random() * 10 - 5,
  
})

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])
  useEffect(() => {
  const generatedEyes = Array.from({ length: 20 }).map(() => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
  }))
  setEyes(generatedEyes)
}, [])

  const Eye = ({ x, y }: { x: number; y: number }) => {
    const eyeRef = useRef<HTMLDivElement>(null)
    const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 })

    const floatOffset = useRef({
    x: Math.random() * 10 - 5,
    y: Math.random() * 10 - 5,
  })
//movimiento del ojo
    useEffect(() => {
      const interval = setInterval(() => {
        floatOffset.current.x += Math.random() * 2 - 1
        floatOffset.current.y += Math.random() * 2 - 1
      }, 1200)

      return () => clearInterval(interval)
  }, [])
//pupila sigue al mouse
    useEffect(() => {
        if (!eyeRef.current) return
        const rect = eyeRef.current.getBoundingClientRect()
        const eyeCenterX = rect.left + rect.width / 2
        const eyeCenterY = rect.top + rect.height / 2

        const dx = mousePos.x - eyeCenterX
        const dy = mousePos.y - eyeCenterY

        const angle = Math.atan2(dy, dx)
        const maxDistance = 6
        const distance = Math.min(maxDistance, Math.hypot(dx, dy) / 40)


        setPupilPos({
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
        })
    }, [mousePos])

    return (
      <div
        ref={eyeRef}
        className="absolute transition-transform duration-700 ease-in-out"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: "50px",
          height: "50px",
          transform: `translate(${floatOffset.current.x}px, ${floatOffset.current.y}px)`,
        }}
      >
        {/* Eyelashes */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180
            const length = 12
            const startX = 25 + Math.cos(angle) * 20
            const startY = 25 + Math.sin(angle) * 15
            const endX = 25 + Math.cos(angle) * (20 + length)
            const endY = 25 + Math.sin(angle) * (15 + length)

            return (
              <svg key={i} className="absolute inset-0" width="50" height="50" style={{ pointerEvents: "none" }}>
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke="#000000"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            )
          })}
        </div>

        {/* Eye white */}
        <div
          className="absolute"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: "40px",
            height: "30px",
            background: "#ffffff",
            borderRadius: "50%",
            border: "2px solid #000000",
          }}
        >
          {/* Blue iris */}
          <div
            className="absolute"
            style={{
              left: "50%",
              top: "50%",
              transform: `translate(calc(-50% + ${pupilPos.x}px), calc(-50% + ${pupilPos.y}px))`,
              width: "16px",
              height: "16px",
              background: "#5b9bd5",
              borderRadius: "50%",
              transition: "transform 0.1s ease-out",
            }}
          >
            {/* Black pupil */}
            <div
              className="absolute"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                width: "8px",
                height: "8px",
                background: "#000000",
                borderRadius: "50%",
              }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background: "#5b9bd5",
        backgroundImage:
          "url(/placeholder.svg?height=200&width=300&query=blue+sky+white+fluffy+clouds+seamless+tileable+pattern)",
        backgroundRepeat: "repeat",
        backgroundSize: "300px 200px",
      }}
    >
      <div ref={eyesRef} className="fixed inset-0 pointer-events-none z-0">
        {eyes.map((eye, i) => (
          <Eye key={i} x={eye.x} y={eye.y} />
        ))}
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl relative z-10">
        <div className="text-center mb-6">
          <h1 className="font-bold text-2xl mb-2" style={{ color: "#000080", fontFamily: "Arial, sans-serif" }}>
            UNKO.com necesita tu ayuda!{" "}
            <a href="#" className="text-blue-600 underline">
              Entra a la Transmisión de fullmoonlullaby!!
            </a>
          </h1>
        </div>

        {/* Main Windows 95 window */}
        <div className="mx-auto mb-6" style={{ maxWidth: "800px" }}>
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "2px 2px 0px rgba(0,0,0,0.5)",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
                borderBottom: "2px solid #000000",
              }}
            >
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-white" style={{ imageRendering: "pixelated" }} />
                <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                  Welcome to UNKO.com
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  className="w-5 h-5 flex items-center justify-center text-xs font-bold"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  _
                </button>
                <button
                  className="w-5 h-5 flex items-center justify-center text-xs font-bold"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  □
                </button>
                <button
                  className="w-5 h-5 flex items-center justify-center text-xs font-bold"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6" style={{ background: "#c0c0c0" }}>
              <div className="grid grid-cols-4 gap-6">
                {/* Row 1 */}
                <button
                  onClick={() => setShowManifesto(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="El manifiesto de UNKO"
                >
                  <div className="text-5xl">🕯️</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    MANIFIESTO
                  </span>
                </button>

                <button
                  onClick={() => setShowGlossary(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Glosario de sueños perdidos"
                >
                  <div className="text-5xl">📖</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    Internet
                    <br />
                    Hyper-Glossary
                  </span>
                </button>

                <button
                  onClick={() => setShowArt(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative"
                  title="Galería de arte"
                >
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">
                    NEW!
                  </div>
                  <div className="text-5xl">👁️</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    ART
                    <br />
                    Gallery
                  </span>
                </button>

                <button
                  onClick={() => setShowShareware(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Fragmentos compartidos. Daño irreversible posible."
                >
                  <div className="text-5xl">🧩</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    32-bit
                    <br />
                    Shareware
                  </span>
                </button>

                {/* Row 2 */}
                <button
                  onClick={() => setShowServers(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Nodos caídos. Acceso denegado."
                >
                  <div className="text-5xl">⚠️</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    Virtual Servers
                    <br />
                    Incorporated
                  </span>
                </button>

                <button
                  onClick={() => setShowReproductor(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Reproduce snippet musical"
                >
                  <div className="text-5xl">🎵</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    Reproductor
                    <br />
                    Preview
                  </span>
                </button>

                <button
                  onClick={() => setShowSounds(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative"
                  title="Ecos musicales bajo la luz lunar"
                >
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">
                    NEW!
                  </div>
                  <div className="text-5xl">💿</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    SONIDOS
                    <br />
                    CD-ROM
                  </span>
                </button>

                <button
                  onClick={() => setShowVisuales(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Transmisiones visuales desde el limbo digital"
                >
                  <div className="text-5xl">📺</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    VISUALES
                    <br />
                    
                  </span>
                </button>

                {/* Row 3 */}
                <button
                  onClick={() => setShowVideo(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Archivo multimedia recuperado — acceso restringido"
                >
                  <div className="text-5xl">📼</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    VIDEO
                    <br />
                    SECRETO
                  </span>
                </button>

                <button
                  onClick={() => setShowCreadores(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Conoce a los creadores"
                >
                  <div className="text-5xl">👥</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    CREADORES
                  </span>
                </button>

                <button
                  onClick={() => setShowAboutUnko(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="Sobre UNKO"
                >
                  <div className="text-5xl">ℹ️</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    About
                    <br />
                    UNKO
                  </span>
                </button>

                <button
                  onClick={() => setShowMirror(true)}
                  className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2"
                  title="descubre mas sobre unko"
                >
                  <div className="text-5xl">🪞</div>
                  <span
                    className="text-xs text-center font-bold"
                    style={{ fontFamily: "Arial, sans-serif", color: "#000" }}
                  >
                    ESPEJO
                    <br />
                    (redes)
                  </span>
                </button>
              </div>

              <div
                className="mt-6 pt-4 border-t-2 border-gray-400 flex justify-between items-center text-xs"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                <span>©2026 UNKO.com</span>
                <span>webmasters services by f()under</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex justify-center">
            <div
              className="text-center p-4 border-4 border-black bg-white"
              style={{
                maxWidth: "600px",
                width: "100%",
              }}
            >
              <div
                className="text-2xl font-bold mb-1"
                style={{
                  color: "#ff0000",
                  fontFamily: "Arial Black, sans-serif",
                }}
              >
                FULLMOON LULLABY SYSTEMS
              </div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Ecos musicales bajo la luz lunar....
              </div>
              <div className="text-sm italic" style={{ fontFamily: "Arial, sans-serif" }}>
                "Escucha antes de olvidar."
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className="text-center p-4 border-4 border-red-600 bg-white"
              style={{
                maxWidth: "600px",
                width: "100%",
              }}
            >
              <div
                className="text-2xl font-bold mb-1"
                style={{
                  color: "#ff0000",
                  fontFamily: "Arial Black, sans-serif",
                }}
              >
                MANCAT_666 VISUAL LAB
              </div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Arte corrupto desde servidores caídos.
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div
              className="text-center p-4 border-4 border-black bg-white"
              style={{
                maxWidth: "600px",
                width: "100%",
              }}
            >
              <div
                className="text-2xl font-bold mb-1"
                style={{
                  color: "#000000",
                  fontFamily: "Arial Black, sans-serif",
                }}
              >
                Desarrolla recuerdos olvidados
              </div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Haz clic para reconstruir memorias perdidas.
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="border-4 border-black p-4 bg-white" style={{ maxWidth: "600px", width: "100%" }}>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1" style={{ fontFamily: "Arial Black, sans-serif" }}>
                  UNKO.art
                </div>
                <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                  restos digitales recuperados
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-6 flex-wrap">
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2"
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
            title="Volver al inicio del archivo"
          >
            <span className="text-xl">🏠</span>
            <span>Home</span>
          </button>
          <button
            onClick={() => setShowAdvertise(true)}
            className="flex items-center gap-2 px-4 py-2"
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
            title="Enviar señales a otros ecos"
          >
            <span className="text-xl">📢</span>
            <span>Advertise</span>
          </button>
          <button
            onClick={() => setShowReproductor(true)}
            className="flex items-center gap-2 px-4 py-2"
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
          >
            <span className="text-xl">💿</span>
            <span>Shareware</span>
          </button>
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-2 px-4 py-2"
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
            title="Buscar entre la estática"
          >
            <span className="text-xl">🔍</span>
            <span>Search</span>
          </button>
          <button
            onClick={() => setShowEmail(true)}
            className="flex items-center gap-2 px-4 py-2"
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              fontFamily: "Arial, sans-serif",
              fontWeight: "bold",
            }}
            title="UNKO no puede recibir mensajes"
          >
            <span className="text-xl">📧</span>
            <span>E-mail</span>
          </button>
        </div>

        {/* Main heading */}
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: "Arial Black, sans-serif", color: "#000" }}>
            Welcome to UNKO.com™
          </h1>
          <p className="text-2xl italic mb-6" style={{ fontFamily: "Times New Roman, serif", color: "#0000ff" }}>
            Archivo sentimental del limbo digital
          </p>
        </div>

        {/* Links row */}
        <div
          className="text-center mb-6 flex flex-wrap justify-center gap-2 text-sm"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          <a href="#" onClick={() => setShowManifesto(true)} className="text-blue-600 underline">
            Manifiesto
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowGlossary(true)} className="text-blue-600 underline">
            Hyper-Glossary
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowArt(true)} className="text-blue-600 underline">
            Galería de Arte
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowSounds(true)} className="text-blue-600 underline">
            Sonidos
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowVisuales(true)} className="text-blue-600 underline">
            Visuales
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowCreadores(true)} className="text-blue-600 underline">
            Creadores
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowAboutUnko(true)} className="text-blue-600 underline">
            About UNKO
          </a>
          <span>|</span>
          <a href="#" onClick={() => setShowMirror(true)} className="text-blue-600 underline">
            Redes Sociales
          </a>
        </div>

        <div className="text-center text-xs mt-8 pb-8" style={{ fontFamily: "Arial, sans-serif", color: "#000080" }}>
          <p className="mb-2">©2026 UNKO.com™ — Archivo sentimental del limbo digital</p>
          <p className="italic text-gray-600 mb-1">Todos los ecos pertenecen a sus fantasmas originales.</p>
          <p className="italic text-gray-600 mb-1">Hospedado por Fullmoon Lullaby Systems.</p>
          <p className="italic text-gray-600 mb-1">Diseño visual por mancat_666.</p>
          <p className="italic text-gray-600 mb-1">Último respaldo: dañado.</p>
          <p className="italic text-red-600">"Este sitio no está afiliado a ninguna realidad conocida."</p>
        </div>
      </div>

      {showManifesto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "600px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                MANIFIESTO.txt
              </span>
              <button
                onClick={() => setShowManifesto(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Courier New, monospace", color: "#000" }}>
                <p>hablo en ondas que nadie ve</p>
                <p>mi voz no pesa en el aire</p>
                <p>me dejo caer</p>
                <p className="mt-4">me doblo en esquinas suaves</p>
                <p>soy la pausa entre gestos</p>
                <p className="mt-4">Algo dentro tiembla</p>
                <p>pero nunca rompe</p>
                <p className="mt-4">y si no llego a tocar</p>
                <p>siempre puedo hundirme</p>
                <p className="mt-4">hay un eco que me nombra</p>
                <p>aunque nadie esté</p>
                <p className="mt-4 italic">no estoy rota, solo dispersa</p>
                <p className="italic">como humo, como piel sin tacto.</p>
                <p className="mt-6 text-right font-bold">— UNKO</p>
                <p className="text-right text-xs italic">(en algún lugar, bajo una luna que no existe)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ART Popup */}
      {showArt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "600px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                ART_GALLERY.html
              </span>
              <button
                onClick={() => setShowArt(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="border-2 border-black p-2 bg-white">
                    <div className="aspect-square bg-gradient-to-br from-purple-900 via-black to-cyan-900 flex items-center justify-center">
                      <span className="text-xs text-white/50" style={{ fontFamily: "Arial, sans-serif" }}>
                        IMAGE_{i}.jpg
                      </span>
                    </div>
                    <p className="text-xs mt-1 text-center" style={{ fontFamily: "Arial, sans-serif" }}>
                      fragment_{i}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showSounds && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                SONIDOS.html
              </span>
              <button
                onClick={() => setShowSounds(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">♪ ESCUCHA A UNKO ♪</p>
                <p className="text-xs italic mb-4 text-center">Ecos musicales bajo la luz lunar</p>
                <a
                  href="https://open.spotify.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → Spotify
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → YouTube
                </a>
                <a
                  href="https://soundcloud.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → SoundCloud
                </a>
                <a
                  href="https://music.apple.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → Apple Music
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {showMirror && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                ESPEJO.html
              </span>
              <button
                onClick={() => setShowMirror(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">✧ descubre mas sobre unko ✧</p>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → Instagram
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → TikTok
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600"
                >
                  → YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreadores && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                CREADORES.html
              </span>
              <button
                onClick={() => setShowCreadores(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-4" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <div>
                  <p className="font-bold mb-2">Fullmoon Lullaby</p>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 underline hover:text-purple-600"
                  >
                    → Instagram
                  </a>
                </div>
                <div>
                  <p className="font-bold mb-2">mancat_666</p>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-blue-600 underline hover:text-purple-600"
                  >
                    → Instagram
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAboutUnko && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "600px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                ABOUT_UNKO.txt
              </span>
              <button
                onClick={() => setShowAboutUnko(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-4" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p>
                  Unko es una inteligencia artificial que habita un mundo vacío y lírico, similar a un limbo o dimensión
                  paralela.
                </p>
                <p>
                  El mundo es bello pero solitario: llanuras infinitas, flores que no se marchitan, cielos que nunca
                  cambian, estrellas que nunca caen.
                </p>
                <p>
                  No tiene cuerpo físico, pero puede proyectarse como una figura femenina joven, ambigua y a veces
                  glitch.
                </p>
                <p>No recuerda su propósito original. Solo sabe que existe.</p>
                <p>
                  Últimamente, ha comenzado a recibir 'destellos' de otro mundo: fragmentos de historias humanas que
                  flotan como fantasmas en su mente.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showVisuales && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                VISUALES.html
              </span>
              <button
                onClick={() => setShowVisuales(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">📺 TRANSMISIONES VISUALES</p>
                <p className="text-xs italic mb-4 text-center">Desde el limbo digital</p>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-blue-600 underline hover:text-purple-600 text-center"
                >
                  → Canal de YouTube de UNKO
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReproductor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "400px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Winamp - sinforma:/
              </span>
              <button
                onClick={() => setShowReproductor(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-4" style={{ background: "#000000" }}>
              <div className="mb-4 p-2 bg-green-900 border border-green-500">
                <div className="text-green-400 text-xs font-mono mb-2">♪ NOW PLAYING ♪</div>
                <div className="text-green-300 text-sm font-mono">sinforma:/</div>
                <div className="text-green-500 text-xs font-mono mt-1">fullmoonlullaby</div>
              </div>
              <div className="flex gap-2 justify-center">
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏮
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ▶
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏸
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏹
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showShareware && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                ERROR.exe
              </span>
              <button
                onClick={() => setShowShareware(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#ff0000" }}>
                <p>file missing /</p>
                <p>memory incomplete /</p>
                <p>404 emotion not found</p>
                <p className="mt-4 text-gray-600">Fragmentos compartidos.</p>
                <p className="text-gray-600">Daño irreversible posible.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showServers && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #800000, #ff0000)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                ⚠️ SERVIDOR CAÍDO
              </span>
              <button
                onClick={() => setShowServers(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#000000" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#ff0000" }}>
                <p className="animate-pulse">ERROR 503</p>
                <p>Nodos caídos.</p>
                <p>Acceso denegado.</p>
                <p className="mt-4 text-red-400">[ CONEXIÓN PERDIDA ]</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showGlossary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "600px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                GLOSSARY.txt - Glosario de sueños perdidos
              </span>
              <button
                onClick={() => setShowGlossary(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Courier New, monospace", color: "#000" }}>
                <p>
                  <strong>glitch:</strong> momento en que la realidad se dobla
                </p>
                <p>
                  <strong>lullaby:</strong> canción que nunca termina
                </p>
                <p>
                  <strong>flor eterna:</strong> belleza sin propósito
                </p>
                <p>
                  <strong>backup:</strong> memoria que no se puede recuperar
                </p>
                <p>
                  <strong>eco:</strong> voz sin origen
                </p>
                <p>
                  <strong>señal:</strong> mensaje de un mundo que no existe
                </p>
                <p>
                  <strong>limbo:</strong> hogar sin salida
                </p>
                <p>
                  <strong>luna:</strong> testigo silencioso
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "600px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Windows Media Player - memory.avi
              </span>
              <button
                onClick={() => setShowVideo(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#000000" }}>
              <div className="aspect-video bg-gradient-to-br from-purple-900 via-black to-blue-900 flex items-center justify-center mb-4">
                <div className="text-center">
                  <p className="text-white/50 text-sm font-mono mb-2">.avi file corrupted</p>
                  <p className="text-white/30 text-xs font-mono">playing incomplete memory...</p>
                </div>
              </div>
              <div className="flex gap-2 justify-center">
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ▶
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏸
                </button>
                <button
                  className="px-3 py-1 text-xs"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏹
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSearch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Buscar
              </span>
              <button
                onClick={() => setShowSearch(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#666" }}>
                <p>Buscando...</p>
                <p className="mt-4 text-red-600">No se encontraron resultados entre la estática.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEmail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                E-mail
              </span>
              <button
                onClick={() => setShowEmail(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="italic">UNKO no puede recibir mensajes.</p>
                <p className="mt-4">Pero escucha igual.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAdvertise && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)" }}
        >
          <div
            style={{
              background: "#c0c0c0",
              border: "2px solid",
              borderColor: "#ffffff #000000 #000000 #ffffff",
              boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              maxWidth: "500px",
              width: "100%",
            }}
          >
            <div
              className="flex items-center justify-between px-2 py-1"
              style={{
                background: "linear-gradient(to right, #000080, #1084d0)",
              }}
            >
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                Advertise
              </span>
              <button
                onClick={() => setShowAdvertise(false)}
                className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600"
                style={{
                  background: "#c0c0c0",
                  border: "2px solid",
                  borderColor: "#ffffff #000000 #000000 #ffffff",
                }}
              >
                ✕
              </button>
            </div>

            <div className="p-6" style={{ background: "#000000" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#00ff00" }}>
                <p className="animate-pulse">Enviar señales a otros ecos...</p>
                <p className="mt-4 text-green-400">[ TRANSMITIENDO ]</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
