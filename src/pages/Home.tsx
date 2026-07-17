import { useState, useMemo } from 'react';
import { Search, Play, Download, Zap } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const [activeTab, setActiveTab] = useState('addons');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch all addons
  const { data: allAddons = [], isLoading: addonsLoading } = trpc.addons.list.useQuery();
  
  // Fetch all maps
  const { data: allMaps = [], isLoading: mapsLoading } = trpc.maps.list.useQuery();

  // Filter addons based on search term
  const filteredAddons = useMemo(() => {
    if (!searchTerm) return allAddons;
    return allAddons.filter(addon =>
      addon.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allAddons, searchTerm]);

  // Filter maps based on search term
  const filteredMaps = useMemo(() => {
    if (!searchTerm) return allMaps;
    return allMaps.filter(map =>
      map.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allMaps, searchTerm]);

  const isLoading = activeTab === 'addons' ? addonsLoading : mapsLoading;
  const filteredItems = activeTab === 'addons' ? filteredAddons : filteredMaps;
  const allItems = activeTab === 'addons' ? allAddons : allMaps;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Header */}
      <header className="relative border-b border-purple-800/30 bg-black/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          {/* Title with Minecraft-style font */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Righteous:wght@400;700&display=swap');
            .minecraft-title {
              font-family: 'Righteous', 'Arial Black', sans-serif;
              text-shadow: 
                3px 3px 0px rgba(168, 85, 247, 0.8),
                6px 6px 0px rgba(236, 72, 153, 0.6),
                9px 9px 0px rgba(0, 0, 0, 0.5);
              letter-spacing: 3px;
            }
          `}</style>
          
          <h1 className="minecraft-title text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-purple-400 mb-8 text-center">
            MINECRAFT ADDONS
          </h1>

          {/* Tutorial Section */}
          <div className="mb-8 text-center space-y-4">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-purple-200">
                Tutorial de como passar pelo encurtador de link
              </h2>
              <h2 className="text-xl font-bold text-purple-200">
                How to bypass the link shortener
              </h2>
            </div>
            <a
              href="https://youtube.com/shorts/Jf21YNCzocU?si=-mPNAVTK9IYF-3SB"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-purple-500/50"
            >
              <Play size={20} />
              Assistir Tutorial / Watch Tutorial
            </a>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-purple-900/30 border border-purple-700/50">
              <TabsTrigger 
                value="addons"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white"
              >
                Add-ons
              </TabsTrigger>
              <TabsTrigger 
                value="maps"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white"
              >
                Mapas
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-purple-400" size={20} />
            <Input
              type="text"
              placeholder={activeTab === 'addons' ? 'Buscar addon...' : 'Buscar mapa...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 py-3 bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all"
            />
            {searchTerm && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-purple-400 text-sm">
                {filteredItems.length} resultado{filteredItems.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative container max-w-7xl mx-auto px-4 py-12 z-10">
        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full rounded-lg bg-purple-900/30" />
                <Skeleton className="h-6 w-3/4 rounded bg-purple-900/30" />
                <Skeleton className="h-4 w-1/2 rounded bg-purple-900/30" />
              </div>
            ))}
          </div>
        )}

        {/* Items Grid */}
        {!isLoading && filteredItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/50"
              >
                {/* Card Container */}
                <div className="relative bg-black/60 backdrop-blur-sm border border-purple-700/50 group-hover:border-purple-500 transition-colors duration-300 rounded-xl overflow-hidden">
                  {/* Image Container */}
                  <div className="relative overflow-hidden h-48 bg-purple-900/30">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22300%22%3E%3Crect fill=%22%23663399%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2224%22 fill=%22%23fff%22%3EImagem n%C3%A3o dispon%C3%ADvel%3C/text%3E%3C/svg%3E';
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />

                    {/* Overlay on Hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                      <a
                        href={item.downloadLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 active:scale-95"
                      >
                        <Download size={18} />
                        Download
                      </a>
                    </div>

                    {/* Badge for version */}
                    {item.version && (
                      <div className="absolute top-3 right-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        v{item.version}
                      </div>
                    )}
                  </div>

                  {/* Item Info */}
                  <div className="p-4 space-y-2">
                    <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors duration-300 line-clamp-2">
                      {item.name}
                    </h3>
                    
                    {/* Quick Stats */}
                    <div className="flex items-center gap-2 text-sm text-purple-400">
                      <Zap size={14} />
                      <span>Pronto para download</span>
                    </div>
                  </div>

                  {/* Neon Border Effect */}
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{
                    boxShadow: 'inset 0 0 20px rgba(168, 85, 247, 0.3), inset 0 0 40px rgba(236, 72, 153, 0.2)'
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredItems.length === 0 && (
          <div className="text-center py-20">
            <div className="space-y-4">
              <div className="text-6xl">🔍</div>
              <p className="text-purple-300 text-xl font-semibold">
                {searchTerm ? `Nenhum ${activeTab === 'addons' ? 'addon' : 'mapa'} encontrado.` : `Nenhum ${activeTab === 'addons' ? 'addon' : 'mapa'} disponível.`}
              </p>
              {searchTerm && (
                <p className="text-purple-400 text-sm">
                  Tente buscar por outro termo
                </p>
              )}
            </div>
          </div>
        )}

        {/* Stats Section */}
        {!isLoading && allItems.length > 0 && (
          <div className="mt-16 pt-8 border-t border-purple-800/30">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-6 bg-purple-900/20 rounded-lg border border-purple-700/30">
                <div className="text-3xl font-bold text-purple-400">{allItems.length}</div>
                <div className="text-purple-300 text-sm mt-2">{activeTab === 'addons' ? 'Addons' : 'Mapas'} Disponíveis</div>
              </div>
              <div className="p-6 bg-purple-900/20 rounded-lg border border-purple-700/30">
                <div className="text-3xl font-bold text-pink-400">{filteredItems.length}</div>
                <div className="text-purple-300 text-sm mt-2">Resultados da Busca</div>
              </div>
              <div className="p-6 bg-purple-900/20 rounded-lg border border-purple-700/30">
                <div className="text-3xl font-bold text-purple-400">100%</div>
                <div className="text-purple-300 text-sm mt-2">Funcionais</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative border-t border-purple-800/30 bg-black/40 backdrop-blur-sm mt-12 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-purple-300 font-bold mb-3">Sobre</h4>
              <p className="text-purple-400 text-sm">
                Repositório de addons e mapas de qualidade para Minecraft Bedrock Edition
              </p>
            </div>
            <div>
              <h4 className="text-purple-300 font-bold mb-3">Links Rápidos</h4>
              <ul className="space-y-2 text-sm text-purple-400">
                <li><a href="#" className="hover:text-purple-300 transition">Tutoriais</a></li>
                <li><a href="#" className="hover:text-purple-300 transition">Suporte</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-purple-300 font-bold mb-3">Informações</h4>
              <p className="text-purple-400 text-sm">
                © 2026 Minecraft Addons & Maps. Todos os direitos reservados.
              </p>
            </div>
          </div>
          <div className="border-t border-purple-800/30 pt-6 text-center text-purple-500 text-xs">
            <p>Desenvolvido com ❤️ para a comunidade Minecraft</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
