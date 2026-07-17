import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { LogOut, Edit2, Save, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trpc } from '@/lib/trpc';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'sonner';
import AddAddonDialog from '@/components/AddAddonDialog';
import AddMapDialog from '@/components/AddMapDialog';

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('addons');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingType, setEditingType] = useState<'addon' | 'map'>('addon');
  const [editData, setEditData] = useState<Record<string, any>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { isAdminLoggedIn, adminLogout } = useAdminAuth();

  // Check authentication - redirect if not admin
  useEffect(() => {
    if (!isAdminLoggedIn) {
      setLocation('/admin');
    }
  }, [isAdminLoggedIn, setLocation]);

  // Fetch addons
  const { data: addons = [], isLoading: addonsLoading, refetch: refetchAddons } = trpc.addons.list.useQuery();
  
  // Fetch maps
  const { data: maps = [], isLoading: mapsLoading, refetch: refetchMaps } = trpc.maps.list.useQuery();
  
  const isLoading = activeTab === 'addons' ? addonsLoading : mapsLoading;
  const items = activeTab === 'addons' ? addons : maps;
  const refetch = activeTab === 'addons' ? refetchAddons : refetchMaps;

  // Update addon mutation
  const updateAddonMutation = trpc.addons.update.useMutation({
    onSuccess: () => {
      refetchAddons();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar: ${error.message}`);
    },
  });

  // Update map mutation
  const updateMapMutation = trpc.maps.update.useMutation({
    onSuccess: () => {
      refetchMaps();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar: ${error.message}`);
    },
  });

  // Delete addon mutation
  const deleteAddonMutation = trpc.addons.delete.useMutation({
    onSuccess: () => {
      refetchAddons();
      toast.success('Addon deletado com sucesso!');
    },
    onError: (error) => {
      toast.error(`Erro ao deletar: ${error.message}`);
    },
  });

  // Delete map mutation
  const deleteMapMutation = trpc.maps.delete.useMutation({
    onSuccess: () => {
      refetchMaps();
      toast.success('Mapa deletado com sucesso!');
    },
    onError: (error) => {
      toast.error(`Erro ao deletar: ${error.message}`);
    },
  });

  const updateMutation = activeTab === 'addons' ? updateAddonMutation : updateMapMutation;
  const deleteMutation = (activeTab === 'addons' ? deleteAddonMutation : deleteMapMutation) as any;

  const handleEdit = (item: any, type: 'addon' | 'map') => {
    setEditingId(item.id);
    setEditingType(type);
    setEditData({
      name: item.name,
      version: item.version || '',
      downloadLink: item.downloadLink,
      imageUrl: item.imageUrl,
    });
  };

  const handleSave = async () => {
    if (!editingId) return;

    try {
      await updateMutation.mutateAsync({
        id: editingId,
        name: editData.name || '',
        version: editData.version !== undefined ? editData.version : '',
        downloadLink: editData.downloadLink || '',
        imageUrl: editData.imageUrl || '',
      });

      toast.success('Salvo com sucesso!');
      setEditingId(null);
      setEditData({});
    } catch (error) {
      console.error('Error updating item:', error);
      toast.error('Erro ao salvar: ' + (error instanceof Error ? error.message : 'Erro desconhecido'));
    }
  };

  const handleDelete = async (itemId: number) => {
    try {
      await deleteMutation.mutateAsync(itemId);
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleLogout = async () => {
    try {
      adminLogout();
      setLocation('/admin');
    } catch (error) {
      console.error('Logout error:', error);
      adminLogout();
      setLocation('/admin');
    }
  };

  if (!isAdminLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black">
      {/* Header */}
      <header className="border-b border-purple-800/30 bg-black/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Admin Dashboard
          </h1>
          <div className="flex items-center gap-3">
            {activeTab === 'addons' ? (
              <AddAddonDialog onAddonAdded={() => refetchAddons()} />
            ) : (
              <AddMapDialog onMapAdded={() => refetchMaps()} />
            )}
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-purple-700/50 text-purple-300 hover:bg-purple-900/30"
            >
              <LogOut size={18} className="mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="bg-purple-950/50 border border-purple-800/30">
            <TabsTrigger value="addons" className="data-[state=active]:bg-purple-700">
              Add-ons
            </TabsTrigger>
            <TabsTrigger value="maps" className="data-[state=active]:bg-purple-700">
              Mapas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="addons" className="space-y-6">
            {addonsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-40 bg-purple-900/30" />
                ))}
              </div>
            ) : addons.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">Nenhum addon encontrado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {addons.map((item: any) => (
                  <Card key={item.id} className="bg-black/40 border-purple-800/30 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {/* Image Preview */}
                      <div className="md:col-span-1">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          loading="lazy"
                          onError={(e) => {
                            const img = e.target as HTMLImageElement;
                            img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22150%22%3E%3Crect fill=%22%23663399%22 width=%22200%22 height=%22150%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22%23fff%22%3EImagem n%C3%A3o dispon%C3%ADvel%3C/text%3E%3C/svg%3E';
                          }}
                          className="w-full h-32 object-cover rounded-lg border border-purple-700/50"
                        />
                      </div>

                      {/* Edit Form */}
                      <div className="md:col-span-3 space-y-4">
                        {editingId === item.id ? (
                          <>
                            {/* Edit Mode */}
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  Nome
                                </label>
                                <Input
                                  value={editData.name}
                                  onChange={(e) =>
                                    setEditData({ ...editData, name: e.target.value })
                                  }
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-sm font-medium text-purple-300 mb-1">
                                    Versão
                                  </label>
                                  <Input
                                    value={editData.version}
                                    onChange={(e) =>
                                      setEditData({ ...editData, version: e.target.value })
                                    }
                                    placeholder="ex: 1.5"
                                    className="bg-purple-950/50 border-purple-700/50 text-white"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  Link de Download
                                </label>
                                <Input
                                  value={editData.downloadLink}
                                  onChange={(e) =>
                                    setEditData({ ...editData, downloadLink: e.target.value })
                                  }
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  URL da Imagem
                                </label>
                                <Input
                                  value={editData.imageUrl}
                                  onChange={(e) =>
                                    setEditData({ ...editData, imageUrl: e.target.value })
                                  }
                                  placeholder="https://exemplo.com/imagem.png"
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                                <p className="text-xs text-gray-400 mt-1">Cole o link da imagem aqui (ex: https://drive.google.com/uc?id=...)</p>
                                {editData.imageUrl && (
                                  <div className="mt-3 p-2 bg-purple-900/30 border border-purple-700/50 rounded-lg">
                                    <p className="text-xs text-purple-300 mb-2">Preview:</p>
                                    <img
                                      src={editData.imageUrl}
                                      alt="Preview"
                                      className="w-full h-24 object-cover rounded-lg"
                                      onError={(e) => {
                                        const img = e.target as HTMLImageElement;
                                        img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22150%22%3E%3Crect fill=%22%23663399%22 width=%22200%22 height=%22150%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22%23fff%22%3EImagem inv%C3%A1lida%3C/text%3E%3C/svg%3E';
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                              <Button
                                onClick={handleSave}
                                disabled={updateMutation.isPending}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Save size={18} className="mr-2" />
                                {updateMutation.isPending ? 'Salvando...' : 'Salvar'}
                              </Button>
                              <Button
                                onClick={() => {
                                  setEditingId(null);
                                  setEditData({});
                                }}
                                variant="outline"
                                className="flex-1 border-purple-700/50 text-purple-300 hover:bg-purple-900/30"
                              >
                                <X size={18} className="mr-2" />
                                Cancelar
                              </Button>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* View Mode */}
                            <div>
                              <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                              <p className="text-sm text-gray-400">Versão: {item.version || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-400">Link:</p>
                              <a
                                href={item.downloadLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-400 hover:text-purple-300 text-sm break-all"
                              >
                                {item.downloadLink}
                              </a>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                              <Button
                                onClick={() => handleEdit(item, 'addon')}
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                              >
                                <Edit2 size={18} className="mr-2" />
                                Editar
                              </Button>
                              <Button
                                onClick={() => setDeleteConfirm(item.id)}
                                variant="destructive"
                                className="flex-1"
                              >
                                <Trash2 size={18} className="mr-2" />
                                Deletar
                              </Button>
                            </div>

                            {/* Delete Confirmation */}
                            {deleteConfirm === item.id && (
                              <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg">
                                <p className="text-sm text-red-300 mb-3">
                                  Tem certeza que deseja deletar este item?
                                </p>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => handleDelete(item.id)}
                                    disabled={deleteMutation.isPending}
                                    variant="destructive"
                                    size="sm"
                                    className="flex-1"
                                  >
                                    {deleteMutation.isPending ? 'Deletando...' : 'Deletar'}
                                  </Button>
                                  <Button
                                    onClick={() => setDeleteConfirm(null)}
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 border-gray-700/50"
                                  >
                                    Cancelar
                                  </Button>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="maps" className="space-y-6">
            {mapsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-40 bg-purple-900/30" />
                ))}
              </div>
            ) : maps.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">Nenhum mapa encontrado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {maps.map((item: any) => (
                  <Card key={item.id} className="bg-black/40 border-purple-800/30 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {/* Image Preview */}
                      <div className="md:col-span-1">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          loading="lazy"
                          onError={(e) => {
                            const img = e.target as HTMLImageElement;
                            img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22150%22%3E%3Crect fill=%22%23663399%22 width=%22200%22 height=%22150%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22%23fff%22%3EImagem n%C3%A3o dispon%C3%ADvel%3C/text%3E%3C/svg%3E';
                          }}
                          className="w-full h-32 object-cover rounded-lg border border-purple-700/50"
                        />
                      </div>

                      {/* Edit Form */}
                      <div className="md:col-span-3 space-y-4">
                        {editingId === item.id ? (
                          <>
                            {/* Edit Mode */}
                            <div className="space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  Nome
                                </label>
                                <Input
                                  value={editData.name}
                                  onChange={(e) =>
                                    setEditData({ ...editData, name: e.target.value })
                                  }
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-sm font-medium text-purple-300 mb-1">
                                    Versão
                                  </label>
                                  <Input
                                    value={editData.version}
                                    onChange={(e) =>
                                      setEditData({ ...editData, version: e.target.value })
                                    }
                                    placeholder="ex: 1.5"
                                    className="bg-purple-950/50 border-purple-700/50 text-white"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  Link de Download
                                </label>
                                <Input
                                  value={editData.downloadLink}
                                  onChange={(e) =>
                                    setEditData({ ...editData, downloadLink: e.target.value })
                                  }
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-purple-300 mb-1">
                                  URL da Imagem
                                </label>
                                <Input
                                  value={editData.imageUrl}
                                  onChange={(e) =>
                                    setEditData({ ...editData, imageUrl: e.target.value })
                                  }
                                  placeholder="https://exemplo.com/imagem.png"
                                  className="bg-purple-950/50 border-purple-700/50 text-white"
                                />
                                <p className="text-xs text-gray-400 mt-1">Cole o link da imagem aqui (ex: https://drive.google.com/uc?id=...)</p>
                                {editData.imageUrl && (
                                  <div className="mt-3 p-2 bg-purple-900/30 border border-purple-700/50 rounded-lg">
                                    <p className="text-xs text-purple-300 mb-2">Preview:</p>
                                    <img
                                      src={editData.imageUrl}
                                      alt="Preview"
                                      className="w-full h-24 object-cover rounded-lg"
                                      onError={(e) => {
                                        const img = e.target as HTMLImageElement;
                                        img.src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22150%22%3E%3Crect fill=%22%23663399%22 width=%22200%22 height=%22150%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22%23fff%22%3EImagem inv%C3%A1lida%3C/text%3E%3C/svg%3E';
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                              <Button
                                onClick={handleSave}
                                disabled={updateMutation.isPending}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Save size={18} className="mr-2" />
                                {updateMutation.isPending ? 'Salvando...' : 'Salvar'}
                              </Button>
                              <Button
                                onClick={() => {
                                  setEditingId(null);
                                  setEditData({});
                                }}
                                variant="outline"
                                className="flex-1 border-purple-700/50 text-purple-300 hover:bg-purple-900/30"
                              >
                                <X size={18} className="mr-2" />
                                Cancelar
                              </Button>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* View Mode */}
                            <div>
                              <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                              <p className="text-sm text-gray-400">Versão: {item.version || 'N/A'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-400">Link:</p>
                              <a
                                href={item.downloadLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-400 hover:text-purple-300 text-sm break-all"
                              >
                                {item.downloadLink}
                              </a>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                              <Button
                                onClick={() => handleEdit(item, 'map')}
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                              >
                                <Edit2 size={18} className="mr-2" />
                                Editar
                              </Button>
                              <Button
                                onClick={() => setDeleteConfirm(item.id)}
                                variant="destructive"
                                className="flex-1"
                              >
                                <Trash2 size={18} className="mr-2" />
                                Deletar
                              </Button>
                            </div>

                            {/* Delete Confirmation */}
                            {deleteConfirm === item.id && (
                              <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg">
                                <p className="text-sm text-red-300 mb-3">
                                  Tem certeza que deseja deletar este item?
                                </p>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => handleDelete(item.id)}
                                    disabled={deleteMutation.isPending}
                                    variant="destructive"
                                    size="sm"
                                    className="flex-1"
                                  >
                                    {deleteMutation.isPending ? 'Deletando...' : 'Deletar'}
                                  </Button>
                                  <Button
                                    onClick={() => setDeleteConfirm(null)}
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 border-gray-700/50"
                                  >
                                    Cancelar
                                  </Button>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
