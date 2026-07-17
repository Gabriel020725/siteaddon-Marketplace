import { useState } from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AddAddonDialogProps {
  onAddonAdded?: () => void;
}

export default function AddAddonDialog({ onAddonAdded }: AddAddonDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    version: '',
    downloadLink: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const createMutation = trpc.addons.create.useMutation({
    onSuccess: () => {
      toast.success('Addon criado com sucesso!');
      setOpen(false);
      resetForm();
      onAddonAdded?.();
    },
    onError: (error) => {
      toast.error(`Erro ao criar addon: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      version: '',
      downloadLink: '',
    });
    setSelectedFile(null);
    setFilePreview(null);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem válida');
      return;
    }

    // Validar tamanho (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 10MB');
      return;
    }

    setSelectedFile(file);

    // Criar preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setFilePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar campos obrigatórios
    if (!formData.name.trim()) {
      toast.error('Nome do addon é obrigatório');
      return;
    }

    if (!formData.downloadLink.trim()) {
      toast.error('Link de download é obrigatório');
      return;
    }

    if (!selectedFile) {
      toast.error('Selecione uma imagem para o addon');
      return;
    }

    setIsUploading(true);

    try {
      // Upload da imagem
      const formDataUpload = new FormData();
      formDataUpload.append('file', selectedFile);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(error.error || 'Upload failed');
      }

      const { url: imageUrl } = await uploadResponse.json();

      // Criar addon com a URL da imagem
      await createMutation.mutateAsync({
        name: formData.name.trim(),
        version: formData.version.trim() || undefined,
        downloadLink: formData.downloadLink.trim(),
        imageUrl,
      });
    } catch (error) {
      toast.error('Erro ao fazer upload da imagem');
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold">
          <Plus size={18} className="mr-2" />
          Novo Addon
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-black/80 border-purple-700/50 backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Adicionar Novo Addon
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-purple-300">
              Imagem do Addon *
            </label>
            <div className="relative">
              {filePreview ? (
                <div className="relative">
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg border-2 border-purple-700/50"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null);
                      setFilePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-purple-700/50 rounded-lg cursor-pointer hover:border-purple-500 transition bg-purple-950/20">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="text-purple-400 mb-2" size={32} />
                    <p className="text-sm text-purple-300">Clique para selecionar uma imagem</p>
                    <p className="text-xs text-purple-400 mt-1">PNG, JPG ou GIF (máx. 10MB)</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-purple-300">
              Nome do Addon *
            </label>
            <Input
              type="text"
              placeholder="ex: Realistic Biomes 1.2"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
              disabled={isUploading || createMutation.isPending}
            />
          </div>

          {/* Version Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-purple-300">
              Versão (opcional)
            </label>
            <Input
              type="text"
              placeholder="ex: 1.2"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
              disabled={isUploading || createMutation.isPending}
            />
          </div>

          {/* Download Link Field */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-purple-300">
              Link de Download *
            </label>
            <Input
              type="url"
              placeholder="https://..."
              value={formData.downloadLink}
              onChange={(e) => setFormData({ ...formData, downloadLink: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
              disabled={isUploading || createMutation.isPending}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isUploading || createMutation.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
            >
              {isUploading || createMutation.isPending ? 'Criando...' : 'Criar Addon'}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
              variant="outline"
              className="flex-1 border-purple-700/50 text-purple-300 hover:bg-purple-900/30"
              disabled={isUploading || createMutation.isPending}
            >
              Cancelar
            </Button>
          </div>

          {/* Info Message */}
          <div className="p-3 bg-purple-900/20 border border-purple-700/30 rounded-lg text-sm text-purple-300">
            <p>* Campos obrigatórios. A imagem será automaticamente enviada para o servidor.</p>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
