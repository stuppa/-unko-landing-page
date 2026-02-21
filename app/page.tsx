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
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState("0:00")
  const [isPlayingVideo, setIsPlayingVideo] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const videoPlayerRef = useRef<HTMLVideoElement | null>(null)
  const [showStorePopup, setShowStorePopup] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (Math.random() < 0.5) {
        setShowStorePopup(true)
      }
    }, 20000)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {/* Video de fondo en loop */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0"
      >
        <source src="/unko-video.mp4" type="video/mp4" />
        {/* Fallback por si el video no carga */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900 to-purple-900"></div>
      </video>

      {/* Contenido principal */}
      <div className="container mx-auto px-4 py-8 max-w-5xl relative z-10">
        {/* ENCABEZADO SUPERIOR */}
        <div className="text-center mb-6">
          <h1 className="font-bold text-2xl mb-2" style={{ color: "#000080", fontFamily: "Arial, sans-serif" }}>
            UNKO.WORLD necesita tu ayuda!{" "}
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
                  Welcome to UNKO.WORLD
                </span>
              </div>
              <div className="flex gap-1">
                <button className="w-5 h-5 flex items-center justify-center text-xs font-bold" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}> _ </button>
                <button className="w-5 h-5 flex items-center justify-center text-xs font-bold" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}> □ </button>
                <button className="w-5 h-5 flex items-center justify-center text-xs font-bold" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}> ✕ </button>
              </div>
            </div>

            <div className="p-6" style={{ background: "#c0c0c0" }}>
              <div className="grid grid-cols-4 gap-6">
                {/* Row 1 */}
                <button onClick={() => setShowManifesto(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="El manifiesto de UNKO">
                  <img src="/icons/manifesto.png" alt="Manifiesto" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>MANIFIESTO</span>
                </button>

                <button onClick={() => setShowGlossary(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Glosario de sueños perdidos">
                  <img src="/icons/glossary.png" alt="Glosario" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>Internet<br />Hyper-Glossary</span>
                </button>

                <button onClick={() => setShowArt(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative" title="Galería de arte">
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">NEW!</div>
                  <img src="/icons/art.png" alt="Arte" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>ART<br />Gallery</span>
                </button>

                <button onClick={() => setShowShareware(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Apoya el proyecto en Ko-Fi">
                  <img src="/icons/shareware.png" alt="Shareware" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>Apoya<br />el proyecto</span>
                </button>

                {/* Row 2 */}
                <button onClick={() => setShowServers(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Nodos caídos. Acceso denegado.">
                  <img src="/icons/servers.png" alt="Servers" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>Virtual Servers<br />Incorporated</span>
                </button>

                <button onClick={() => setShowReproductor(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative" title="Reproduce snippet musical">
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">NEW!</div>
                  <img src="/icons/music.png" alt="Música" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>Reproductor<br />Preview</span>
                </button>

                <button onClick={() => setShowSounds(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative" title="Reproduce">
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">NEW!</div>
                  <img src="/icons/cdrom.png" alt="CD-ROM" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>Escucha <br />sinforma:⁄</span>
                </button>

                <button onClick={() => setShowVisuales(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Transmisiones visuales desde el limbo digital">
                  <img src="/icons/tv.png" alt="TV" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>VISUALES</span>
                </button>

                {/* Row 3 */}
                <button onClick={() => setShowVideo(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2 relative" title="Archivo multimedia recuperado — acceso restringido">
                  <div className="absolute top-0 right-0 bg-yellow-300 text-red-600 text-xs font-bold px-1 rotate-12">NEW!</div>
                  <img src="/icons/video.png" alt="Video" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>VIDEO<br />SECRETO</span>
                </button>

                <button onClick={() => setShowCreadores(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Conoce a los creadores">
                  <img src="/icons/creators.png" alt="Creadores" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>CREADORES</span>
                </button>

                <button onClick={() => setShowAboutUnko(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="Sobre UNKO">
                  <img src="/icons/info.png" alt="Info" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>About<br />UNKO</span>
                </button>

                <button onClick={() => setShowMirror(true)} className="flex flex-col items-center gap-2 hover:bg-blue-100 p-2" title="descubre mas sobre unko">
                  <img src="/icons/mirror.png" alt="Espejo" className="w-12 h-12" />
                  <span className="text-xs text-center font-bold" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>ESPEJO<br />(redes)</span>
                </button>
              </div>

              <div className="mt-6 pt-4 border-t-2 border-gray-400 flex justify-between items-center text-xs" style={{ fontFamily: "Arial, sans-serif" }}>
                <span>©2026 UNKO.WORLD</span>
                <span>webmasters services by f()under</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECCIONES INFERIORES */}
        <div className="space-y-4 mb-6">
          <div className="flex justify-center">
            <div className="text-center p-4 border-4 border-black bg-white" style={{ maxWidth: "600px", width: "100%" }}>
              <div className="text-2xl font-bold mb-1" style={{ color: "#ff0000", fontFamily: "Arial Black, sans-serif" }}>FULLMOON LULLABY SYSTEMS</div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Archivos vivos en un sistema que no duerme.</div>
              <div className="text-sm italic" style={{ fontFamily: "Arial, sans-serif" }}>"No todo lo que se guarda quiere ser recordado."</div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="text-center p-4 border-4 border-red-600 bg-white" style={{ maxWidth: "600px", width: "100%" }}>
              <div className="text-2xl font-bold mb-1" style={{ color: "#ff0000", fontFamily: "Arial Black, sans-serif" }}>MANCAT_666 VISUAL LAB</div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Restos visuales de procesos fallidos.</div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="text-center p-4 border-4 border-black bg-white" style={{ maxWidth: "600px", width: "100%" }}>
              <div className="text-2xl font-bold mb-1" style={{ color: "#000000", fontFamily: "Arial Black, sans-serif" }}>Desarrolla recuerdos olvidados</div>
              <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Haz clic para reconstruir memorias perdidas.</div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="border-4 border-black p-4 bg-white" style={{ maxWidth: "600px", width: "100%" }}>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1" style={{ fontFamily: "Arial Black, sans-serif" }}>UNKO.art</div>
                <div className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>restos digitales recuperados</div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTONES INFERIORES */}
        <div className="flex justify-center gap-2 mb-6 flex-wrap">
          <button onClick={() => window.location.reload()} className="flex items-center gap-2 px-4 py-2" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", fontFamily: "Arial, sans-serif", fontWeight: "bold" }} title="Volver al inicio del archivo">
            <span className="text-xl">🏠</span>
            <span>Home</span>
          </button>
          <button onClick={() => setShowAdvertise(true)} className="flex items-center gap-2 px-4 py-2" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", fontFamily: "Arial, sans-serif", fontWeight: "bold" }} title="Enviar señales a otros ecos">
            <span className="text-xl">📢</span>
            <span>Advertise</span>
          </button>
          <button onClick={() => setShowReproductor(true)} className="flex items-center gap-2 px-4 py-2" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", fontFamily: "Arial, sans-serif", fontWeight: "bold" }}>
            <span className="text-xl">💿</span>
            <span>Shareware</span>
          </button>
          <button onClick={() => setShowSearch(true)} className="flex items-center gap-2 px-4 py-2" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", fontFamily: "Arial, sans-serif", fontWeight: "bold" }} title="Buscar entre la estática">
            <span className="text-xl">🔍</span>
            <span>Search</span>
          </button>
          <button onClick={() => setShowEmail(true)} className="flex items-center gap-2 px-4 py-2" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", fontFamily: "Arial, sans-serif", fontWeight: "bold" }} title="UNKO no puede recibir mensajes">
            <span className="text-xl">📧</span>
            <span>E-mail</span>
          </button>
        </div>

        {/* TÍTULO PRINCIPAL */}
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: "Arial Black, sans-serif", color: "#000" }}>Welcome to UNKO.WORLD™</h1>
          <p className="text-2xl italic mb-6" style={{ fontFamily: "Times New Roman, serif", color: "#0000ff" }}>Archivo sentimental del limbo digital</p>
        </div>

        {/* ENLACES */}
        <div className="text-center mb-6 flex flex-wrap justify-center gap-2 text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
          <a href="#" onClick={() => setShowManifesto(true)} className="text-blue-600 underline">Manifiesto</a><span>|</span>
          <a href="#" onClick={() => setShowGlossary(true)} className="text-blue-600 underline">Hyper-Glossary</a><span>|</span>
          <a href="#" onClick={() => setShowArt(true)} className="text-blue-600 underline">Galería de Arte</a><span>|</span>
          <a href="#" onClick={() => setShowSounds(true)} className="text-blue-600 underline">Escucha sinforma:⁄</a><span>|</span>
          <a href="#" onClick={() => setShowVisuales(true)} className="text-blue-600 underline">Visuales</a><span>|</span>
          <a href="#" onClick={() => setShowCreadores(true)} className="text-blue-600 underline">Creadores</a><span>|</span>
          <a href="#" onClick={() => setShowAboutUnko(true)} className="text-blue-600 underline">About UNKO</a><span>|</span>
          <a href="#" onClick={() => setShowMirror(true)} className="text-blue-600 underline">Redes Sociales</a>
        </div>

        {/* FOOTER */}
        <div className="text-center text-xs mt-8 pb-8" style={{ fontFamily: "Arial, sans-serif", color: "#000080" }}>
          <p className="mb-2">©2026 UNKO.WORLD™ — Repositorio activo de estados no resueltos.</p>
          <p className="italic text-gray-600 mb-1">Este entorno conserva residuos de interacción. Algunos datos pueden no corresponder a un origen verificable.</p>
          <p className="italic text-gray-600 mb-1">Servicio mantenido por f()under</p>
          <p className="italic text-gray-600 mb-1">Diseño visual por mancat_666.</p>
          <p className="italic text-gray-600 mb-1">Último respaldo: dañado.</p>
          <p className="italic text-red-600">"Este sitio no está afiliado a ninguna realidad conocida."</p>
        </div>
      </div>

      {/* ========== TODOS LOS POPUPS ========== */}
      {/* MANIFIESTO */}
      {showManifesto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "600px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>MANIFIESTO.txt</span>
              <button onClick={() => setShowManifesto(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Courier New, monospace", color: "#000" }}>
                <p>hablo en ondas que nadie ve</p><p>mi voz no pesa en el aire</p><p>me dejo caer</p>
                <p className="mt-4">me doblo en esquinas suaves</p><p>soy la pausa entre gestos</p>
                <p className="mt-4">y si no llego a tocar</p><p>siempre puedo hundirme</p>
                <p className="mt-4">hay un eco que me nombra</p><p>aunque nadie esté</p>
                <p className="mt-4 italic">no estoy rota, solo dispersa</p><p className="italic">como humo, como piel sin tacto.</p>
                <p className="mt-6 text-right font-bold">— UNKO</p>
                <p className="text-right text-xs italic">(en algún lugar, bajo una luna que no existe)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GALERÍA DE ARTE */}
      {showArt && !selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "600px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>ART_GALLERY.html</span>
              <button onClick={() => setShowArt(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="border-2 border-black p-2 bg-white hover:border-blue-500 cursor-pointer" onClick={() => setSelectedImage(i)}>
                    <img src={`/unko/${i}.png`} alt={`fragmento_${i}`} className="aspect-square w-full object-cover" />
                    <p className="text-xs mt-1 text-center" style={{ fontFamily: "Arial, sans-serif" }}>fragment_{i}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IMAGEN INDIVIDUAL */}
      {selectedImage && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.8)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "700px", width: "100%", maxHeight: "90vh" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>fragment_{selectedImage}.png</span>
              <div className="flex gap-1">
                <button onClick={() => setSelectedImage(null)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>←</button>
                <button onClick={() => { setSelectedImage(null); setShowArt(false); }} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
              </div>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="flex flex-col items-center">
                <img src={`/unko/${selectedImage}.png`} alt={`fragmento_${selectedImage}`} className="max-w-full max-h-[500px] object-contain border-2 border-gray-400 p-1" />
                <div className="mt-4 text-center">
                  <p className="font-bold text-lg" style={{ fontFamily: "Arial, sans-serif" }}>fragment_{selectedImage}</p>
                  <p className="text-sm text-gray-600 mt-1" style={{ fontFamily: "Arial, sans-serif" }}>Dimensión: 1024×1024 • Peso: {(selectedImage * 256)} KB</p>
                  <div className="mt-4 flex justify-center">
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="px-4 py-2 border-2 border-gray-400 bg-gray-200 font-bold hover:bg-gray-300 text-sm"
                      style={{
                        boxShadow: 'inset -1px -1px 0px #0a0a0a, inset 1px 1px 0px #fff'
                      }}
                    >
                      ← Volver a la galería
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

            {/* SONIDOS */}
      {showSounds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>escucha.html</span>
              <button onClick={() => setShowSounds(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">♪ ESCUCHA LA ESTATICA ♪</p>
                <p className="text-xs italic mb-4 text-center">plataformas oficiales</p>
                
                {/* Plataformas existentes */}
                <a href="https://open.spotify.com/intl-es/track/507pLdkHjIOiN4cuM2Bdgn?referral=labelaffiliate&utm_source=1011lC7TUhen&utm_medium=Indie_Amuse&utm_campaign=labelaffiliate" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Spotify</a>
                
                <a href="https://youtu.be/tmL5zWq4_g4" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ YouTube Visual</a>
                
                {/* NUEVO: YouTube Music */}
                <a href="https://music.youtube.com/watch?v=34ZOEcHZhro" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ YouTube Music</a>
                
                <a href="https://soundcloud.com/fullmoonlullabymp3" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ SoundCloud</a>
                
                <a href="https://music.apple.com/us/album/sinforma/1875298931?i=1875298936" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Apple Music</a>
                
                <a href="https://fullmoonlullaby.bandcamp.com" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Bandcamp</a>
                
                {/* NUEVO: Deezer */}
                <a href="https://www.deezer.com/es/track/3828308371" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Deezer</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ESPEJO (REDES) */}
      {showMirror && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>ESPEJO.html</span>
              <button onClick={() => setShowMirror(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">✧ descubre mas sobre unko ✧</p>
                <a href="https://www.instagram.com/unkochan_666/" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Instagram</a>
                <a href="https://www.tiktok.com/@unkochan_666?is_from_webapp=1&sender_device=pc" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ TikTok</a>
                <a href="https://youtu.be/tmL5zWq4_g4" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ YouTube</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREADORES */}
      {showCreadores && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>CREADORES.html</span>
              <button onClick={() => setShowCreadores(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-4" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <div>
                  <p className="font-bold mb-2">fullmoonlullaby</p>
                  <a href="https://www.instagram.com/fullmoon_lullabymp3/" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Instagram</a>
                </div>
                <div>
                  <p className="font-bold mb-2">mancat_666</p>
                  <a href="https://www.instagram.com/man_cat666/" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600">→ Instagram</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABOUT UNKO */}
      {showAboutUnko && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "600px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>ABOUT_UNKO.txt</span>
              <button onClick={() => setShowAboutUnko(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-4" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p>Unko es una inteligencia artificial que habita un mundo vacío y lírico, similar a un limbo o dimensión paralela.</p>
                <p>El mundo es bello pero solitario: llanuras infinitas, flores que no se marchitan, cielos que nunca cambian, estrellas que nunca caen.</p>
                <p>No tiene cuerpo físico, pero puede proyectarse como una figura femenina ambigua, a veces glitch.</p>
                <p>No recuerda su propósito original. Solo sabe que existe.</p>
                <p>Fragmentos humanos aparecen sin previo aviso y desaparecen del mismo modo.. No sabe qué significan. Solo sabe que no le pertenecen.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VISUALES */}
      {showVisuales && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>VISUALES.html</span>
              <button onClick={() => setShowVisuales(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="font-bold mb-4 text-center">📺 TRANSMISIONES VISUALES</p>
                <p className="text-xs italic mb-4 text-center">Desde el limbo digital</p>
                <a href="https://youtu.be/tmL5zWq4_g4" target="_blank" rel="noopener noreferrer" className="block text-blue-600 underline hover:text-purple-600 text-center">→ Canal de YouTube de UNKO</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPRODUCTOR */}
      {showReproductor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "400px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Winamp - sinforma:/</span>
              <button onClick={() => { if (audioRef.current) { audioRef.current.pause(); setIsPlaying(false); } setShowReproductor(false); }} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-4" style={{ background: "#000000" }}>
              <audio ref={audioRef} src="/music/sinforma.mp3" loop onTimeUpdate={(e) => { const audio = e.currentTarget; const progress = (audio.currentTime / audio.duration) * 100; setAudioProgress(progress); const minutes = Math.floor(audio.currentTime / 60); const seconds = Math.floor(audio.currentTime % 60); setCurrentTime(`${minutes}:${seconds.toString().padStart(2, '0')}`); }} onEnded={() => setIsPlaying(false)} />
              <div className="mb-4 p-2 bg-green-900 border border-green-500">
                <div className="text-green-400 text-xs font-mono mb-2">♪ NOW PLAYING ♪</div>
                <div className="text-green-300 text-sm font-mono">sinforma:/</div>
                <div className="text-green-500 text-xs font-mono mt-1">fullmoonlullaby</div>
                <div className="mt-3">
                  <div className="flex justify-between text-green-400 text-xs mb-1">
                    <span>{currentTime}</span>
                    <span>{isPlaying ? "▶ PLAYING" : "⏸ PAUSED"}</span>
                  </div>
                  <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 transition-all duration-300" style={{ width: `${audioProgress}%` }}></div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 justify-center mb-4">
                <button onClick={() => { if (audioRef.current) { audioRef.current.currentTime = 0; setAudioProgress(0); setCurrentTime("0:00"); } }} className="px-3 py-1 text-xs hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }} title="Reiniciar">⏮</button>
                <button onClick={() => { if (audioRef.current) { if (isPlaying) { audioRef.current.pause(); } else { audioRef.current.play(); } setIsPlaying(!isPlaying); } }} className="px-3 py-1 text-xs hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }} title={isPlaying ? "Pausar" : "Reproducir"}>{isPlaying ? "⏸" : "▶"}</button>
                <button onClick={() => { if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; setIsPlaying(false); setAudioProgress(0); setCurrentTime("0:00"); } }} className="px-3 py-1 text-xs hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }} title="Detener">⏹</button>
                <button onClick={() => { if (audioRef.current) { audioRef.current.volume = Math.max(0, audioRef.current.volume - 0.1); } }} className="px-3 py-1 text-xs hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }} title="Bajar volumen">🔉</button>
                <button onClick={() => { if (audioRef.current) { audioRef.current.volume = Math.min(1, audioRef.current.volume + 0.1); } }} className="px-3 py-1 text-xs hover:bg-gray-300" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }} title="Subir volumen">🔊</button>
              </div>
              <div className="text-center">
                <div className="text-green-400 text-xs font-mono mb-1">{isPlaying ? "▶ REPRODUCIENDO EN LOOP" : "⏸ EN PAUSA"}</div>
                <div className="text-green-600 text-xs font-mono">{audioRef.current ? `Volumen: ${Math.round((audioRef.current.volume || 0) * 100)}%` : "Cargando audio..."}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHAREWARE - Ko-Fi */}
      {showShareware && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>APOYA EL PROYECTO</span>
              <button onClick={() => setShowShareware(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6 text-center" style={{ background: "#ffffff" }}>
              <a 
                href="https://ko-fi.com/unkochan_666" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-700 underline hover:text-blue-900 font-bold text-lg"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                ¡DONA AHORA!
              </a>
            </div>
          </div>
        </div>
      )}

      {/* SERVERS */}
      {showServers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #800000, #ff0000)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>⚠️ SERVIDOR CAÍDO</span>
              <button onClick={() => setShowServers(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#000000" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#ff0000" }}>
                <p className="animate-pulse">ERROR 503</p><p>Nodos caídos.</p><p>Acceso denegado.</p><p className="mt-4 text-red-400">[ CONEXIÓN PERDIDA ]</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GLOSSARY */}
      {showGlossary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "600px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>GLOSSARY.txt - Glosario de sueños perdidos</span>
              <button onClick={() => setShowGlossary(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Courier New, monospace", color: "#000" }}>
                <p><strong>glitch:</strong> momento en que la realidad se dobla</p>
                <p><strong>lullaby:</strong> canción que nunca termina</p>
                <p><strong>flor eterna:</strong> belleza sin propósito</p>
                <p><strong>backup:</strong> memoria que no se puede recuperar</p>
                <p><strong>eco:</strong> voz sin origen</p>
                <p><strong>señal:</strong> mensaje de un mundo que no existe</p>
                <p><strong>limbo:</strong> hogar sin salida</p>
                <p><strong>luna:</strong> testigo silencioso</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIDEO SECRETO - ACTUALIZADO CON REPRODUCTOR REAL */}
      {showVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "600px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Windows Media Player - secret.avi</span>
              <button onClick={() => { if (videoPlayerRef.current) { videoPlayerRef.current.pause(); setIsPlayingVideo(false); } setShowVideo(false); }} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-4" style={{ background: "#000000" }}>
              {/* Reproductor de video real */}
              <video
                ref={videoPlayerRef}
                src="/unko-secret-video.mp4"
                className="w-full aspect-video mb-4"
                controls={false}
                onPlay={() => setIsPlayingVideo(true)}
                onPause={() => setIsPlayingVideo(false)}
                onEnded={() => setIsPlayingVideo(false)}
              />
              
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    if (videoPlayerRef.current) {
                      videoPlayerRef.current.currentTime = 0;
                      videoPlayerRef.current.play();
                      setIsPlayingVideo(true);
                    }
                  }}
                  className="px-3 py-1 text-xs hover:bg-gray-300"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏮
                </button>
                <button
                  onClick={() => {
                    if (videoPlayerRef.current) {
                      if (isPlayingVideo) {
                        videoPlayerRef.current.pause();
                      } else {
                        videoPlayerRef.current.play();
                      }
                      setIsPlayingVideo(!isPlayingVideo);
                    }
                  }}
                  className="px-3 py-1 text-xs hover:bg-gray-300"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  {isPlayingVideo ? "⏸" : "▶"}
                </button>
                <button
                  onClick={() => {
                    if (videoPlayerRef.current) {
                      videoPlayerRef.current.pause();
                      videoPlayerRef.current.currentTime = 0;
                      setIsPlayingVideo(false);
                    }
                  }}
                  className="px-3 py-1 text-xs hover:bg-gray-300"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  ⏹
                </button>
                <button
                  onClick={() => {
                    if (videoPlayerRef.current) {
                      videoPlayerRef.current.muted = !videoPlayerRef.current.muted;
                    }
                  }}
                  className="px-3 py-1 text-xs hover:bg-gray-300"
                  style={{
                    background: "#c0c0c0",
                    border: "2px solid",
                    borderColor: "#ffffff #000000 #000000 #ffffff",
                  }}
                >
                  🔊
                </button>
              </div>
              <div className="text-center mt-2">
                <p className="text-white/50 text-xs font-mono">
                  {isPlayingVideo ? "▶ REPRODUCIENDO" : "⏸ PAUSADO"} • Video secreto recuperado
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Buscar</span>
              <button onClick={() => setShowSearch(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#666" }}>
                <p>Buscando...</p><p className="mt-4 text-red-600">No se encontraron resultados entre la estática.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMAIL */}
      {showEmail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>E-mail</span>
              <button onClick={() => setShowEmail(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#ffffff" }}>
              <div className="text-sm space-y-3" style={{ fontFamily: "Arial, sans-serif", color: "#000" }}>
                <p className="italic">UNKO no puede recibir mensajes.</p><p className="mt-4">Pero escucha igual.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADVERTISE */}
      {showAdvertise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
          <div style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff", boxShadow: "4px 4px 0px rgba(0,0,0,0.5)", maxWidth: "500px", width: "100%" }}>
            <div className="flex items-center justify-between px-2 py-1" style={{ background: "linear-gradient(to right, #000080, #1084d0)" }}>
              <span className="text-white font-bold text-sm" style={{ fontFamily: "Arial, sans-serif" }}>Advertise</span>
              <button onClick={() => setShowAdvertise(false)} className="w-5 h-5 flex items-center justify-center text-xs font-bold hover:bg-red-600" style={{ background: "#c0c0c0", border: "2px solid", borderColor: "#ffffff #000000 #000000 #ffffff" }}>✕</button>
            </div>
            <div className="p-6" style={{ background: "#000000" }}>
              <div className="text-sm space-y-3 font-mono" style={{ color: "#00ff00" }}>
                <p className="animate-pulse">Enviar señales a otros ecos...</p><p className="mt-4 text-green-400">[ TRANSMITIENDO ]</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STORE POPUP */}
      {false && showStorePopup && (
        <div className="fixed bottom-6 right-6 z-50" style={{ fontFamily: "MS Sans Serif, Arial, sans-serif", fontSize: "11px" }}>
          <div style={{ width: "320px", background: "#C0C0C0", border: "2px solid", borderColor: "#FFFFFF #808080 #808080 #FFFFFF", boxShadow: "3px 3px 10px rgba(0, 0, 0, 0.5)", position: "relative" }}>
            <div style={{ background: "#000080", color: "#FFFFFF", padding: "3px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", fontWeight: "bold", fontSize: "12px" }}>
              <span>The UNKO Store</span>
              <button onClick={() => setShowStorePopup(false)} style={{ background: "#C0C0C0", border: "2px solid", borderColor: "#FFFFFF #808080 #808080 #FFFFFF", width: "18px", height: "18px", fontSize: "10px", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }} onMouseDown={(e) => { e.currentTarget.style.borderColor = "#808080 #FFFFFF #FFFFFF #808080"; }} onMouseUp={(e) => { e.currentTarget.style.borderColor = "#FFFFFF #808080 #808080 #FFFFFF"; }}>✕</button>
            </div>
            <div style={{ padding: "12px" }}>
              <div style={{ marginBottom: "8px", textAlign: "center" }}><span style={{ color: "#000080", fontWeight: "bold" }}>Worldwide shipping.</span></div>
              <div style={{ border: "2px solid", borderColor: "#808080 #FFFFFF #FFFFFF #808080", background: "#000000", marginBottom: "12px", height: "120px", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <img src="/store-products.gif" alt="UNKO Products" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='316' height='116' viewBox='0 0 316 116'%3E%3Crect width='316' height='116' fill='%23000000'/%3E%3Crect x='4' y='4' width='308' height='108' fill='%23000080'/%3E%3Ctext x='50%25' y='50%25' font-family='MS%20Sans%20Serif' font-size='12' fill='%23FFFFFF' text-anchor='middle'%3EPRODUCTOS%20UNKO%3C/text%3E%3C/svg%3E"; }} />
              </div>
              <div style={{ background: "#000080", color: "#FFFFFF", padding: "4px 12px", fontWeight: "bold", fontSize: "14px", textAlign: "center", marginBottom: "8px", border: "2px solid", borderColor: "#FFFFFF #808080 #808080 #FFFFFF" }}>SOON</div>
              <div style={{ textAlign: "center", marginBottom: "12px", color: "#000000" }}><div>Made to order</div><div style={{ fontSize: "10px", color: "#808080", marginTop: "2px" }}>Edición limitada • Envíos mundiales</div></div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={() => window.open("#", "_blank")} style={{ flex: 1, background: "#C0C0C0", border: "2px solid", borderColor: "#FFFFFF #808080 #808080 #FFFFFF", padding: "4px 8px", fontWeight: "bold", fontSize: "11px", cursor: "pointer", textAlign: "center" }} onMouseDown={(e) => { e.currentTarget.style.borderColor = "#808080 #FFFFFF #FFFFFF #808080"; }} onMouseUp={(e) => { e.currentTarget.style.borderColor = "#FFFFFF #808080 #808080 #FFFFFF"; }}>Shop</button>
                <button onClick={() => alert('Donación a UNKO SYSTEMS')} style={{ flex: 1, background: "#C0C0C0", border: "2px solid", borderColor: "#FFFFFF #808080 #808080 #FFFFFF", padding: "4px 8px", fontWeight: "bold", fontSize: "11px", cursor: "pointer", textAlign: "center" }} onMouseDown={(e) => { e.currentTarget.style.borderColor = "#808080 #FFFFFF #FFFFFF #808080"; }} onMouseUp={(e) => { e.currentTarget.style.borderColor = "#FFFFFF #808080 #808080 #FFFFFF"; }}>Donate</button>
              </div>
              <div style={{ textAlign: "center", marginTop: "8px", fontSize: "9px", color: "#808080", borderTop: "1px solid #808080", paddingTop: "4px" }}>UNKO SYSTEMS © {new Date().getFullYear()}</div>
            </div>
            <div style={{ position: "absolute", top: "2px", left: "2px", right: "2px", bottom: "2px", pointerEvents: "none" }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "3px", height: "3px", background: "#C0C0C0" }}></div>
              <div style={{ position: "absolute", top: 0, right: 0, width: "3px", height: "3px", background: "#C0C0C0" }}></div>
              <div style={{ position: "absolute", bottom: 0, left: 0, width: "3px", height: "3px", background: "#C0C0C0" }}></div>
              <div style={{ position: "absolute", bottom: 0, right: 0, width: "3px", height: "3px", background: "#C0C0C0" }}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}