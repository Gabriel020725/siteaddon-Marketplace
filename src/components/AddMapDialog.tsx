import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Image as ImageIcon } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface AddMapDialogProps {
  onMapAdded: () => void;
}

export default function AddMapDialog({ onMapAdded }: AddMapDialogProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    version: '',
    downloadLink: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const createMutation = trpc.maps.create.useMutation({
    onSuccess: () => {
      toast.success('Mapa criado com sucesso!');
      setFormData({ name: '', version: '', downloadLink: '' });
      setSelectedFile(null);
      setFilePreview(null);
      setOpen(false);
      onMapAdded();
    },
    onError: (error) => {
      toast.error(`Erro ao criar mapa: ${error.message}`);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor, selecione uma imagem válida');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Imagem muito grande (máximo 10MB)');
        return;
      }
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setFilePreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Nome do mapa é obrigatório');
      return;
    }

    if (!formData.downloadLink.trim()) {
      toast.error('Link de download é obrigatório');
      return;
    }

    if (!selectedFile) {
      toast.error('Por favor, selecione uma imagem');
      return;
    }

    setIsUploading(true);

    try {
      // Upload image
      const formDataForUpload = new FormData();
      formDataForUpload.append('file', selectedFile);

      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formDataForUpload,
      });

      if (!uploadResponse.ok) {
        throw new Error('Erro ao fazer upload da imagem');
      }

      const uploadData = await uploadResponse.json();
      const imageUrl = uploadData.url;

      // Create map
      await createMutation.mutateAsync({
        name: formData.name,
        version: formData.version || undefined,
        downloadLink: formData.downloadLink,
        imageUrl,
      });
    } catch (error) {
      toast.error('Erro ao fazer upload da imagem');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white">
          <Plus size={18} className="mr-2" />
          Novo Mapa
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-black/90 border border-purple-700/50 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Adicionar Novo Mapa
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-purple-300">
              Nome do Mapa *
            </Label>
            <Input
              id="name"
              placeholder="Ex: Sky Island Adventure"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
            />
          </div>

          {/* Version Field */}
          <div className="space-y-2">
            <Label htmlFor="version" className="text-purple-300">
              Versão (opcional)
            </Label>
            <Input
              id="version"
              placeholder="Ex: 1.0"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
            />
          </div>

          {/* Download Link Field */}
          <div className="space-y-2">
            <Label htmlFor="downloadLink" className="text-purple-300">
              Link de Download *
            </Label>
            <Input
              id="downloadLink"
              placeholder="https://..."
              value={formData.downloadLink}
              onChange={(e) => setFormData({ ...formData, downloadLink: e.target.value })}
              className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image" className="text-purple-300">
              Imagem do Mapa *
            </Label>
            <div className="relative">
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="image"
                className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-purple-700/50 rounded-lg cursor-pointer hover:border-purple-500 transition-colors bg-purple-950/20"
              >
                {filePreview ? (
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="w-full h-40 object-cover rounded"
                  />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="mx-auto mb-2 text-purple-400" size={32} />
                    <p className="text-sm text-purple-300">Clique para selecionar uma imagem</p>
                  </div>
                )}
              </label>
            </div>
            {filePreview && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setFilePreview(null);
                }}
                className="w-full border-purple-700/50 text-purple-300 hover:bg-purple-950/50"
              >
                Remover Imagem
              </Button>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isUploading || createMutation.isPending}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold"
          >
            {isUploading || createMutation.isPending ? (
              <>
                <Loader2 size={18} className="mr-2 animate-spin" />
                Criando...
              </>
            ) : (
              'Criar Mapa'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
