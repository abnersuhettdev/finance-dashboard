'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound } from 'lucide-react';
import { signIn, useSession } from 'next-auth/react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import loginImage from '../../public/assets/login-image.png';
import valoraLogo from '../../public/assets/valora-sidebar.png';

export default function Home() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(false);

  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/dashboard');
    }
  }, [status, router]);

  async function handleSubmit() {
    setError('');
    if (!email || !password) return setError('Preencha todos os campos.');
    if (!/\S+@\S+\.\S+/.test(email))
      return setError('Digite um e-mail válido.');

    try {
      setLoading(true);
      const res = await signIn('credentials', {
        email,
        password,
        remember,
        redirect: false,
        callbackUrl: '/dashboard',
      });

      if (res?.error) {
        setError('Credenciais inválidas');
        return;
      }

      router.push(res?.url ?? '/dashboard');
    } finally {
      setLoading(false);
    }
  }

  const isDisabled = !email || !password || loading;

  return (
    <div
      className="
        relative flex w-full bg-slate-50
        h-screen
      "
    >
      <Image src={valoraLogo} alt="" className="absolute top-4 left-4" />
      <div className="flex flex-1 md:gap-18 flex-col sm:flex-row p-4">
        <div className="flex-1 flex flex-col items-end justify-center">
          <div className="max-w-md w-full mt-16 md:mt-0">
            <div className="text-center flex flex-col gap-3">
              <h2 className="text-slate-700 text-4xl font-semibold">Login</h2>
              <p className="text-slate-500 text-lg font-medium">
                Olá, seja bem-vindo! 👋
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3 text-sm text-slate-500">
                <div className="flex flex-col gap-2">
                  <label className="font-medium">E-mail</label>
                  <Input
                    type="email"
                    value={email}
                    className="border-slate-300"
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@exemplo.com"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-medium">Senha</label>
                  <Input
                    type="password"
                    value={password}
                    className="border-slate-300"
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={remember}
                    onCheckedChange={(v) => setRemember(Boolean(v))}
                  />
                  <Label
                    className="text-xs"
                    onClick={() => setRemember(!remember)}
                  >
                    Continuar conectado
                  </Label>
                </div>
              </div>

              {error && (
                <p className="text-red-600 text-sm text-center">{error}</p>
              )}

              <Button
                className="bg-purple-500 hover:bg-purple-600 cursor-pointer disabled:opacity-50 w-full"
                onClick={handleSubmit}
                disabled={isDisabled}
              >
                <KeyRound />
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center md:justify-start">
          <Image src={loginImage} alt="" className="w-auto h-auto max-h-9/12" />
        </div>
      </div>
    </div>
  );
}
