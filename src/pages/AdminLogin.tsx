import { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useLocation } from 'wouter';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'sonner';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { isAdminLoggedIn, adminLogin } = useAdminAuth();

  // Se já está autenticado, redireciona para o dashboard
  useEffect(() => {
    if (isAdminLoggedIn) {
      setLocation('/admin/dashboard');
    }
  }, [isAdminLoggedIn, setLocation]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await adminLogin(password);
      if (success) {
        toast.success('Login realizado com sucesso!');
        // O redirecionamento acontece automaticamente via useEffect
      } else {
        setError('Senha incorreta');
        setPassword('');
        toast.error('Senha incorreta');
      }
    } catch (err) {
      setError('Erro ao fazer login');
      console.error(err);
      toast.error('Erro ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-black/60 border-purple-700/50 backdrop-blur-sm">
        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Lock className="text-purple-400" size={40} />
            </div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2">
              Admin Panel
            </h1>
            <p className="text-purple-300">Acesso restrito</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Senha
              </label>
              <Input
                type="password"
                placeholder="Digite a senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="bg-purple-950/50 border-purple-700/50 text-white placeholder-purple-400"
                autoFocus
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-lg text-red-300 text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-purple-900/20 border border-purple-700/30 rounded-lg text-sm text-purple-300">
            <p>Senha padrão: <code className="bg-black/40 px-2 py-1 rounded">minecraft2026</code></p>
          </div>
        </div>
      </Card>
    </div>
  );
}
